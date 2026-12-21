"""Install the checked-in dashboard extension in the private Sellbird cloud working tree."""
from pathlib import Path
import sys,shutil,json
here=Path(__file__).resolve().parent
target=Path(sys.argv[1]).resolve()
config=json.loads((target/'wrangler.json').read_text())
assert config['name']=='sellbird-prospects'
config['d1_databases']=[x for x in config['d1_databases'] if x['binding']!='GROWTH']+[{**json.loads((here/'wrangler.json').read_text())['d1_databases'][0],'binding':'GROWTH'}]
(target/'wrangler.json').write_text(json.dumps(config,indent=2)+'\n')
for name in ['acquisition.js','acquisition.sql','test-acquisition.mjs']:
 shutil.copy(here/name,target/name)
shutil.copy(here/'editor.mjs',target/'editor.mjs')
shutil.copy(here/'admin.js',target/'growth.js')
shutil.copy(here.parents[1]/'lib/industries.json',target/'markets.json')
def patch(name,changes,addon=None):
 p=target/name
 s=p.read_text(encoding='utf8')
 for old,new in changes:
  if new not in s:
   assert old in s,old
   s=s.replace(old,new,1)
 if addon:s=s.split('/* growth extension */')[0].rstrip()+'\n/* growth extension */\n'+(here/addon).read_text(encoding='utf8')
 p.write_text(s,encoding='utf8')
patch('worker.js',[
 ("import {matchOptins}",'import {growth,growthTick} from "./growth.js";\nimport {matchOptins}'),
 ('await tick(env,event.scheduledTime,snapshot)','await Promise.all([tick(env,event.scheduledTime,snapshot),growthTick(env,new Date(event.scheduledTime))])'),
 ("      if(path==='/desktop')","      if(path==='/growth')return reply(await growth(env));\n      if(path==='/desktop')"),
 ("    if(path==='/desktop-report')","    if(path==='/growth')return reply(await growth(env,x));\n    if(path==='/desktop-report')")])
patch('client.txt',[
 ("'Today','People'","'Today','Growth','People'"),
 ("['Set up','Numbers','Automation']","['Set up','Numbers','Automation','Growth']"),
 (" if(view==='Automation')"," if(view==='Growth'){const g=await api('/growth');if(id!==serial)return;growthPanel(g)}else if(view==='Automation')"),
 ('controls(l);','controls(l);revenueControl(l);')],'panel.txt')
patch('style.css',[],'panel.css')
patch("automation.js",[
 ("import {matchOptins}", "import {autoEnroll} from './acquisition.js';\nimport {matchOptins}"),
 ("if(m%10===5&&env.GMAIL_READ&&env.GMAIL_SEND)await job(env,'Campaigns',dispatch)", "if(m%10===5&&env.GMAIL_READ&&env.GMAIL_SEND){await job(env,'Verified enrollment',autoEnroll);await job(env,'Campaigns',dispatch)}")])
patch('client.txt',[
 ('Review the record and drafts before qualifying. Campaigns require separate approval.', 'Eligible new subscribers enroll automatically when enabled in Growth. Other records require separate approval.'),
 ('Only qualified, confirmed subscribers can be approved.', 'Verified subscribers can enroll automatically after their requested demo. Manage in Growth.')])
patch('mail.js',[
 ("AND confirmed IS NOT NULL AND confirmed<=created+172800","AND confirmed BETWEEN created AND created+172800"),
 ("const list=await rows(db,\"SELECT * FROM sequences", "if(await get(db,'autoMail')==='off')return 'Campaigns paused';\n const list=await rows(db,\"SELECT * FROM sequences"),
 ("ORDER BY due LIMIT 50","ORDER BY due LIMIT 250"),
 ("AND NOT EXISTS(SELECT 1 FROM stopped WHERE email=?)`,s.proof,stage,s.address);",
 """AND NOT EXISTS(SELECT 1 FROM stopped WHERE email=?)
   AND EXISTS(SELECT 1 FROM requests r WHERE r.id=? AND r.email=? AND r.marketing=1 AND r.confirmed BETWEEN r.created AND r.created+172800
    AND NOT EXISTS(SELECT 1 FROM requests newer WHERE newer.email=r.email AND newer.created>r.created AND newer.confirmed IS NOT NULL))`,s.proof,stage,s.address,s.proof,s.address);"""),
 ("AND NOT EXISTS(SELECT 1 FROM blocks WHERE address=?) AND EXISTS(SELECT 1 FROM leads WHERE id=? AND version=? AND stage='qualified')`,s.lead,s.step,s.address,s.lead,s.version);",
 """AND NOT EXISTS(SELECT 1 FROM config WHERE name='autoMail' AND value='off')
   AND (SELECT count(*) FROM leads WHERE email=? COLLATE NOCASE)=1
   AND NOT EXISTS(SELECT 1 FROM blocks WHERE address=?) AND EXISTS(SELECT 1 FROM leads WHERE id=? AND version=? AND stage='qualified')`,s.lead,s.step,s.address,s.address,s.lead,s.version);""")])
