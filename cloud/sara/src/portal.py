"""Private Sara bridge. Session and code digests are computed by the web server."""
import time, secrets, re
if __package__:
    from . import callback_mail, call_sync, subscriptions, billing
else:
    import callback_mail, call_sync, subscriptions, billing
OWNER="smrtaisolutions@gmail.com"

async def purge_callbacks(w, now):
    await call_sync.retain(w, now)
    # Continue retention after the inbox is disabled, including during rollback.
    if await w.sql("SELECT 1 FROM sqlite_master WHERE type='table' AND name='portal_callbacks'").first():
        await w.sql("DELETE FROM portal_callbacks WHERE created<=?", now-30*86400).run()


async def managed_clients(w,d,row,now,reply):
    if getattr(w.env,"SARA_MANAGED_CLIENTS","") != "yes":
        return reply({},404)
    if row.email != OWNER or row.id != d.get("ownerId"):
        return reply({},403)
    auth=(row.id,OWNER,d["session"],now)
    owner="SELECT 1 FROM portal_accounts WHERE id=? AND email=? AND session=? AND enabled=1 AND until_ts>?"
    op=d["op"]
    if op=="client_list":
        rows=await w.sql(f"""SELECT id,email,enabled,revision,client_label,managed_checked
            FROM portal_accounts WHERE email<>? AND EXISTS ({owner})
            ORDER BY enabled DESC,lower(coalesce(client_label,email)),email""",OWNER,*auth).all()
        return reply({"clients":[dict(id=c.id,email=c.email,enabled=bool(c.enabled),
            revision=c.revision,label=c.client_label,checked=c.managed_checked) for c in rows.results]})
    label=d.get("label")
    if op in ("client_create","client_name") and (not isinstance(label,str) or not 1<=len(label.strip())<=100):
        return reply({},400)
    if op=="client_create":
        email=d.get("email")
        if not isinstance(email,str) or email!=email.strip().lower() or email==OWNER or len(email)>254 or not re.fullmatch(r"[^@\s]+@[^@\s]+",email):
            return reply({},400)
        target=secrets.token_hex(16)
        change=await w.sql(f"""INSERT OR IGNORE INTO portal_accounts(id,email,client_label,enabled)
            SELECT ?,?,?,1 WHERE EXISTS ({owner})""",target,email,label,*auth).run()
    else:
        target=d.get("clientId")
        if not target or target==row.id or type(d.get("revision")) is not int:
            return reply({},403)
        args=(target,OWNER,d["revision"],*auth)
        guard=f"id=? AND email<>? AND revision=? AND EXISTS ({owner})"
        if op=="client_get":
            c=await w.sql(f"SELECT id,config,managed_org,revision FROM portal_accounts WHERE enabled=1 AND {guard}",*args).first()
            if not c:
                return reply({},409)
            result=dict(id=c.id,config=c.config,binding=c.managed_org,revision=c.revision)
            if d.get("review") is True and billing.enabled(w) and billing.ready(w):
                review=await billing.review(w,target,now,guard,args)
                if not review:
                    return reply({},409)
                result["review"]=review
            return reply(result)
        if op=="client_builder":
            if getattr(w.env,"SARA_AGENT_BUILDER","")!="yes":
                return reply({},404)
            binding=d.get("binding")
            if not d.get("config") or not isinstance(binding,str) or not re.fullmatch("[0-9a-f]{64}",binding):
                return reply({},400)
            change=await w.sql(f"""UPDATE portal_accounts SET config=?,revision=revision+1
                WHERE enabled=1 AND managed_org=? AND {guard}""",d["config"],binding,*args).run()
        elif op=="client_access" and type(d.get("enabled")) is bool:
            change=await w.sql(f"""UPDATE portal_accounts SET enabled=?,session=NULL,otp=NULL,
                revision=revision+1 WHERE {guard}""",int(d["enabled"]),*args).run()
        elif op=="client_name":
            change=await w.sql(f"UPDATE portal_accounts SET client_label=?,revision=revision+1 WHERE {guard}",label,*args).run()
        elif op=="client_connect":
            binding=d.get("binding")
            if not isinstance(binding,str) or not re.fullmatch("[0-9a-f]{64}",binding) or not d.get("config"):
                return reply({},400)
            change=await w.sql(f"""UPDATE OR IGNORE portal_accounts SET config=?,managed_org=?,
                managed_checked=?,revision=revision+1 WHERE enabled=1 AND {guard}
                AND (managed_org IS NULL OR managed_org=?)""",d["config"],binding,now,*args,binding).run()
        else:
            return reply({},400)
    if change.meta.changes != 1:
        return reply({},409)
    return reply({"id":target})


CHECK_LEASE=90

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
    if op == "call_event":
        return await call_sync.ingest(w,d,now,reply)
    if op == "callback_inbound":
        # Private bridge only. Never accept a portal session for provider writes.
        tenant = getattr(w.env, "SARA_INBOUND_CALLBACK_TENANT", "")
        if not tenant or getattr(w.env, "SARA_CALLBACKS", "") != "yes":
            return reply({},404)
        if tenant != d.get("id") or "session" in d:
            return reply({},403)
        cutoff = now - 30 * 86400
        # Single conditional insert handles competing deliveries and the open limit.
        col,bind,extra = callback_mail.insert_parts(w, tenant, now)
        change = await w.sql(f"""INSERT OR IGNORE INTO portal_callbacks
            (tenant,request_id,payload,created{col})
            SELECT id,?,?,?{bind} FROM portal_accounts
            WHERE id=? AND revision=? AND enabled=1
            AND (SELECT COUNT(*) FROM portal_callbacks
                 WHERE tenant=? AND done IS NULL AND created>?)<50""",
            d["requestId"],d["payload"],now,*extra,tenant,d["revision"],tenant,cutoff).run()
        if change.meta.changes == 1:
            callback_mail.start(w,sender,tenant,d["requestId"])
        # On retry return the original sealed note for comparison, never replace it.
        existing = await w.sql("""SELECT c.payload FROM portal_callbacks c
            JOIN portal_accounts a ON c.tenant=a.id
            WHERE a.id=? AND a.revision=? AND a.enabled=1
            AND c.request_id=? AND c.created>?""",
            tenant,d["revision"],d["requestId"],cutoff).first()
        if not existing:
            return reply({},409)
        return reply(dict(requestId=d["requestId"],payload=existing.payload))
    if op in ("tool","hold","finish","booking_lookup","booking_reserved","booking_reserve","booking_begin","booking_release","booking_confirm"):
        row=await w.sql("SELECT * FROM portal_accounts WHERE id=? AND enabled=1",d["id"]).first()
    else:
        if not d.get("session"):
            return reply({},401)
        row=await w.sql("SELECT * FROM portal_accounts WHERE session=? AND enabled=1 AND until_ts>?",d["session"],now).first()
    if not row:
        return reply({},401)
    if op.startswith("billing_"):
        return await billing.handle(w,d,row,now,reply,OWNER)
    if op.startswith("subscription_"):
        return await subscriptions.handle(w,d,row,now,reply,OWNER)
    if op == "call_history":
        return await call_sync.history(w,d,row,now,reply,OWNER)
    if op.startswith("client_"):
        return await managed_clients(w,d,row,now,reply)
    if op in ("agency_month","agency_save"):
        if getattr(w.env,"SARA_AGENCY_LEDGER","") != "yes":
            return reply({},404)
        if row.email != OWNER or row.id != d.get("ownerId"):
            return reply({},403)
        month = d.get("month")
        if not isinstance(month,str) or not re.fullmatch(r"20[0-9]{2}-(0[1-9]|1[0-2])",month):
            return reply({},400)
        auth = (row.id,OWNER,d["session"],now)
        if op == "agency_save":
            revision,payload = d.get("revision"),d.get("payload")
            if (type(revision) is not int or revision < 0 or not isinstance(payload,str)
                    or not 0 < len(payload) <= 4096 or not isinstance(d.get("clientId"),str)):
                return reply({},400)
            # Archived clients remain eligible for historical corrections.
            change = await w.sql("""INSERT INTO portal_agency_ledger
                (owner_id,month,client_id,payload,revision,updated)
                SELECT a.id,?,c.id,?,1,? FROM portal_accounts a
                JOIN portal_accounts c ON c.id=? AND c.id<>a.id
                WHERE a.id=? AND a.email=? AND a.session=? AND a.enabled=1 AND a.until_ts>?
                AND (?=0 OR EXISTS (SELECT 1 FROM portal_agency_ledger
                     WHERE owner_id=a.id AND client_id=c.id AND month=?))
                ON CONFLICT(owner_id,month,client_id) DO UPDATE SET
                  payload=excluded.payload,updated=excluded.updated,revision=revision+1
                WHERE revision=?""",month,payload,now,d["clientId"],*auth,revision,month,revision).run()
            if change.meta.changes != 1:
                return reply({},409)
        entries = await w.sql("""SELECT c.id,c.email,c.enabled,l.payload,l.revision,l.updated
            FROM portal_accounts a JOIN portal_accounts c ON c.id<>a.id
            LEFT JOIN portal_agency_ledger l ON l.owner_id=a.id AND l.client_id=c.id AND l.month=?
            WHERE a.id=? AND a.email=? AND a.session=? AND a.enabled=1 AND a.until_ts>?
            ORDER BY c.enabled DESC,c.email""",month,*auth).all()
        usage = await call_sync.usage(w,month)
        receipts={}
        if billing.enabled(w) and billing.ready(w):
            paid=await w.sql("""SELECT tenant,amount FROM portal_invoices
                WHERE month=? AND state='Paid' AND EXISTS (SELECT 1 FROM portal_accounts
                WHERE id=? AND email=? AND session=? AND enabled=1 AND until_ts>?)""",month,*auth).all()
            receipts={r.tenant:r.amount for r in paid.results}
        return reply({"entries":[dict(clientId=c.id,email=c.email,enabled=bool(c.enabled),
                      **({"received":receipts[c.id]} if c.id in receipts else {}),
                      **({"usage":usage[c.id]} if c.id in usage else {}),
                      revision=c.revision or 0,payload=c.payload,updated=c.updated) for c in entries.results]})
    if op in ("callbacks", "callback_add", "callback_done", "callback_job"):
        if getattr(w.env, "SARA_CALLBACKS", "") != "yes":
            return reply({},404)
        # Bind every operation to the authenticated row, including delayed writes.
        if row.id != d.get("tenant"):
            return reply({},403)
        cutoff = now - 30 * 86400
        auth = (row.id, d["session"], now)
        analytics = getattr(w.env,"SARA_CALLBACK_ANALYTICS","") == "yes"
        page = d.get("page",0)
        if type(page) is not int or not 0 <= page <= 10000 or (page and not analytics):
            return reply({},400)
        if op == "callback_job":
            if not analytics:
                return reply({},404)
            outcome, cents, currency = d.get("outcome"), d.get("cents"), d.get("currency")
            if type(d.get("version")) is not int or d["version"] < 0:
                return reply({},400)
            if outcome == "won":
                if type(cents) is not int or not 0 <= cents <= 999999999 or currency not in (
                        "USD","AUD","NZD","GBP","EUR","CAD","PKR","AED","INR","SGD"):
                    return reply({},400)
            elif outcome not in ("pending","lost") or cents is not None or currency is not None:
                return reply({},400)
            change = await w.sql("""UPDATE portal_callbacks SET outcome=?,cents=?,currency=?,version=version+1
                WHERE tenant=? AND request_id=? AND version=? AND done IS NOT NULL AND created>?
                AND EXISTS (SELECT 1 FROM portal_accounts WHERE id=? AND session=? AND enabled=1 AND until_ts>?)""",
                outcome,cents,currency,row.id,d["requestId"],d["version"],cutoff,*auth).run()
            if change.meta.changes != 1:
                return reply({},409)
        if op == "callback_add":
            col,bind,extra = callback_mail.insert_parts(w, row.id, now)
            change = await w.sql(f"""INSERT OR IGNORE INTO portal_callbacks
                (tenant,request_id,payload,created{col})
                SELECT id,?,?,?{bind} FROM portal_accounts
                WHERE id=? AND session=? AND enabled=1 AND until_ts>?
                AND (SELECT COUNT(*) FROM portal_callbacks
                     WHERE tenant=? AND done IS NULL AND created>?)<50""",
                d["requestId"],d["payload"],now,*extra,*auth,row.id,cutoff).run()
            if change.meta.changes != 1:
                return reply({},409)
            callback_mail.start(w,sender,row.id,d["requestId"])
        elif op == "callback_done":
            change = await w.sql("""UPDATE portal_callbacks SET done=?
                WHERE request_id=? AND tenant=? AND done IS NULL AND created>?
                AND EXISTS (SELECT 1 FROM portal_accounts
                            WHERE id=? AND session=? AND enabled=1 AND until_ts>?)""",
                now,d["requestId"],row.id,cutoff,*auth).run()
            if change.meta.changes != 1:
                return reply({},409)
        report = None
        fields = ""
        if analytics:
            fields = ",c.outcome,c.currency,c.cents,c.version"
            # Count the complete creation cohort, independently of the inbox page.
            groups = await w.sql("""SELECT CAST((?-c.created)/86400 AS INTEGER) AS age,
                count(*) AS total,count(c.done) AS completed,coalesce(sum(c.done-c.created),0) AS elapsed,
                sum(c.outcome='won') AS won,sum(c.outcome='lost') AS lost,c.currency,
                coalesce(sum(c.cents),0) AS cents
                FROM portal_callbacks c JOIN portal_accounts a ON a.id=c.tenant
                WHERE a.id=? AND a.session=? AND a.enabled=1 AND a.until_ts>? AND c.created>? AND c.created<=?
                GROUP BY age,c.currency""",now,*auth,cutoff,now).all()
            report = [dict(age=g.age,total=g.total,completed=g.completed,elapsed=g.elapsed,
                      won=g.won,lost=g.lost,currency=g.currency,cents=g.cents) for g in groups.results]
        rows = await w.sql(f"""SELECT c.request_id,c.payload,c.created,c.done{fields}
            FROM portal_callbacks c JOIN portal_accounts a ON a.id=c.tenant
            WHERE a.id=? AND a.session=? AND a.enabled=1 AND a.until_ts>? AND c.created>?
            AND (c.done IS NULL OR c.request_id IN (
                SELECT request_id FROM portal_callbacks WHERE tenant=? AND done IS NOT NULL AND created>?
                ORDER BY done DESC,created,request_id LIMIT 20 OFFSET ?))
            ORDER BY c.done IS NOT NULL, c.done DESC, c.created, c.request_id LIMIT 70""",
            *auth,cutoff,row.id,cutoff,page*20).all()
        states = await callback_mail.statuses(w,row.id)
        return reply({"report":report,"items":[dict(requestId=r.request_id,payload=r.payload,
                    job=dict(outcome=r.outcome,cents=r.cents,currency=r.currency,version=r.version) if analytics else None,
                    created=r.created,done=r.done,mail=states.get(r.request_id),
                    overdue=r.done is None and r.created+callback_mail.REVIEW_AFTER <= now)
                    for r in rows.results]})
    if op=="reserve_voice":
        # One atomic claim across instances. Recheck the enabled session and
        # revision in the insert itself. No fallback if D1 is unavailable.
        start,end=d["start"],d["end"]
        if not (start <= now < end and 0 < end-start <= 600):
            return reply({},403)
        if billing.enabled(w):
            if not await billing.claim(w,d,now):
                return reply({},403)
            return reply({"reserved":True})
        guard=""
        params=()
        if subscriptions.enabled(w):
            if not subscriptions.ready(w):
                return reply({},403)
            guard=subscriptions.VOICE_GUARD
            params=(now,now)
        change=await w.sql("""INSERT OR IGNORE INTO portal_voice_attempts
            (utc_day,approval,tenant,created)
            SELECT ?,?,id,? FROM portal_accounts
            WHERE session=? AND until_ts>? AND enabled=1 AND id=? AND revision=?"""+guard,
            now//86400,d["approval"],now,d["session"],now,d["tenant"],d["revision"],*params).run()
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
    elif op=="booking_lookup":
        b=await w.sql("""SELECT slot,COALESCE(end_slot,slot+3600) AS end_slot,ref,state,attempt,calendar_key
            FROM portal_bookings WHERE tenant=? AND ref=? AND (state<>'checking' OR created>?)""",
            row.id,d["ref"],now-CHECK_LEASE).first()
        return reply({"booking":dict(slot=b.slot,end=b.end_slot,ref=b.ref,state=b.state,
            attempt=b.attempt,calendarKey=b.calendar_key) if b else None})
    elif op=="booking_reserved":
        rows=await w.sql("""SELECT slot,COALESCE(end_slot,slot+3600) AS end_slot,state,ref,attempt,calendar_key
            FROM portal_bookings WHERE tenant=? AND slot<? AND COALESCE(end_slot,slot+3600)>?
            AND (state<>'checking' OR created>?)""",
            row.id,d["end"],d["start"],now-CHECK_LEASE).all()
        return reply({"reserved":[dict(slot=b.slot,end=b.end_slot,state=b.state,ref=b.ref,attempt=b.attempt,calendarKey=b.calendar_key) for b in rows.results]})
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
                AND slot<? AND COALESCE(end_slot,slot+3600)>?)""",
            row.id,slot,d["ref"],now,end,d["attempt"],d["calendarKey"],row.id,end,slot).run()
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
    elif op=="hold":
        await w.sql("DELETE FROM portal_bookings WHERE tenant=? AND state='checking' AND created<=?",
            row.id,now-CHECK_LEASE).run()
        change=await w.sql("""INSERT OR IGNORE INTO portal_bookings(tenant,slot,ref,state,created)
            SELECT ?,?,?,'pending',? WHERE NOT EXISTS (SELECT 1 FROM portal_bookings WHERE tenant=?
                AND slot<? AND COALESCE(end_slot,slot+3600)>?)""",row.id,d["slot"],d["ref"],now,
            row.id,d["slot"]+3600,d["slot"]).run()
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
