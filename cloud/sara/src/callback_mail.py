"""Private owner alerts. The queue never receives the caller's encrypted note."""
import hashlib
import time

REVIEW_AFTER = 2 * 3600
RETRIES = (600, 1200, 2400)
INBOX = "https://www.smartaiaoltions.com/portal"


def selected(w):
    if getattr(w.env, "SARA_CALLBACKS", "") == "yes":
        return getattr(w.env, "SARA_CALLBACK_MAIL_TENANT", "") or ""
    return ""


def insert_parts(w, tenant, now):
    # Compatibility with installations that have only the manual inbox schema.
    if tenant and selected(w) == tenant:
        return ",alert_due", ",?", (now + REVIEW_AFTER,)
    return "", "", ()


def start(w, sender, tenant, ident):
    if not tenant or tenant != selected(w):
        return
    task = deliver(w, sender, tenant, ident, "new")
    try:
        w.ctx.waitUntil(task)
    except Exception:
        task.close()
        print("Owner alert deferred to scheduler")


async def deliver(w, sender, tenant, ident, stage):
    if not tenant or selected(w) != tenant:
        return
    now = int(time.time())
    try:
        # Single atomic claim shared by waitUntil and the scheduled worker.
        job = await w.sql("""UPDATE portal_callback_mail SET state='sending',
            attempts=attempts+1,due=? WHERE tenant=? AND request_id=? AND stage=?
            AND state='queued' AND due<=? AND EXISTS (
              SELECT 1 FROM portal_callbacks c JOIN portal_accounts a ON a.id=c.tenant
              WHERE c.tenant=? AND c.request_id=? AND a.enabled=1 AND c.done IS NULL
              AND c.created>? AND (c.alert_due>? OR ?='reminder'))
            RETURNING attempts""", now+600,tenant,ident,stage,now,tenant,ident,
            now-30*86400,now,stage).first()
        if not job:
            return
        outcome = "failed"
        due = now
        submitted = False
        try:
            provider = await sender(w.env)
            # Recheck after OAuth. Recipient can only come from this enabled workspace.
            owner = await w.sql("""SELECT a.email FROM portal_accounts a
                JOIN portal_callbacks c ON a.id=c.tenant
                JOIN portal_callback_mail m ON m.tenant=c.tenant AND m.request_id=c.request_id
                WHERE a.id=? AND a.enabled=1 AND c.request_id=? AND c.done IS NULL
                AND m.stage=? AND m.state='sending' AND m.attempts=?""",
                tenant,ident,stage,job.attempts).first()
            if owner and selected(w) == tenant:
                reminder = stage == "reminder"
                title = "Callback overdue for review" if reminder else "New callback request"
                summary = ("This request has been open for two hours or more. Please review it now."
                           if reminder else "A callback request is waiting in your inbox.")
                ref = ident[:8].upper()
                body = (f"{summary}\n\nSign in to Sara Studio and find request {ref}. "
                        "Check the preferred time before calling and mark it complete afterwards."
                        f"\n\nView callbacks\n{INBOX}\n")
                digest = hashlib.sha256(f"{tenant}/{ident}/{stage}".encode()).hexdigest()
                submitted = True
                result = await provider.send_email(owner.email, f"{title} · {ref}", body,
                    headers=[("Message-ID", f"<callback-{digest}@smartaiaoltions.com>")])
                if result.ok:
                    outcome = "sent" if result.message_id else "review"
        except Exception as error:
            # An interrupted POST might already have succeeded. Never blindly resend.
            if submitted and not getattr(error, "rejected", False):
                outcome = "review"
        if outcome == "failed" and job.attempts <= len(RETRIES):
            outcome = "queued"
            due = now + RETRIES[job.attempts-1]
        await w.sql("""UPDATE portal_callback_mail SET state=?,due=?
            WHERE tenant=? AND request_id=? AND stage=? AND state='sending' AND attempts=?""",
            outcome,due,tenant,ident,stage,job.attempts).run()
    except Exception:
        print("Callback mail needs reconciliation")


async def drain(w, sender, now):
    tenant = selected(w)
    if not tenant:
        return
    await w.sql("""UPDATE portal_callback_mail SET state='review'
        WHERE tenant=? AND state='sending' AND due<=?""",tenant,now).run()
    jobs = await w.sql("""SELECT m.request_id,m.stage FROM portal_callback_mail m
        JOIN portal_callbacks c ON c.tenant=m.tenant AND c.request_id=m.request_id
        JOIN portal_accounts a ON a.id=c.tenant
        WHERE m.tenant=? AND a.enabled=1 AND m.state='queued' AND m.due<=?
        AND c.done IS NULL AND c.created>? AND (c.alert_due>? OR m.stage='reminder')
        ORDER BY m.due LIMIT 5""",tenant,now,now-30*86400,now).all()
    for job in jobs.results:
        await deliver(w,sender,tenant,job.request_id,job.stage)


async def statuses(w, tenant):
    if tenant != selected(w):
        return {}
    rows = await w.sql("""SELECT request_id,stage,state,attempts FROM portal_callback_mail
        WHERE tenant=?""",tenant).all()
    out = {}
    for row in rows.results:
        state = "retry" if row.state == "queued" and row.attempts else row.state
        out.setdefault(row.request_id, {})[row.stage] = state
    return out
