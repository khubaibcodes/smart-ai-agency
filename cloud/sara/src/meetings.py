"""Dedicated 30-minute discovery calendar. The authenticated website validates Auckland business hours."""
import json,re,secrets,time,hashlib
from templates import SITE

def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()

async def handle(w, data, sender, respond):
    now=int(time.time())
    action=data["action"]
    if action=="slots":
        rows=await w.sql("""SELECT slot FROM meetings WHERE slot>? AND cancelled IS NULL
            AND (confirmed IS NOT NULL OR created>?)""",now,now-900).all()
        return respond({"taken":[int(r.slot) for r in rows.results]})
    if action=="reserve":
        slot, email, name, label = (data[k] for k in ("slot","email","name","label"))
        if (not now+3600<slot<now+23*86400 or slot%1800 or
            not re.fullmatch(r"[-a-z0-9_.+]+@[a-z0-9.-]+\.[a-z]{2,}",email)
            or email.endswith(".invalid") or not 1<len(name)<=80):
            return respond({},400)
        if not await w.allow("meeting:"+data["bucket"],4) or not await w.allow("meeting-email:"+digest(email)+":"+str(now//3600),2):
            return respond({},429)
        token=secrets.token_hex(32)
        ref=digest(token)
        claim=await w.sql("""INSERT INTO meetings(slot,ref,email,name,label,created)
          SELECT ?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM meetings WHERE email=? AND cancelled IS NULL AND slot>? AND (confirmed IS NOT NULL OR created>?))
          ON CONFLICT(slot) DO UPDATE SET ref=excluded.ref,email=excluded.email,name=excluded.name,label=excluded.label,
          created=excluded.created,confirmed=NULL,cancelled=NULL
          WHERE meetings.cancelled IS NOT NULL OR (meetings.confirmed IS NULL AND meetings.created<=?)""",
          slot,ref,email,name,label,now,email,now,now-900,now-900).run()
        if not claim.meta.changes:
            return respond({},409)
        try:
            budget=await w.sql("""INSERT OR IGNORE INTO sends(id,stage,created)
               SELECT ?,'discovery',? WHERE (SELECT count(*) FROM sends WHERE created>?)<20""",ref,now,now-86400).run()
            if not budget.meta.changes:
                await w.sql("DELETE FROM meetings WHERE ref=? AND confirmed IS NULL",ref).run()
                return respond({},429)
            provider=await sender(w.env)
            link=SITE+"/contact#meeting="+token
            body=("A free 30-minute WhatsApp discovery call was requested for "+label+".\n\n"
                  "Confirm within 15 minutes to reserve the time. Use this private link again to view or cancel the booking.\n"+link+
                  "\n\nAt your appointment, start a WhatsApp call with our team on +64 22 086 4612."
                  "\n\nIf you did not request this, ignore the message. No marketing subscription has been created.\n\nSmart AI Solutions")
            sent=await provider.send_email(email,"Confirm your Smart AI discovery call",body)
            if not sent.ok:
                raise RuntimeError("mail")
            await w.sql("UPDATE sends SET state='sent' WHERE id=? AND stage='discovery'",ref).run()
            return respond({"held":True})
        except Exception:
            await w.sql("DELETE FROM meetings WHERE ref=? AND confirmed IS NULL",ref).run()
            return respond({},503)
    token=data.get("token","")
    if not re.fullmatch("[a-f0-9]{64}",token):
        return respond({},400)
    ref=digest(token)
    row=await w.sql("SELECT * FROM meetings WHERE ref=?",ref).first()
    if not row or row.slot<=now or (not row.confirmed and row.created<=now-900):
        return respond({},410)
    if action=="confirmMeeting" and not row.cancelled and not row.confirmed:
        await w.sql("UPDATE meetings SET confirmed=? WHERE ref=? AND cancelled IS NULL AND confirmed IS NULL AND created>?",now,ref,now-900).run()
    elif action=="cancelMeeting" and not row.cancelled:
        await w.sql("UPDATE meetings SET cancelled=? WHERE ref=? AND cancelled IS NULL",now,ref).run()
    row=await w.sql("SELECT * FROM meetings WHERE ref=?",ref).first()
    if not row:
        return respond({},410)
    state="cancelled" if row.cancelled else "confirmed" if row.confirmed else "pending"
    if action!="meetingStatus" and row.confirmed:
        await alert(w,row,state,now)
    return respond({"state":state,"slot":row.slot})

async def alert(w,row,state,now):
    ident=digest("meeting:"+row.ref+state)
    contact={"firstName":row.name,"lastName":"","email":row.email,
             "service":"Discovery call "+state,
             "message":row.label+" · WhatsApp · 30 minutes. The visitor initiates the call. Reply directly to the visitor for any changes."}
    flag=await w.sql("INSERT OR IGNORE INTO inquiries(id,payload,created,due) VALUES(?,?,?,?)",
                     ident,json.dumps(contact),now,now).run()
    if flag.meta.changes:
        w.ctx.waitUntil(w.notify(ident))
