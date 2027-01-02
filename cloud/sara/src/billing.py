"""UTC invoice snapshots and owner-verified, full-amount offline transfers."""
import re
import time


def enabled(w):
    return getattr(getattr(w,"env",None),"SARA_BILLING","")=="yes"


def ready(w):
    return all(getattr(w.env,k,"")=="yes" for k in
               ("SARA_SUBSCRIPTIONS","SARA_CALL_SYNC","SARA_MANAGED_CLIENTS"))


def reserve(w):
    value=getattr(w.env,"SARA_TEST_RESERVE_CENTS","")
    return int(value) if isinstance(value,str) and re.fullmatch("[1-9][0-9]{0,7}",value) else None


def cycle(now):
    return time.strftime("%Y-%m",time.gmtime(now))


async def renew(w,now,auth=None):
    if not enabled(w) or not ready(w):
        return
    # No customer-initiated price changes. One immutable snapshot per UTC month.
    check=" AND EXISTS ("+OWNER+")" if auth else ""
    await w.sql("""INSERT INTO portal_invoices
        (invoice,tenant,customer,month,plan,minutes,amount,issued,due,state,paid)
        SELECT lower(hex(randomblob(16))),a.id,a.email,?,p.plan,p.minutes,p.fee,?,?,
            CASE WHEN p.fee=0 THEN 'Paid' ELSE 'Due' END,CASE WHEN p.fee=0 THEN ? END
        FROM portal_accounts a JOIN portal_subscriptions p ON p.tenant=a.id
        WHERE a.enabled=1 AND p.status='Active'
        AND NOT EXISTS (SELECT 1 FROM portal_invoices i WHERE i.tenant=a.id AND i.month=?)
        """+check+" ON CONFLICT(tenant,month) DO NOTHING",
        cycle(now),now,now+7*86400,now,cycle(now),*(auth or ())).run()


OWNER="SELECT 1 FROM portal_accounts WHERE id=? AND email=? AND session=? AND enabled=1 AND until_ts>?"

# Same predicate for the owner estimate and the atomic voice reservation. SQL
# params: proposed reserve, current UTC month, month start (seconds), next start.
CHECK="""EXISTS (
    SELECT 1 FROM portal_subscriptions p
    JOIN portal_accounts a ON a.id=p.tenant AND a.enabled=1
    JOIN portal_invoices i ON i.tenant=p.tenant AND i.month=limits.month
    WHERE p.tenant={tenant} AND p.status='Active' AND i.state='Paid'
    AND i.amount=p.fee AND i.minutes=p.minutes AND i.plan=p.plan
    AND NOT EXISTS(SELECT 1 FROM portal_invoices debt WHERE debt.tenant=p.tenant AND debt.state!='Paid')
    AND limits.cost>0
    AND NOT EXISTS(SELECT 1 FROM portal_voice_attempts v WHERE v.tenant=p.tenant
      AND v.created>=limits.lo AND v.created<limits.hi AND v.hold_cents IS NULL)
    AND NOT EXISTS(SELECT 1 FROM portal_call_usage u WHERE u.tenant=p.tenant
      AND u.started>=limits.lo AND u.started<limits.hi AND (u.duration IS NULL OR u.micros IS NULL))
    AND coalesce((SELECT sum(u.duration) FROM portal_call_usage u WHERE u.tenant=p.tenant
      AND u.started>=limits.lo AND u.started<limits.hi),0)
      +60000*(1+(SELECT count(*) FROM portal_voice_attempts v WHERE v.tenant=p.tenant
      AND v.created>=limits.lo AND v.created<limits.hi))<=p.minutes*60000
    AND coalesce((SELECT sum(u.micros) FROM portal_call_usage u WHERE u.tenant=p.tenant
      AND u.started>=limits.lo AND u.started<limits.hi),0)
      +10000*(limits.cost+coalesce((SELECT sum(v.hold_cents) FROM portal_voice_attempts v
      WHERE v.tenant=p.tenant AND v.created>=limits.lo AND v.created<limits.hi),0))<=p.budget*10000
)"""
LIMITS="""(SELECT ? AS cost,? AS month,unixepoch(?,'unixepoch','start of month') AS lo,
           unixepoch(?,'unixepoch','start of month','+1 month') AS hi) AS limits"""


def review_blocker(row, now):
    # Diagnostics only. Never infer authorization from an estimate or a reason.
    if row.status != "Active":
        return "package"
    if not row.state or not row.matched or row.state != "Paid" or row.older:
        return "billing"
    if cycle(now+190) != cycle(now):
        return "rollover"
    if row.allowed:
        return None
    if not row.reserve_cents:
        return "reserve"
    if row.unknown_holds or row.incomplete:
        return "unreconciled"
    if row.duration + (row.attempts+1)*60000 > row.minutes*60000:
        return "minutes"
    if row.spent + ((row.held_cents or 0)+row.reserve_cents)*10000 > row.budget*10000:
        return "cost"
    return "review"


async def review(w,target,now,guard,args):
    # Recheck the selected revision and owner session in the same read.
    row=await w.sql(f"""SELECT p.plan,p.status,i.state,i.due,
        i.plan=p.plan AND i.amount=p.fee AND i.minutes=p.minutes AS matched,
        (SELECT count(*) FROM portal_invoices WHERE tenant=c.id AND month<limits.month AND state!='Paid') AS older,
        p.budget,p.minutes,limits.cost AS reserve_cents,
        count(u.tenant) AS calls,coalesce(sum(u.duration),0) AS duration,
        coalesce(sum(u.micros),0) AS spent,count(u.tenant)-count(u.duration+u.micros) AS incomplete,
        (SELECT count(*) FROM portal_voice_attempts WHERE tenant=c.id AND created>=limits.lo AND created<limits.hi) AS attempts,
        (SELECT sum(hold_cents) FROM portal_voice_attempts WHERE tenant=c.id AND created>=limits.lo AND created<limits.hi) AS held_cents,
        (SELECT count(*) FROM portal_voice_attempts WHERE tenant=c.id AND created>=limits.lo AND created<limits.hi AND hold_cents IS NULL) AS unknown_holds,
        {CHECK.format(tenant="c.id")} AS allowed
        FROM (SELECT id FROM portal_accounts WHERE enabled=1 AND {guard}) c
        CROSS JOIN {LIMITS}
        LEFT JOIN portal_subscriptions p ON p.tenant=c.id
        LEFT JOIN portal_invoices i ON i.tenant=c.id AND i.month=limits.month
        LEFT JOIN portal_call_usage u ON u.tenant=c.id AND u.started>=limits.lo AND u.started<limits.hi
        WHERE c.id=? GROUP BY c.id""",*args,reserve(w),cycle(now),now,now,target).first()
    if not row:
        return None
    return dict(month=cycle(now),plan=row.plan,status=row.status,
        invoice="Overdue" if row.state=="Due" and row.due<=now else row.state,
        matched=bool(row.matched),older=row.older,calls=row.calls,
        budget=bool(row.allowed) and cycle(now+190)==cycle(now),blocker=review_blocker(row,now))


async def claim(w,d,now):
    cents=reserve(w)
    if not ready(w) or not cents or cycle(now+190)!=cycle(now):
        return False
    change=await w.sql("""INSERT OR IGNORE INTO portal_voice_attempts
        (utc_day,approval,tenant,created,hold_cents)
        SELECT ?,?,id,?,limits.cost FROM portal_accounts CROSS JOIN """+LIMITS+"""
        WHERE session=? AND until_ts>? AND enabled=1 AND id=? AND revision=? AND """
        +CHECK.format(tenant="portal_accounts.id"),
        now//86400,d["approval"],now,cents,cycle(now),now,now,
        d["session"],now,d["tenant"],d["revision"]).run()
    return change.meta.changes==1


async def handle(w,d,row,now,reply,owner):
    if not enabled(w) or not ready(w):
        return reply({},404)
    if row.id!=d.get("viewer"):
        return reply({},403)
    op=d["op"]
    admin=row.email==owner
    auth=(row.id,row.email,d["session"],now)
    month=d.get("month",cycle(now))
    if not isinstance(month,str) or not re.fullmatch(r"20[0-9]{2}-(0[1-9]|1[0-2])",month) or month>cycle(now):
        return reply({},400)
    if op=="billing_issue":
        if not admin:
            return reply({},403)
        if month!=cycle(now):
            return reply({},409)
        await renew(w,now,auth)
    elif op in ("billing_submit","billing_reject","billing_confirm"):
        if (op=="billing_submit")==admin:
            return reply({},403)
        key=d.get("invoice")
        digest=d.get("digest")
        if (not isinstance(key,str) or not re.fullmatch("[a-f0-9]{32}",key)
            or type(d.get("revision")) is not int or d["revision"]<1):
            return reply({},400)
        if op!="billing_reject" and (not isinstance(digest,str) or not re.fullmatch("[a-f0-9]{64}",digest)):
            return reply({},400)
        if op=="billing_submit":
            update="state='Review',digest=?"
            where="tenant=? AND state IN ('Due','Retry')"
            args=(digest,row.id)
        elif op=="billing_reject":
            update="state='Retry',digest=NULL"
            where="state='Review'"
            args=()
        else:
            if type(d.get("amount")) is not int or d["amount"]<=0:
                return reply({},400)
            update="state='Paid',paid=?"
            where="state='Review' AND digest=? AND amount=?"
            args=(now,digest,d["amount"])
        changed=await w.sql(f"""UPDATE OR IGNORE portal_invoices SET {update},revision=revision+1
            WHERE {where} AND invoice=? AND revision=? AND EXISTS ({OWNER})""",
            *args,key,d["revision"],*auth).run()
        if changed.meta.changes!=1:
            return reply({},409)
        month=(await w.sql("SELECT month FROM portal_invoices WHERE invoice=?",key).first()).month
    elif op!="billing_list":
        return reply({},400)

    extra=""
    limits=""
    params=()
    cents=reserve(w)
    if admin and month==cycle(now):
        extra=""",p.budget,coalesce((SELECT sum(hold_cents) FROM portal_voice_attempts
            WHERE tenant=b.tenant AND created>=limits.lo AND created<limits.hi),0) AS held,
            coalesce((SELECT sum(micros) FROM portal_call_usage WHERE tenant=b.tenant
            AND started>=limits.lo AND started<limits.hi),0) AS spent,"""+CHECK.format(tenant="b.tenant")+" AS allowed"
        limits=" LEFT JOIN portal_subscriptions p ON p.tenant=b.tenant CROSS JOIN "+LIMITS
        params=(cents,month,now,now)
    rows=await w.sql(f"""SELECT b.invoice,b.customer,b.month,b.plan,b.minutes,b.amount,b.issued,b.due,
        b.state,b.paid,b.revision {extra} FROM portal_invoices b {limits}
        WHERE b.month=? AND (?=1 OR b.tenant=?) AND EXISTS ({OWNER})
        ORDER BY b.state='Paid',b.state!='Review',b.customer""",
        *params,month,int(admin),row.id,*auth).all()
    invoices=[]
    for r in rows.results:
        item={k:getattr(r,k) for k in ("invoice","customer","month","plan","minutes","amount",
                                       "issued","due","state","paid","revision")}
        if r.state=="Due" and now>=r.due:
            item["state"]="Overdue"
        if admin:
            item["guard"]=dict(reserve=cents,held=r.held,
                remaining=max(0,(r.budget or 0)-r.held-(r.spent+9999)//10000),
                blocked=not r.allowed or cycle(now+190)!=cycle(now)) if extra else None
        invoices.append(item)
    renewal=await w.sql("SELECT unixepoch(?,'unixepoch','start of month','+1 month') AS next_month",now).first()
    return reply(dict(month=month,current=cycle(now),renewal=renewal.next_month,invoices=invoices))
