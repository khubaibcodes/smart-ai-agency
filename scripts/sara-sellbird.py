"""Run from the Sellbird directory with its own Python. Only the scheduled --live mode sends."""
import asyncio, json, os, re, sqlite3, subprocess, sys, time
from datetime import datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(Path.cwd()))
FROM = "smrtaisolutions@gmail.com"
SITE = "https://www.smartaiaoltions.com"
DAY = 86400

def transport(**values):
    result = subprocess.run([os.environ.get("SARA_NODE","node"), str(ROOT / "sara-queue.mjs")],
        input=json.dumps(values).encode(), capture_output=True, timeout=180, check=True)
    return json.loads(result.stdout)

def message(r):
    link = SITE + "/sara-email#" + r["token"]
    if not r["proof"]:
        choice = ("You also selected email tips and offers from Smart AI Solutions."
                  if r["marketing"] else "We’ll send one demo and no marketing emails.")
        return ("Confirm your Sara demo from Smart AI Solutions",
                "Hi,\n\n"
                "Thanks for requesting a Sara receptionist demo on the Smart AI Solutions website. "
                "Once you confirm, I’ll email you a sample call script for your business and a link to hear Sara.\n\n"
                f"Open this link and select “Confirm my demo” within 48 hours.\n{link}\n\n"
                f"{choice} You can unsubscribe on the same page.\n\n"
                "If you didn’t request this demo, ignore this email.\n\n"
                "Khubaib Haider\nSmart AI Solutions")
    business = r["business"]
    return (f"Sara’s call script for {business}",
        f"Hi {business} team,\n\nHere’s how Sara could answer your next call.\n\n"
        f"“{r['sample']}”\n\n"
        "If a caller can’t book right away, Sara could ask for a preferred callback time and leave your team a short note.\n\n"
        f"Try the voice demo and enter your website to tailor it to your services and hours.\n{SITE}/#create-receptionist\n\n"
        f"Khubaib Haider\nSmart AI Solutions\n{FROM}\n\nUnsubscribe or manage your email preferences\n{link}")

def reserve(db, r, remaining):
    stage = "demo" if r["proof"] else "confirmation"
    with db:
        db.execute("BEGIN IMMEDIATE")
        if db.execute("SELECT count(*) FROM deliveries WHERE created>?", (time.time()-DAY,)).fetchone()[0] >= remaining:
            return False
        if stage=="demo" and not db.execute("SELECT 1 FROM deliveries WHERE id=? AND stage='confirmation' AND status='sent'",(r["id"],)).fetchone():
            return False
        return db.execute("INSERT OR IGNORE INTO deliveries VALUES(?,?,?,'review','')",
                          (r["id"], stage, time.time())).rowcount == 1

def init(db):
    db.execute("CREATE TABLE IF NOT EXISTS deliveries(id TEXT,stage TEXT,created REAL,status TEXT,provider_id TEXT,PRIMARY KEY(id,stage))")

async def main(live):
    from sellbird.config import load_config,load_env
    from sellbird.mailboxes import MailboxStore,build_provider
    from sellbird.secrets import SecretStore
    from sellbird.state import StateManager
    config=load_config()
    path=Path(StateManager().db_path).resolve()
    if not path.is_file(): raise RuntimeError("Sellbird database missing")
    store=MailboxStore(db_path=path)
    db=sqlite3.connect(path.with_name("sara-delivery.sqlite3"))
    init(db)
    db.execute("CREATE TABLE IF NOT EXISTS cursor(value TEXT, updated REAL)")
    old=db.execute("SELECT value FROM cursor WHERE updated>?",(time.time()-7200,)).fetchone()
    mailed,done=[],[]
    for ident,stage,status in db.execute("SELECT id,stage,status FROM deliveries WHERE created>?",(time.time()-8*DAY,)):
        (mailed if stage=="confirmation" and status=="sent" else done).append(ident)
    batch=transport(previous=old[0] if live and old else None,mailed=mailed,completed=done)
    if live and old and old[0]==batch["activity"]: return
    row=await store.get_mailbox_by_address(FROM)
    # Keep cold campaign routing paused. Only fulfil explicit web requests.
    if not row or row["state"]!="active" or row["provider"]!="google" or row["paused_reason"] not in ("","Awaiting campaign review"):
        raise RuntimeError("Mailbox unavailable")
    provider=build_provider(row,config=config,env=load_env(),secrets=SecretStore())
    if not live or batch["items"]:
        ok,who=await provider.test_connection()
        if not ok or who.lower()!="connected as "+FROM: raise RuntimeError("Gmail needs authorisation")
    if not live:
        print("Private queue and Sellbird Gmail verified. No delivery attempted.")
        return
    if not config.channels.email.enabled: raise RuntimeError("Email disabled")
    sales=sqlite3.connect(path.as_uri()+"?mode=ro",uri=True)
    deferred=False
    for r in sorted(batch["items"],key=lambda v:(not v["proof"],v["requested"])):
        email=r["email"].lower()
        if email.endswith(".invalid"): continue
        if not re.fullmatch(r"[^@\s,;<>]+@[^@\s,;<>]+",email) or "\n" in r["business"]:continue
        if sales.execute("SELECT 1 FROM suppressions WHERE lower(value) IN (?,?,?)",
                         (email,email.split("@")[1],"@"+email.split("@")[1])).fetchone():continue
        if transport(check=email)["stopped"]: continue
        since=(datetime.now(timezone.utc)-timedelta(days=1)).replace(tzinfo=None).isoformat()
        other=sales.execute("SELECT count(*) FROM outbox WHERE status='sent' AND sent_at>=?",(since,)).fetchone()[0]
        subject,body=message(r)
        if not reserve(db,r,min(20,config.channels.email.max_daily_sends)-other):
            deferred=True
            break
        result=await provider.send_email(to_email=email,subject=subject,body=body)
        if not result.ok: raise RuntimeError("Delivery uncertain, manual review required")
        with db:
            db.execute("UPDATE deliveries SET status='sent',provider_id=? WHERE id=? AND stage=?",
                (result.message_id,r["id"],"demo" if r["proof"] else "confirmation"))
    with db:
        db.execute("DELETE FROM cursor")
        if not deferred:db.execute("INSERT INTO cursor VALUES(?,?)",(batch["activity"],time.time()))

if __name__=="__main__":
    if sys.argv[1:] not in (["--check"],["--live"]):raise SystemExit("Choose --check or --live")
    asyncio.run(main(sys.argv[1]=="--live"))
