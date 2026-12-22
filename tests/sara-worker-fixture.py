"""Offline JSON bridge into the real portal worker and a temporary SQLite database."""
import asyncio, json, sqlite3, sys, time, types
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "cloud/sara"))
from test_flow import Query, entry
import portal

path = sys.argv[1]
data = json.load(sys.stdin)
db = sqlite3.connect(path)
db.row_factory = sqlite3.Row
worker = entry.Default()
worker.sql = lambda sql, *args: Query(db, sql, args)
worker.env = types.SimpleNamespace()

async def main():
    if data["action"] == "seed":
        for f in ("schema.sql","portal.sql","portal_booking_reliability.sql","portal_booking_changes.sql"):
            db.executescript((root / "cloud/sara" / f).read_text())
        for row in data["accounts"]:
            db.execute("""INSERT INTO portal_accounts(id,email,config,session,until_ts)
                VALUES(?,?,?,?,?)""", (row["id"],row["email"],row["config"],row["session"],int(time.time())+3600))
        return {"status":200,"body":{}}
    if data["action"] == "snapshot":
        rows=db.execute("SELECT tenant,slot,ref,state FROM portal_bookings ORDER BY slot").fetchall()
        return {"status":200,"body":{"bookings":[dict(r) for r in rows]}}
    async def no_mail(_env):
        raise RuntimeError("Email is disabled in simulation")
    return await portal.handle(worker,data,no_mail,lambda body,status=200:dict(body=body,status=status))

try:
    result = asyncio.run(main())
    db.commit()
    print(json.dumps(result))
finally:
    db.close()
