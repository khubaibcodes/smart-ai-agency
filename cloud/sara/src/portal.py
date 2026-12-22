"""Private Sara bridge. Session and code digests are computed by the web server."""
import time, secrets
OWNER="smrtaisolutions@gmail.com"

async def handle(w,d,sender,reply):
    op=d["op"]
    now=int(time.time())
    if op=="request":
        if not await w.allow("portal-ip:"+d["bucket"],12):
            return reply({},429)
        row=await w.sql("SELECT id FROM portal_accounts WHERE email=? AND enabled=1",d["email"]).first()
        if not row:
            return reply({})
        if not await w.allow("portal-mail:"+row.id+str(now//3600),5):
            return reply({},429)
        await w.sql("UPDATE portal_accounts SET otp=?,expires=?,attempts=0 WHERE id=?",d["digest"],now+600,row.id).run()
        mail=await sender(w.env)
        r=await mail.send_email(d["email"],"Your Sara portal sign-in code",
            "Your private Sara sign-in code is "+d["code"]+". It expires in 10 minutes. Never share it with anyone. If you didn't request this code, ignore this email.")
        return reply({},200 if r.ok else 503)
    if op=="verify":
        row=await w.sql("""UPDATE portal_accounts SET attempts=attempts+1 WHERE enabled=1 AND email=?
           AND expires>? AND attempts<5 RETURNING id""",d["email"],now).first()
        if row:
            change=await w.sql("""UPDATE portal_accounts SET otp=NULL, session=?, until_ts=?
                WHERE id=? AND otp=? AND enabled=1 AND expires>?""",d["session"],now+43200,row.id,d["digest"],now).run()
            if change.meta.changes:
                return reply({})
        return reply({},401)
    if op in ("tool","hold","finish"):
        row=await w.sql("SELECT * FROM portal_accounts WHERE id=? AND enabled=1",d["id"]).first()
    else:
        if not d.get("session"):
            return reply({},401)
        row=await w.sql("SELECT * FROM portal_accounts WHERE session=? AND enabled=1 AND until_ts>?",d["session"],now).first()
    if not row:
        return reply({},401)
    if op=="reserve_voice":
        # One atomic claim across instances. Recheck the enabled session and
        # revision in the insert itself. No fallback if D1 is unavailable.
        start,end=d["start"],d["end"]
        if not (start <= now < end and 0 < end-start <= 600):
            return reply({},403)
        change=await w.sql("""INSERT OR IGNORE INTO portal_voice_attempts
            (utc_day,approval,tenant,created)
            SELECT ?,?,id,? FROM portal_accounts
            WHERE session=? AND until_ts>? AND enabled=1 AND id=? AND revision=?""",
            now//86400,d["approval"],now,d["session"],now,d["tenant"],d["revision"]).run()
        if change.meta.changes != 1:
            return reply({},429)
        return reply({"reserved":True})
    if op=="logout":
        await w.sql("UPDATE portal_accounts SET session=NULL WHERE id=?",row.id).run()
    elif op=="access":
        if row.email!=OWNER or d["email"]==OWNER:
            return reply({},403)
        await w.sql("""INSERT INTO portal_accounts(id,email,enabled) VALUES(?,?,?)
            ON CONFLICT(email) DO UPDATE SET enabled=excluded.enabled,session=NULL,otp=NULL""",
            secrets.token_hex(16),d["email"],int(d["enabled"])).run()
    elif op=="save":
        change=await w.sql("UPDATE portal_accounts SET config=?,revision=revision+1 WHERE id=? AND revision=? AND enabled=1",
            d["config"],row.id,d["revision"]).run()
        if not change.meta.changes:
            return reply({},409)
    elif op in ("read","tool"):
        data=dict(id=row.id,config=row.config,revision=row.revision,email=row.email,owner=row.email==OWNER)
        if op=="read":
            stats=await w.sql("SELECT count(*) AS n FROM portal_bookings WHERE tenant=? AND state='confirmed' AND slot>=?",row.id,now).first()
            data["upcoming"]=stats.n
            if row.email==OWNER:
                clients=await w.sql("SELECT email,enabled FROM portal_accounts WHERE email<>? ORDER BY email LIMIT 200",OWNER).all()
                data["clients"]=[dict(email=c.email,enabled=bool(c.enabled)) for c in clients.results]
        return reply(data)
    elif op=="hold":
        change=await w.sql("INSERT OR IGNORE INTO portal_bookings VALUES(?,?,?,'pending',?)",row.id,d["slot"],d["ref"],now).run()
        if not change.meta.changes:
            return reply({},409)
    elif op=="finish":
        if d["ok"]:
            await w.sql("UPDATE portal_bookings SET state='confirmed' WHERE tenant=? AND ref=?",row.id,d["ref"]).run()
        else:
            await w.sql("DELETE FROM portal_bookings WHERE tenant=? AND ref=? AND state='pending'",row.id,d["ref"]).run()
    else:
        return reply({},400)
    return reply({})
