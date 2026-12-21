import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {dispatch} from './mail.js';
import {matchOptins} from './matching.js';
import {autoEnroll,daily,switchMail} from './acquisition.js';
import {now} from './prospecting.js';
const sql=new DatabaseSync(':memory:');
for(const file of ['schema','automation','matching','acquisition'])sql.exec(readFileSync(file+'.sql','utf8'));
sql.exec("CREATE TABLE requests(id text,email text,created int,confirmed int,marketing int,payload text);CREATE TABLE stopped(email text);CREATE TABLE sends(id text,stage text,created int,state text default 'review',primary key(id,stage));CREATE TABLE activity(day text,event text,n int)");
const db={prepare(q){
 const s=sql.prepare(q);let args=[];
 return {bind(...a){args=a;return this},first(){return s.get(...args)},run(){return {meta:s.run(...args)}},all(){return {results:s.all(...args)}}}
},batch:async a=>a.map(s=>s.run())};
const env={DB:db,SARA:db,GROWTH:db,GMAIL_READ:'{}',GMAIL_SEND:'{}'};
Date.now=()=>Date.parse('2026-12-21T10:00:00Z');
let messages=0;
globalThis.fetch=async(url,opts)=>{
 if(url.includes('oauth2'))return Response.json({access_token:'fake'});
 if(url.includes('messages?'))return Response.json({});
 if(url.endsWith('messages/send')){messages++;return Response.json({id:'stub'})}
 throw Error('Unexpected request');
};
sql.exec("INSERT INTO config VALUES('syncReady','1'),('lastSync','"+now()+"')");
for(const name of ['ready','unconfirmed','demoOnly','nodemo','blocked','legacy','nozone','stopped','duplicates']){
 const email=name.toLowerCase()+'@example.com';
 const p={industry:'Plumbing',business:'Willow Plumbing',priority:'booking',report:{example:'A tap is leaking.'},plan:name==='legacy'?'old':'sara-2',marketing:true,permission:'Two emails',timezone:name==='nozone'?'':'UTC',token:'b'.repeat(64)};
 sql.prepare('INSERT INTO requests VALUES(?,?,?,?,?,?)').run(name,email,now()-1000,name==='unconfirmed'?null:now()-555,name==='demoOnly'?0:1,JSON.stringify(p));
 for(const stage of (name==='nodemo'?['confirmation']:['confirmation','demo']))sql.prepare("INSERT INTO sends VALUES(?,?,?,'sent')").run(name,stage,now()-10);
}
sql.exec("INSERT INTO stopped VALUES('stopped@example.com');INSERT INTO blocks VALUES('blocked@example.com','reply',0);INSERT INTO leads(id,company,email,stage,drafts) VALUES('a','D','duplicates@example.com','new','[]'),('b','D','duplicates@example.com','new','[]')");
await matchOptins(env);
assert.match(await autoEnroll(env),/paused/);
await switchMail(db,true);
await autoEnroll(env);await autoEnroll(env);
const seq=sql.prepare('SELECT * FROM sequences').all();
assert.equal(seq.length,1);
assert.equal(seq[0].address,'ready@example.com');
assert.match(sql.prepare("SELECT drafts FROM leads WHERE email='ready@example.com'").get().drafts,/booking requests/);
await dispatch(env);assert.equal(messages,0);
sql.exec("UPDATE sequences SET due=0");
await switchMail(db,false);await dispatch(env);assert.equal(messages,0);
await switchMail(db,true);await dispatch(env);await dispatch(env);assert.equal(messages,1);
sql.exec("UPDATE sequences SET due=0;UPDATE requests SET marketing=0 WHERE id='ready'");
await dispatch(env);assert.equal(messages,1);
sql.exec("UPDATE leads SET stage='won' WHERE id='a'");
assert.equal(sql.prepare('SELECT count(*) n FROM first_wins').get().n,1);
assert.equal((await daily(env)).days.length,14);
console.log('PASS: private drafts, eligibility, demo-only, match, pause, delay, dispatch, withdrawal, reporting');
