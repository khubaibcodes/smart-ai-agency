"""Receive normalized signed events via the private bridge. Time is in seconds except duration (ms)."""
import re

DAY = 86400


async def retain(w, now):
    if not await w.sql("SELECT 1 FROM sqlite_master WHERE type='table' AND name='portal_call_usage'").first():
        return
    await w.sql("DELETE FROM portal_call_usage WHERE started<=?", now-400*DAY).run()
    # A booking can finish after the webhook. Capture the confirmed slot before
    # the separate calendar cleanup removes past reservations.
    await w.sql("""UPDATE portal_call_usage AS u SET booked=b.slot
                   FROM portal_bookings AS b WHERE u.tenant=b.tenant AND u.ref=b.ref
                   AND u.booked IS NULL AND u.started>? AND b.state='confirmed'""",
                now-30*DAY).run()
    await w.sql("""UPDATE portal_call_usage SET details=NULL,callback_id=NULL,booked=NULL
                   WHERE started<=? AND callback_id IS NOT NULL""", now-30*DAY).run()


async def ingest(w, d, now, reply):
    if getattr(w.env, "SARA_CALL_SYNC", "") != "yes":
        return reply({},404)
    if "session" in d:
        return reply({},403)
    def integer(key, low, high):
        return type(d.get(key)) is int and low <= d[key] <= high
    if not (integer("started",now-30*DAY+1,now+60) and integer("revision",0,2**31)
            and integer("rank",1,3) and (d.get("duration") is None or integer("duration",0,86400000))
            and (d.get("micros") is None or integer("micros",0,10**10))
            and re.fullmatch("[a-f0-9]{32}",str(d.get("id")))
            and re.fullmatch("[a-f0-9]{64}",str(d.get("ref")))
            and re.fullmatch("[a-f0-9-]{36}",str(d.get("callback")))
            and (d.get("details") is None or re.fullmatch("[a-zA-Z0-9_-]{20,8192}",str(d["details"])))):
        return reply({},400)
    # Recheck the account at write time. A retry replaces one cost, never adds to it.
    change = await w.sql("""INSERT INTO portal_call_usage
        (tenant,ref,started,duration,micros,cost_rank,details,callback_id,updated,booked)
        SELECT a.id,?,?,?,?,?,?,?,?,b.slot FROM portal_accounts a
        LEFT JOIN portal_bookings b ON b.tenant=a.id AND b.ref=? AND b.state='confirmed'
        WHERE a.id=? AND a.enabled=1 AND a.revision=? AND a.managed_org IS NOT NULL
        ON CONFLICT(tenant,ref) DO UPDATE SET
          duration=CASE WHEN duration IS NULL OR excluded.duration>duration
                        THEN excluded.duration ELSE duration END,
          micros=CASE WHEN excluded.cost_rank>=cost_rank THEN COALESCE(excluded.micros,micros) ELSE micros END,
          cost_rank=MAX(cost_rank,excluded.cost_rank),
          details=COALESCE(excluded.details,details),booked=COALESCE(excluded.booked,booked),
          updated=excluded.updated
        WHERE started=excluded.started""",
        d["ref"],d["started"],d.get("duration"),d.get("micros"),d["rank"] if d.get("micros") is not None else 0,
        d.get("details"),d["callback"],now,d["ref"],d["id"],d["revision"]).run()
    return reply({},200 if change.meta.changes else 409)


async def history(w,d,row,now,reply,owner):
    if getattr(w.env,"SARA_CALL_SYNC","") != "yes":
        return reply({},404)
    target=d.get("tenant")
    if target!=row.id and (row.email!=owner or getattr(w.env,"SARA_MANAGED_CLIENTS","")!="yes"):
        return reply({},403)
    rows=await w.sql("""SELECT u.ref,u.started,u.duration,u.details,u.updated,
        COALESCE(b.slot,u.booked) AS slot,c.request_id AS callback,c.done
        FROM portal_call_usage u JOIN portal_accounts a ON a.id=u.tenant
        LEFT JOIN portal_callbacks c ON c.tenant=u.tenant AND c.request_id=u.callback_id
        LEFT JOIN portal_bookings b ON b.tenant=u.tenant AND b.ref=u.ref AND b.state='confirmed'
        WHERE u.tenant=? AND a.enabled=1 AND u.started>?
        AND EXISTS(SELECT 1 FROM portal_accounts WHERE id=? AND session=? AND enabled=1 AND until_ts>?)
        ORDER BY u.started DESC,u.ref LIMIT 100""",target,now-30*DAY,row.id,d["session"],now).all()
    return reply({"calls":[dict(ref=r.ref,started=r.started,duration=r.duration,details=r.details,
        slot=r.slot,callback=("Done" if r.done else "Open") if r.callback else None,updated=r.updated)
        for r in rows.results]})


async def usage(w,month):
    if getattr(w.env,"SARA_CALL_SYNC","") != "yes":
        return {}
    rows=await w.sql("""SELECT tenant,COUNT(*) AS n,SUM(duration) AS ms,
        SUM(micros) AS cost,COUNT(*)-COUNT(micros) AS missing FROM portal_call_usage
        WHERE started>=unixepoch(?||'-01') AND started<unixepoch(?||'-01','+1 month')
        GROUP BY tenant""",month,month).all()
    return {r.tenant:dict(calls=r.n,ms=r.ms or 0,cents=((r.cost or 0)+5000)//10000,
                          missing=r.missing) for r in rows.results}
