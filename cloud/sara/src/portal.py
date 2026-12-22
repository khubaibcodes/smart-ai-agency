"""Private Sara bridge. Session and code digests are computed by the web server."""
import time, secrets
OWNER="smrtaisolutions@gmail.com"
CHECK_LEASE=90

async def handle(w,d,sender,reply):
    op=d["op"]
    stage=getattr(getattr(w,"env",None),"SARA_STAGING_ID",None)
    owner=getattr(w.env,"SARA_STAGING_OWNER",None) if stage else OWNER
    allowed={str(owner)}
    if stage:
        allowed.update(str(getattr(w.env,"SARA_STAGING_STAFF","") or "").split(","))
        allowed.discard("")
        if not owner: return reply({},503)
        if op in ("request","verify","access") and d.get("email") not in allowed:
            return reply({},401)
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
    if op in ("tool","hold","finish","booking_lookup","booking_reserved","booking_reserve","booking_begin","booking_release","booking_confirm"):
        row=await w.sql("SELECT * FROM portal_accounts WHERE id=? AND enabled=1",d["id"]).first()
    else:
        if not d.get("session"):
            return reply({},401)
        row=await w.sql("SELECT * FROM portal_accounts WHERE session=? AND enabled=1 AND until_ts>?",d["session"],now).first()
    if not row or (stage and row.email not in allowed):
        return reply({},401)
    if op=="logout":
        await w.sql("UPDATE portal_accounts SET session=NULL WHERE id=?",row.id).run()
    elif op=="access":
        if row.email!=owner or d["email"]==owner:
            return reply({},403)
        await w.sql("""INSERT INTO portal_accounts(id,email,enabled) VALUES(?,?,?)
            ON CONFLICT(email) DO UPDATE SET enabled=excluded.enabled,session=NULL,otp=NULL""",
            secrets.token_hex(16),d["email"],int(d["enabled"])).run()
    elif op=="health":
        if d.get("revision")!=row.revision:
            return reply({},409)
        if not await w.allow("portal-health:"+row.id+":"+str(now//3600),20):
            return reply({},429)
    elif op=="web_test":
        if d.get("revision")!=row.revision:
            return reply({},409)
        # The tenant is derived from the verified session, never a browser field.
        if not await w.allow("portal-web-test:"+row.id+":"+str(now//3600),3):
            return reply({},429)
        if not await w.allow("portal-web-test-day:"+row.id+":"+str(now//86400),10):
            return reply({},429)
    elif op=="save":
        change=await w.sql("UPDATE portal_accounts SET config=?,revision=revision+1 WHERE id=? AND revision=? AND enabled=1",
            d["config"],row.id,d["revision"]).run()
        if not change.meta.changes:
            return reply({},409)
    elif op in ("read","tool"):
        data=dict(id=row.id,config=row.config,revision=row.revision,email=row.email,owner=row.email==owner)
        if op=="read":
            stats=await w.sql("SELECT count(*) AS n FROM portal_bookings WHERE tenant=? AND state='confirmed' AND slot>=?",row.id,now).first()
            data["upcoming"]=stats.n
            if row.email==owner:
                clients=await w.sql("SELECT email,enabled FROM portal_accounts WHERE email<>? ORDER BY email LIMIT 200",owner).all()
                data["clients"]=[dict(email=c.email,enabled=bool(c.enabled)) for c in clients.results if not stage or c.email in allowed]
        return reply(data)
    elif op=="booking_lookup":
        b=await w.sql("""SELECT slot,COALESCE(end_slot,slot+3600) AS end_slot,ref,state,attempt,calendar_key
            FROM portal_bookings WHERE tenant=? AND ref=? AND (state<>'checking' OR created>?)""",
            row.id,d["ref"],now-CHECK_LEASE).first()
        if b:
            return reply({"booking":dict(slot=b.slot,end=b.end_slot,ref=b.ref,state=b.state,
                attempt=b.attempt,calendarKey=b.calendar_key)})
        cancelled=await w.sql("""SELECT old_slot FROM portal_booking_changes
            WHERE tenant=? AND ref=? AND action='cancel' AND state='done' LIMIT 1""",row.id,d["ref"]).first()
        return reply({"booking":dict(slot=cancelled.old_slot,end=cancelled.old_slot,ref=d["ref"],
            state="cancelled",attempt=None,calendarKey=None) if cancelled else None})
    elif op=="booking_reserved":
        rows=await w.sql("""SELECT slot,COALESCE(end_slot,slot+3600) AS end_slot,state,ref,attempt,calendar_key
            FROM portal_bookings WHERE tenant=? AND slot<? AND COALESCE(end_slot,slot+3600)>?
            AND (state<>'checking' OR created>?)""",
            row.id,d["end"],d["start"],now-CHECK_LEASE).all()
        changes=await w.sql("""SELECT new_slot,end_slot,ref,state FROM portal_booking_changes
            WHERE tenant=? AND new_slot<? AND end_slot>? AND state IN ('checking','pending')
            AND (state<>'checking' OR created>?)""",row.id,d["end"],d["start"],now-CHECK_LEASE).all()
        return reply({"reserved":[dict(slot=b.slot,end=b.end_slot,state=b.state,ref=b.ref,attempt=b.attempt,calendarKey=b.calendar_key) for b in rows.results]+
            [dict(slot=b.new_slot,end=b.end_slot,state=b.state,ref=b.ref,attempt=None,calendarKey=None) for b in changes.results]})
    elif op=="booking_reserve":
        slot,end=d["slot"],d["end"]
        if not isinstance(slot,int) or not isinstance(end,int) or end-slot not in (1800,3600):
            return reply({},400)
        await w.sql("DELETE FROM portal_bookings WHERE tenant=? AND state='checking' AND created<=?",
            row.id,now-CHECK_LEASE).run()
        change=await w.sql("""INSERT OR IGNORE INTO portal_bookings
            (tenant,slot,ref,state,created,end_slot,attempt,calendar_key)
            SELECT ?,?,?,'checking',?,?,?,?
            WHERE NOT EXISTS (SELECT 1 FROM portal_bookings WHERE tenant=?
                AND slot<? AND COALESCE(end_slot,slot+3600)>?)
            AND NOT EXISTS (SELECT 1 FROM portal_booking_changes WHERE tenant=? AND
                ((ref=? AND action='cancel' AND state='done') OR
                 (new_slot<? AND end_slot>? AND state IN ('checking','pending')
                  AND (state<>'checking' OR created>?))))""",
            row.id,slot,d["ref"],now,end,d["attempt"],d["calendarKey"],row.id,end,slot,
            row.id,d["ref"],end,slot,now-CHECK_LEASE).run()
        if not change.meta.changes:
            return reply({},409)
    elif op=="booking_begin":
        change=await w.sql("""UPDATE portal_bookings SET state='pending' WHERE tenant=? AND ref=?
            AND attempt=? AND state='checking' AND created>?""",
            row.id,d["ref"],d["attempt"],now-CHECK_LEASE).run()
        if not change.meta.changes:
            return reply({},409)
    elif op=="booking_release":
        change=await w.sql("""DELETE FROM portal_bookings WHERE tenant=? AND ref=?
            AND attempt=? AND state IN ('checking','pending')""",row.id,d["ref"],d["attempt"]).run()
        if not change.meta.changes:
            return reply({},409)
    elif op=="booking_confirm":
        change=await w.sql("""UPDATE portal_bookings SET state='confirmed' WHERE tenant=? AND ref=?
            AND attempt=? AND state IN ('pending','confirmed')""",row.id,d["ref"],d["attempt"]).run()
        if not change.meta.changes:
            return reply({},409)
    elif op=="booking_list":
        rows=await w.sql("""SELECT b.ref,b.slot,COALESCE(b.end_slot,b.slot+3600) AS end_slot,
            b.calendar_key,b.state,c.action,c.state AS change_state,c.new_slot,c.end_slot AS change_end,
            c.attempt AS change_attempt FROM portal_bookings b
            LEFT JOIN portal_booking_changes c ON c.tenant=b.tenant AND c.ref=b.ref
            AND c.state IN ('checking','pending') AND (c.state<>'checking' OR c.created>?)
            WHERE b.tenant=? AND (b.slot>=? OR c.state IS NOT NULL) AND b.state='confirmed' ORDER BY b.slot LIMIT 100""",
            now-CHECK_LEASE,row.id,now).all()
        return reply({"bookings":[dict(ref=b.ref,slot=b.slot,end=b.end_slot,calendarKey=b.calendar_key,
            state=b.state,change=dict(action=b.action,state=b.change_state,slot=b.new_slot,end=b.change_end,attempt=b.change_attempt)
            if b.change_state else None) for b in rows.results]})
    elif op=="booking_change_reserve":
        await w.sql("DELETE FROM portal_booking_changes WHERE tenant=? AND state='checking' AND created<=?",
            row.id,now-CHECK_LEASE).run()
        action=d["action"]; target=d.get("slot"); end=d.get("end")
        if action not in ("cancel","reschedule") or (action=="reschedule" and
            (not isinstance(target,int) or not isinstance(end,int) or end-target not in (1800,3600))):
            return reply({},400)
        if action=="cancel": target=end=None
        changed=await w.sql("""INSERT OR IGNORE INTO portal_booking_changes
            (tenant,ref,attempt,action,state,old_slot,new_slot,end_slot,created)
            SELECT tenant,ref,?,?,'checking',slot,?,?,? FROM portal_bookings
            WHERE tenant=? AND ref=? AND slot=? AND state='confirmed' AND calendar_key=?
            AND NOT EXISTS (SELECT 1 FROM portal_booking_notifications n WHERE n.tenant=portal_bookings.tenant
              AND n.ref=portal_bookings.ref AND n.state='pending')
            AND (? IS NULL OR (NOT EXISTS (SELECT 1 FROM portal_bookings b
                WHERE b.tenant=? AND b.slot<? AND COALESCE(b.end_slot,b.slot+3600)>?)
                AND NOT EXISTS (SELECT 1 FROM portal_booking_changes c WHERE c.tenant=?
                AND c.new_slot<? AND c.end_slot>? AND c.state IN ('checking','pending'))))""",
            d["attempt"],action,target,end,now,row.id,d["ref"],d["oldSlot"],d["calendarKey"],
            target,row.id,end,target,row.id,end,target).run()
        if not changed.meta.changes: return reply({},409)
    elif op=="booking_change_begin":
        changed=await w.sql("""UPDATE portal_booking_changes SET state='pending' WHERE tenant=? AND ref=?
            AND attempt=? AND state='checking' AND created>?""",
            row.id,d["ref"],d["attempt"],now-CHECK_LEASE).run()
        if not changed.meta.changes: return reply({},409)
    elif op=="booking_change_release":
        changed=await w.sql("""DELETE FROM portal_booking_changes WHERE tenant=? AND ref=? AND attempt=?
            AND state IN ('checking','pending')""",row.id,d["ref"],d["attempt"]).run()
        if not changed.meta.changes: return reply({},409)
    elif op=="booking_change_finish":
        changed=await w.sql("""UPDATE portal_booking_changes SET state='done' WHERE tenant=? AND ref=? AND attempt=?
            AND state='pending' AND EXISTS (SELECT 1 FROM portal_bookings b WHERE b.tenant=portal_booking_changes.tenant
                AND b.ref=portal_booking_changes.ref AND b.slot=portal_booking_changes.old_slot AND b.state='confirmed')""",
            row.id,d["ref"],d["attempt"]).run()
        if not changed.meta.changes: return reply({},409)
    elif op=="notification_begin":
        if d["channel"] not in ("sms","email"): return reply({},400)
        if not await w.allow("portal-notify:"+row.id+":"+str(now//3600),20): return reply({},429)
        changed=await w.sql("""INSERT OR IGNORE INTO portal_booking_notifications
            (tenant,ref,slot,channel,attempt,state,created)
            SELECT tenant,ref,slot,?,?,'pending',? FROM portal_bookings
            WHERE tenant=? AND ref=? AND slot=? AND state='confirmed' AND calendar_key=?
            AND NOT EXISTS (SELECT 1 FROM portal_booking_changes c WHERE c.tenant=portal_bookings.tenant
                AND c.ref=portal_bookings.ref AND c.state IN ('checking','pending'))
            AND NOT EXISTS (SELECT 1 FROM portal_booking_notifications n WHERE n.tenant=portal_bookings.tenant
                AND n.ref=portal_bookings.ref AND n.state='pending')""",
            d["channel"],d["attempt"],now,row.id,d["ref"],d["slot"],d["calendarKey"]).run()
        if not changed.meta.changes: return reply({},409)
    elif op in ("notification_finish","notification_release"):
        args=(row.id,d["ref"],d["slot"],d["channel"],d["attempt"])
        condition=" WHERE tenant=? AND ref=? AND slot=? AND channel=? AND attempt=? AND state='pending'"
        if op=="notification_release":
            changed=await w.sql("DELETE FROM portal_booking_notifications"+condition,*args).run()
        else:
            if d["state"] not in ("accepted","review"): return reply({},400)
            changed=await w.sql("UPDATE portal_booking_notifications SET state=?"+condition,d["state"],*args).run()
        if not changed.meta.changes: return reply({},409)
    elif op=="usage":
        if not await w.allow("portal-usage:"+row.id+":"+str(now//3600),12): return reply({},429)
        counts=await w.sql("""SELECT
          (SELECT count(*) FROM portal_bookings WHERE tenant=? AND state='confirmed' AND slot>=?) AS upcoming,
          (SELECT count(*) FROM portal_booking_changes WHERE tenant=? AND action='cancel' AND state='done' AND created>=? AND created<?) AS cancelled,
          (SELECT count(*) FROM portal_booking_changes WHERE tenant=? AND action='reschedule' AND state='done' AND created>=? AND created<?) AS rescheduled,
          (SELECT count(*) FROM portal_booking_notifications WHERE tenant=? AND state='accepted' AND created>=? AND created<?) AS accepted""",
          row.id,now,row.id,d["start"],d["end"],row.id,d["start"],d["end"],row.id,d["start"],d["end"]).first()
        return reply(dict(upcoming=counts.upcoming,cancelled=counts.cancelled,rescheduled=counts.rescheduled,accepted=counts.accepted))
    elif op=="hold":
        await w.sql("DELETE FROM portal_bookings WHERE tenant=? AND state='checking' AND created<=?",
            row.id,now-CHECK_LEASE).run()
        change=await w.sql("""INSERT OR IGNORE INTO portal_bookings(tenant,slot,ref,state,created)
            SELECT ?,?,?,'pending',? WHERE NOT EXISTS (SELECT 1 FROM portal_bookings WHERE tenant=?
                AND slot<? AND COALESCE(end_slot,slot+3600)>?) AND NOT EXISTS
            (SELECT 1 FROM portal_booking_changes WHERE tenant=? AND
             ((ref=? AND action='cancel' AND state='done') OR (new_slot<? AND end_slot>? AND state IN ('checking','pending'))))""",
            row.id,d["slot"],d["ref"],now,row.id,d["slot"]+3600,d["slot"],
            row.id,d["ref"],d["slot"]+3600,d["slot"]).run()
        if not change.meta.changes:
            return reply({},409)
    elif op=="finish":
        if d["ok"]:
            await w.sql("UPDATE portal_bookings SET state='confirmed' WHERE tenant=? AND ref=? AND attempt IS NULL",row.id,d["ref"]).run()
        else:
            await w.sql("DELETE FROM portal_bookings WHERE tenant=? AND ref=? AND state='pending' AND attempt IS NULL",row.id,d["ref"]).run()
    else:
        return reply({},400)
    return reply({})
