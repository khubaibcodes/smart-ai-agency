import pages from '../../lib/industries.json';
import channels from '../../lib/traffic-channels.json';
const allowed = new Set(pages.map(p=>p.slug));
const site = 'https://www.smartaiaoltions.com';
const headers = {'Access-Control-Allow-Origin':site,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
export default {
 async fetch(req,env){
  const {pathname}=new URL(req.url);
  if(req.method==='GET' && pathname==='/guides'){
   const list=await env.DB.prepare("SELECT slug,industry,market,title,article,published FROM editions WHERE published IS NOT NULL ORDER BY published DESC LIMIT 150").all();
   const featured=await env.DB.prepare("SELECT v FROM settings WHERE k='featured'").first();
   return Response.json({list:list.results,featured:featured?.v||''},{headers:{...headers,'Cache-Control':'public, max-age=60'}})
  }
  if(req.method!=='POST'||pathname!=='/activity')return new Response(null,{status:404});
  if(req.headers.get('Origin')!==site||!req.headers.get('Content-Type')?.startsWith('text/plain')||!Number(req.headers.get('Content-Length'))||Number(req.headers.get('Content-Length'))>240)return new Response(null,{status:403,headers});
  const data=await req.json().catch(()=>null);
  if(!data||!allowed.has(data.industry)||!channels.includes(data.channel)||!['view','play','calculator','share','guide'].includes(data.event))return new Response(null,{status:400,headers});
  const geo=req.cf?.country||'XX';
  const country=/^[A-Z]{2}$/.test(geo)?geo:'XX';
  await env.DB.prepare("INSERT INTO activity VALUES(date('now'),?,?,?,?,1) ON CONFLICT(day,industry,country,channel,event) DO UPDATE SET n=n+1").bind(data.industry,country,data.channel,data.event).run();
  return new Response(null,{status:204,headers});
 }
}
