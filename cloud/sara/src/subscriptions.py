"""Subscription terms are independent of onboarding preferences and posted ledger entries."""
import time
import re


def enabled(w):
    return getattr(getattr(w,"env",None),"SARA_SUBSCRIPTIONS","")=="yes"


def ready(w):
    return all(getattr(w.env,name,"")=="yes" for name in ("SARA_MANAGED_CLIENTS","SARA_CALL_SYNC"))


# Included in the atomic INSERT for voice reservations, never checked only in the UI.
# Prices are integer cents. Metered cost is millionths of USD, duration is ms.
VOICE_GUARD = """
    AND EXISTS (
        SELECT 1 FROM portal_subscriptions p
        LEFT JOIN portal_call_usage u ON u.tenant=p.tenant
          AND u.started>=unixepoch(?,'unixepoch','start of month')
          AND u.started<unixepoch(?,'unixepoch','start of month','+1 month')
        WHERE p.tenant=portal_accounts.id AND p.status='Active'
        GROUP BY p.tenant,p.minutes,p.budget
        HAVING count(u.ref)=count(u.duration) AND count(u.ref)=count(u.micros)
           AND coalesce(sum(u.duration),0)<p.minutes*60000
           AND coalesce(sum(u.micros),0)<p.budget*10000
    )
"""


async def handle(w,d,row,now,reply,owner):
    if not enabled(w) or not ready(w):
        return reply({},404)
    if d.get("viewer")!=row.id:
        return reply({},403)
    admin=row.email==owner
    month=time.strftime("%Y-%m",time.gmtime(now))
    auth=(row.id,row.email,d["session"],now)
    guard="SELECT 1 FROM portal_accounts WHERE id=? AND email=? AND session=? AND enabled=1 AND until_ts>?"
    if d["op"]=="subscription_save":
        if not admin:
            return reply({},403)
        if d.get("month")!=month:
            return reply({},409)
        target=d.get("clientId")
        if not isinstance(target,str) or not re.fullmatch("[0-9a-f]{32}",target) or target==row.id:
            return reply({},400)
        def within(key,minimum,maximum):
            return type(d.get(key)) is int and minimum<=d[key]<=maximum
        if not (d.get("plan") in ("Starter","Growth","Pro") and
                d.get("status") in ("Active","Paused","Cancelled") and
                within("fee",0,99999999) and within("minutes",1,100000) and
                within("budget",0,99999999) and within("revision",0,2**31)):
            return reply({},400)
        change=await w.sql(f"""INSERT INTO portal_subscriptions
            (tenant,plan,status,fee,minutes,budget,revision,updated)
            SELECT id,?,?,?,?,?,1,? FROM portal_accounts
            WHERE id=? AND enabled=1 AND email<>? AND EXISTS ({guard})
              AND (?=0 OR EXISTS (SELECT 1 FROM portal_subscriptions WHERE tenant=? AND revision=?))
            ON CONFLICT(tenant) DO UPDATE SET
            plan=excluded.plan,status=excluded.status,fee=excluded.fee,minutes=excluded.minutes,
            budget=excluded.budget,updated=excluded.updated,revision=portal_subscriptions.revision+1
            WHERE portal_subscriptions.revision=?""",
            d["plan"],d["status"],d["fee"],d["minutes"],d["budget"],now,target,owner,*auth,
            d["revision"],target,d["revision"],d["revision"]).run()
        if change.meta.changes!=1:
            return reply({},409)
    elif d["op"]!="subscription_list" or "clientId" in d:
        return reply({},400)
    # Scope before aggregating. No account config, access tokens or call content.
    rows=await w.sql(f"""SELECT c.id,c.email,c.client_label,c.enabled,
        p.plan,p.status,p.fee,p.minutes,p.budget,p.updated,p.revision,
        count(u.ref) AS calls, count(u.duration) AS timed, count(u.micros) AS priced,
        sum(u.duration) AS ms,sum(u.micros) AS micros
        FROM portal_accounts c LEFT JOIN portal_subscriptions p ON p.tenant=c.id
        LEFT JOIN portal_call_usage u ON u.tenant=c.id
          AND u.started>=unixepoch(?,'unixepoch','start of month')
          AND u.started<unixepoch(?,'unixepoch','start of month','+1 month')
        WHERE c.email<>? AND (?=1 OR c.id=?) AND EXISTS ({guard})
        GROUP BY c.id ORDER BY c.enabled DESC,lower(coalesce(c.client_label,c.email)),c.id""",
        now,now,owner,int(admin),row.id,*auth).all()
    clients=[]
    for r in rows.results:
        plan=dict(plan=r.plan,status=r.status,minutes=r.minutes,fee=r.fee,revision=r.revision,
                  updated=r.updated) if r.plan else None
        usage=dict(ms=r.ms or 0,calls=r.calls,incomplete=r.timed!=r.calls)
        client=dict(plan=plan,usage=usage)
        if admin:
            client.update(clientId=r.id,label=r.client_label,email=r.email,enabled=bool(r.enabled))
            usage.update(micros=r.micros or 0,missing=r.calls-r.priced)
            if plan:
                plan["budget"]=r.budget
        clients.append(client)
    reset=await w.sql("SELECT unixepoch(?,'unixepoch','start of month','+1 month') AS next_month",now).first()
    return reply(dict(month=month,reset=reset.next_month,clients=clients))
