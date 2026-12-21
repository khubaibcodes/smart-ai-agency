// Imported by the authenticated Sellbird Worker. Only static industry data is used for generation.
import industries from './markets.json';
const site='https://www.smartaiaoltions.com';
const key='ad450ca0ac9b41379c1a889fe8de84e7';
const markets=['Australia','New Zealand','Australia','United Kingdom','New Zealand','Canada','Australia','United States','New Zealand','Ireland','Australia','Singapore'];
const all=async (db,sql,...a)=>(await (a.length?db.prepare(sql).bind(...a):db.prepare(sql)).all()).results;
const run=(db,sql,...a)=>db.prepare(sql).bind(...a).run();
const setting=async(db,k)=>(await db.prepare('SELECT v FROM settings WHERE k=?').bind(k).first())?.v;
const set=(db,k,v)=>run(db,'INSERT OR REPLACE INTO settings VALUES(?,?)',k,v);
const landing=p=>site+'/ai-receptionist-for-'+p;
const iso=d=>new Date(d).toISOString().slice(0,10);
const since="date('now','-29 days')";
const safeFail=msg=>{throw new Error('status:'+msg)};
async function job(env,name,fn){
 let state='ok',message;
 try{message=await fn(env)}
 catch(e){state='blocked';message=e.message?.startsWith('status:')?e.message.slice(7):'Job failed. Check service access.'}
 await run(env.GROWTH,'INSERT OR REPLACE INTO logs VALUES(?,unixepoch(),?,?)',name,state,message);
 return {state,message}
}
const activitySQL="SELECT country,industry,channel,event,sum(n) n FROM activity WHERE day>="+since+" GROUP BY country,industry,channel,event";
const requestsSQL=`SELECT json_extract(payload,'$.landing') industry,coalesce(json_extract(payload,'$.country'),'XX') country,
 coalesce(json_extract(payload,'$.channel'),'direct') channel,count(*) requests,
 sum(confirmed BETWEEN created AND created+172800) confirmed,
 sum(CASE WHEN marketing=1 AND confirmed BETWEEN created AND created+172800
 AND NOT EXISTS(SELECT 1 FROM stopped WHERE email=r.email)
 AND NOT EXISTS(SELECT 1 FROM requests n WHERE n.email=r.email AND n.confirmed IS NOT NULL AND n.created>r.created) THEN 1 ELSE 0 END) optins
 FROM requests r WHERE created>=unixepoch(${since}) AND json_extract(payload,'$.landing') IS NOT NULL
 AND email NOT LIKE '%.invalid' GROUP BY 1,2,3`;
export function choose(events,requests){
 const stats=industries.map(p=>{
  const views=events.filter(e=>e.industry===p.slug&&e.event==='view').reduce((n,x)=>n+x.n,0);
  const optins=requests.filter(e=>e.industry===p.slug).reduce((n,x)=>n+x.optins,0);
  return {slug:p.slug,views,optins,score:optins/(views+50)}
 }).filter(x=>x.views>=50&&x.optins>=3);
 return stats.sort((a,b)=>b.score-a.score)[0]?.slug||''
}
async function optimise({GROWTH:db,SARA}){
 const [events,requests]=await Promise.all([all(db,activitySQL),all(SARA,requestsSQL)]);
 const winner=choose(events,requests);
 await set(db,'featured',winner);
 await run(db,"DELETE FROM activity WHERE day < date('now','-90 days') AND ?=1",1);
 return winner?'Featured guide · '+winner:'Collecting data · requires 50 views and 3 verified opt-ins'
}
function social(p,market,topic){
 const link=channel=>landing(p.slug)+'?utm_source='+channel;
 return [
 ['LinkedIn',market+' · '+p.label+'\n\nWhat would your team need to know before returning this call?\n\n“'+p.answer+'”\n\nA useful handover could read: '+p.summary+'\n\nListen to the sample and try the calculator with your own numbers. '+link('linkedin')],
 ['Facebook','For '+p.label.toLowerCase()+' teams in '+market+': what’s the first thing you ask a caller about '+p.request+'? Our example starts with “'+p.question+'” Hear how it sounds: '+link('facebook')],
 ['Instagram Reel','0–4s · Show the incoming call: “I’m calling about '+p.request+'.”\n4–12s · Play Sara: “'+p.question+'”\n12–20s · Reveal the note: '+p.summary+'\nCaption: Try this '+p.label.toLowerCase()+' demo in '+market+'. '+link('instagram')],
 ['YouTube Short','Title: '+topic+'\nShow a missed call. Read “'+p.answer+'” aloud, then show the handover. End with the missed-call calculator using a clearly labelled example.\nDescription: '+link('youtube')],
 ['LinkedIn question','Which detail is most useful to your '+p.label.toLowerCase()+' team: '+p.detail+' or '+p.when+'? Here’s how Sara captures both. '+link('linkedin')],
 ['Facebook discussion','How do you follow up when the phone rings mid-job? Here is a sample note you can adapt: '+p.summary+' Try the call here: '+link('facebook')]
 ]
}
async function generate({GROWTH:db,AI},manual=false){
 const day=iso(Date.now());
 const count=(await db.prepare('SELECT count(*) n FROM editions').first()).n;
 const slug='field-'+day+(manual?'-extra':'');
 if(await db.prepare('SELECT slug FROM editions WHERE slug=?').bind(slug).first())return 'Already generated for this slot';
 const market=markets[count%markets.length];
 const p=industries[count%industries.length];
 const themes=['What to put in a callback note','How to handle two callers requesting the same time','How to check a quote request before calling back','How to hand over a call at closing time','How to test a new reception script'];
 const title=themes[Math.floor(count/industries.length)%themes.length]+' · '+p.label+' in '+market;
 const r=await AI.run('@cf/ibm-granite/granite-4.0-h-micro',{messages:[
 {role:'system',content:'Write 3 short practical plain text paragraphs for a local business owner, under 165 words. Use concrete dialogue and a checklist. Limit callback details to a first name, callback number and preferred time. Never request health information, payment details or identity documents. No markdown, title, statistics, health, legal or safety advice. Do not invent facts about the region or claim actual outcomes.'},
 {role:'user',content:JSON.stringify({title,example:p.summary,question:p.question})}
 ],max_tokens:360,temperature:0.4});
 let article=(r.response||r.choices?.[0]?.message?.content||'').replace(/[*#`]/g,'').trim();
 if(/medical|health history|symptom|medication|diagnos|insurance|payment|card number|bank account|date of birth|passport/i.test(article)){
  article='When a caller needs a callback, ask “What first name and number should I pass along? Is there a time that works best?”\n\nRead back the number and preferred time. Make clear that the team still needs to confirm availability.\n\nAssign the note to one person. Ask them to record the outcome so the next shift can see whether another call is needed.';
 }
 if(article.length<180)safeFail('Draft too short. Retry later.');
 const pack=social(p,market,title).slice(0,count%2?4:6);
 await run(db,"INSERT OR IGNORE INTO editions(slug,industry,market,title,article,social,created) VALUES(?,?,?,?,?,?,unixepoch())",slug,p.slug,market,title,article,JSON.stringify(pack));
 return 'Review ready · '+p.label+' · '+market
}
async function indexing({GROWTH:db}){
 const queued=await all(db,'SELECT slug FROM editions WHERE published IS NOT NULL AND notified=0 LIMIT 30');
 const first=!(await setting(db,'launch-index-v1'));
 if(!first&&!queued.length)return 'No changes pending';
 const urls=first?[site+'/',site+'/resources',...industries.flatMap(p=>[landing(p.slug),site+'/resources/'+p.slug+'-callback-guide'])]:[];
 if(first){
  const proof=await fetch(site+'/'+key+'.txt');
  if(!proof.ok||(await proof.text()).trim()!==key)safeFail('Waiting for the public verification key')
 }
 for(const p of queued)urls.push(site+'/resources/'+p.slug);
 const res=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({host:new URL(site).hostname,key,keyLocation:site+'/'+key+'.txt',urlList:urls})});
 if(![200,202].includes(res.status))safeFail('IndexNow HTTP '+res.status);
 if(first)await set(db,'launch-index-v1',String(res.status));
 if(queued.length)await db.batch(queued.map(p=>db.prepare('UPDATE editions SET notified=1 WHERE slug=?').bind(p.slug)));
 return urls.length+' URLs submitted · HTTP '+res.status
}
async function search({GROWTH:db,GSC_AUTH}){
 if(!GSC_AUTH)safeFail('Search Console authorization pending');
 const t=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({...JSON.parse(GSC_AUTH),grant_type:'refresh_token'})});
 if(!t.ok)safeFail('Google refresh HTTP '+t.status);
 const {access_token}=await t.json();
 const result=await fetch('https://www.googleapis.com/webmasters/v3/sites/'+encodeURIComponent(site+'/')+'/searchAnalytics/query',{method:'POST',headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},body:JSON.stringify({startDate:iso(Date.now()-31*86400000),endDate:iso(Date.now()-2*86400000),dimensions:['page','country'],rowLimit:1000})});
 if(!result.ok)safeFail('Search Console HTTP '+result.status);
 const rows=(await result.json()).rows||[];
 const data=rows.filter(r=>r.keys[0].startsWith(site+'/')).map(r=>({country:r.keys[1],path:new URL(r.keys[0]).pathname,clicks:r.clicks,impressions:r.impressions}));
 await db.batch([db.prepare('DELETE FROM search'),db.prepare("INSERT INTO search SELECT date('now'),value->>'country',value->>'path',sum(value->>'clicks'),sum(value->>'impressions') FROM json_each(?) GROUP BY 2,3").bind(JSON.stringify(data))]);
 return data.length+' page and country rows'
}
export async function growthTick(env,date){
 if(!env.GROWTH)return;
 const h=date.getUTCHours(),m=date.getUTCMinutes();
 if(m===25&&h===1&&[1,4].includes(date.getUTCDay()))await job(env,'Editorial',e=>generate(e));
 if(m===35&&h===2)await job(env,'Optimisation',optimise);
 if(m===25&&h===3&&env.GSC_AUTH)await job(env,'Search Console',search);
 if(m===55&&h%6===0)await job(env,'IndexNow',indexing)
}
export async function growth(env,x){
 const db=env.GROWTH;
 if(!x){
  const [events,requests,editions,logs,google,stages,featured,revenue]=await Promise.all([
   all(db,activitySQL),all(env.SARA,requestsSQL),
   all(db,"SELECT * FROM editions ORDER BY published IS NULL DESC,created DESC LIMIT 24"),all(db,"SELECT * FROM logs ORDER BY at DESC"),
   all(db,"SELECT country,sum(clicks) clicks,sum(impressions) impressions FROM search GROUP BY country ORDER BY clicks DESC LIMIT 20"),
   all(env.DB,"SELECT stage,count(*) n FROM leads WHERE stage IN ('conversation','meeting','won') GROUP BY stage"),setting(db,'featured'),
   all(env.DB,"SELECT currency,sum(cents)/100.0 amount FROM growth_sales JOIN leads ON leads.id=growth_sales.lead WHERE stage='won' GROUP BY currency")
  ]);
  return {revenue,events,requests,editions,logs,google,stages,featured,connected:!!env.GSC_AUTH,industries:industries.map(({slug,label})=>({slug,label}))}
 }
 if(x.action==='sale'){
  if(!['AUD','NZD','USD','CAD','GBP','EUR','SGD'].includes(x.currency)||!Number.isFinite(x.amount)||x.amount<0||x.amount>100000000)return {message:'Invalid sale amount'};
  const result=await run(env.DB,"INSERT OR REPLACE INTO growth_sales SELECT id,?,? FROM leads WHERE stage='won' AND id=?",x.currency,Math.round(x.amount*100),x.lead);
  return {message:result.meta.changes?'Sale recorded':'Set the stage to won first'}
 }
 if(x.action==='draft')return job(env,'Editorial',e=>generate(e,true));
 if(x.action==='index')return job(env,'IndexNow',indexing);
 if(x.action==='search')return job(env,'Search Console',search);
 if(x.action==='optimise')return job(env,'Optimisation',optimise);
 if(['publish','save','unpublish'].includes(x.action)&&typeof x.title==='string'&&typeof x.article==='string'&&x.title.trim().length>=10&&x.title.length<140&&x.article.trim().length>=180&&x.article.length<=6000){
  const result=await run(db,`UPDATE editions SET title=?,article=?,revision=revision+1,notified=0,published=CASE WHEN ?='publish' THEN unixepoch() ELSE NULL END WHERE slug=? AND revision=? AND (published IS NULL OR ?='unpublish')`,x.title.trim(),x.article.trim(),x.action,x.slug,x.revision,x.action);
  return result.meta.changes?{message:x.action==='publish'?'Approved for the website. Allow several minutes for updates.':'Draft saved.'}:{message:'Already changed. Refresh.'}
 }
 return {message:'Check title and article lengths.'}
}
