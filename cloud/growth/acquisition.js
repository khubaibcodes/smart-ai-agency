import {now,one,rows,get,put,stmt} from './prospecting.js';

export function pair(p){
 const goal={
  missed:['returning missed calls','What’s a good time for us to call back?','a callback window'],
  booking:['booking requests','Which two times would work best for you?','two preferred times, pending confirmation'],
  handover:['clearer handovers','What should I pass on to the person calling you back?','one sentence for the next team member']
 }[p.priority];
 if(!goal||typeof p.business!=='string'||!/^[-\p{L}\p{M}\p{N} &'’(),+]{2,80}$/u.test(p.business)||!p.report?.example)return;
 const [topic,question,note]=goal;
 return [
  {subject:'A small test for '+p.business,body:'Hi '+p.business+' team,\n\nYou picked '+topic+' when you requested your Sara demo. After the opening question, try asking “'+question+'”\n\nFor example, start with this sample note: “'+p.report.example+'” Then add '+note+'.\n\nWould you like me to tailor a call flow around how your team handles these requests?',status:'approved'},
  {subject:'A final question for '+p.business,body:'Hi '+p.business+' team,\n\nFor your '+p.industry.toLowerCase()+' enquiries, who should receive the note about '+topic+'? A simple test is to route one example to that person and check whether they have enough information to act.\n\nIf you reply with the step that usually slows things down, I can suggest a change to your Sara script. This is my last follow-up.',status:'approved'}
 ]
}

export async function autoEnroll(env){
 const {DB:db,SARA}=env;
 if(await get(db,'autoMail')!=='on')return 'Automatic enrollment paused';
 if(!env.GMAIL_READ||!env.GMAIL_SEND||await get(db,'syncReady')!=='1'||Number(await get(db,'lastSync')||0)<now()-600)return 'Waiting for a current inbox';
 const leads=await rows(db,`SELECT l.id,l.stage,l.email,l.drafts,l.version,v.confirmed FROM verified_optins v JOIN leads l ON l.id=v.lead
 WHERE v.state='matched' AND l.email=v.address COLLATE NOCASE AND l.stage IN ('new','review','researched','qualified')
 AND v.confirmed>=? AND NOT EXISTS(SELECT 1 FROM sequences WHERE lead=l.id OR address=v.address)
 AND NOT EXISTS(SELECT 1 FROM blocks WHERE address=v.address)
 AND (SELECT count(*) FROM leads WHERE email=v.address COLLATE NOCASE)=1
 ORDER BY v.confirmed DESC LIMIT 40`,now()-14*86400);
 if(!leads.length)return 'No new eligible opt-ins';
 const verified=await rows(SARA,`SELECT r.id,r.email,r.confirmed,r.payload,d.created delivered FROM requests r
 JOIN sends d ON d.id=r.id AND d.stage='demo' AND d.state='sent'
 JOIN sends c ON c.id=r.id AND c.stage='confirmation' AND c.state='sent'
 WHERE r.email IN (SELECT value FROM json_each(?)) AND r.marketing=1
 AND r.confirmed BETWEEN r.created AND r.created+172800
 AND json_extract(r.payload,'$.plan')='sara-2'
 AND NOT EXISTS(SELECT 1 FROM stopped WHERE email=r.email)
 AND NOT EXISTS(SELECT 1 FROM requests n WHERE n.email=r.email AND n.created>r.created AND n.confirmed IS NOT NULL)`,JSON.stringify(leads.map(l=>l.email.toLowerCase())));
 let n=0;
 for(const l of leads){
  const email=l.email.toLowerCase();
  const r=verified.find(x=>x.email===email&&x.confirmed===l.confirmed);
  if(!r||!/^[-a-z0-9_.+]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)||email.endsWith('.invalid'))continue;
  const p=JSON.parse(r.payload),drafts=pair(p),saved=JSON.parse(l.drafts);
  if(!drafts||!p.marketing||!p.timezone||!p.permission||!/^[a-f0-9]{64}$/.test(p.token)||saved.length>18)continue;
  try{new Intl.DateTimeFormat('en',{timeZone:p.timezone})}catch{continue}
  // Insert and qualify together. The second statement runs only after a successful reservation.
  const [res]=await db.batch([
   stmt(db,`INSERT OR IGNORE INTO sequences(lead,address,version,proof,zone,due,state,changed)
    SELECT id,?,version+1,?,?,?,'active',unixepoch() FROM leads
    WHERE id=? AND version=? AND stage=? AND lower(email)=?
    AND (SELECT value FROM config WHERE name='autoMail')='on'
    AND NOT EXISTS(SELECT 1 FROM blocks WHERE address=?)
    AND (SELECT count(*) FROM leads WHERE email=? COLLATE NOCASE)=1`,email,r.id,p.timezone,r.delivered+86400,l.id,l.version,l.stage,email,email,email),
   stmt(db,"UPDATE leads SET drafts=?,stage='qualified',updated=unixepoch(),version=version+1 WHERE id=? AND version=? AND changes()=1",JSON.stringify([...drafts,...saved]),l.id,l.version)
  ]);
  n+=res.meta.changes;
  if(n>=5)break;
 }
 return n+' new two-email sequences'
}

export async function daily({DB,SARA,GROWTH}){
 const since="date('now','-13 days')";
 const [views,signups,sends,wins,enabled,quota]=await Promise.all([
  rows(GROWTH,"SELECT day,sum(n) views FROM activity WHERE event='view' AND day>="+since+" GROUP BY day"),
  rows(SARA,`SELECT date(confirmed,'unixepoch') day,count(*) optins FROM requests WHERE marketing=1 AND confirmed BETWEEN created AND created+172800 AND confirmed>=unixepoch(${since}) AND email NOT LIKE '%.invalid' GROUP BY day`),
  rows(SARA,`SELECT date(created,'unixepoch') day,sum(stage='confirmation') confirmations,sum(stage='demo') demos,sum(stage='campaign-0') firsts,sum(stage='campaign-1') followups FROM sends WHERE state='sent' AND created>=unixepoch(${since}) GROUP BY day`),
  rows(DB,"SELECT date(at,'unixepoch') day,count(*) wins FROM first_wins WHERE at>=unixepoch("+since+") GROUP BY day"),
  get(DB,'autoMail'),one(SARA,"SELECT count(*) used FROM sends WHERE created>unixepoch()-86400")
 ]);
 const days=Array.from({length:14},(_,i)=>{const day=new Date((now()-i*86400)*1000).toISOString().slice(0,10);
  return Object.assign({day},...[views,signups,sends,wins].map(group=>group.find(r=>r.day===day)))});
 return {days,active:enabled==='on',used:quota.used}
}
export async function switchMail(db,on){
 await put(db,'autoMail',on?'on':'off');
 return {message:on?'Verified follow-ups enabled':'All campaign sending paused'}
}

