"""Local stdin fixture for scripts/harbour-journey.test.mjs. No sockets or persistent files."""
import asyncio
import json
import sys
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch
from src import portal
from test_callbacks import InboxDB


async def main():
    db=InboxDB()
    db.conn.execute("DROP TABLE portal_accounts")
    for name in ("portal","managed-clients","callbacks","callback-alerts","callback-jobs",
                 "agency-ledger","call-sync","subscriptions","billing","portal_booking_reliability"):
        db.conn.executescript(Path(__file__).with_name(name+".sql").read_text())
    db.env=SimpleNamespace(**{"SARA_"+name:"yes" for name in
        ("MANAGED_CLIENTS","AGENT_BUILDER","CALLBACKS","CALLBACK_ANALYTICS","AGENCY_LEDGER",
         "CALL_SYNC","SUBSCRIPTIONS","BILLING")},SARA_TEST_RESERVE_CENTS="35")

    async def allow(*args):
        return True

    async def sender(env):
        async def send_email(*args):
            return SimpleNamespace(ok=True)
        return SimpleNamespace(send_email=send_email)

    db.allow=allow
    now=1768000000
    with patch.object(portal.time,"time",return_value=now):
        for line in sys.stdin:
            data=json.loads(line)
            if data["op"]=="fixture_owner":
                db.conn.execute("UPDATE portal_accounts SET session=?,until_ts=? WHERE email=?",
                                (data["session"],now+9000,portal.OWNER))
                result=(200,{})
            elif data["op"]=="fixture_renew":
                await portal.billing.renew(db,now)
                result=(200,{})
            else:
                result=await portal.handle(db,data,sender,lambda body,status=200:(status,body))
                if data["op"]=="client_create" and result[0]==200:
                    db.env.SARA_INBOUND_CALLBACK_TENANT=result[1]["id"]
            print(json.dumps(result),flush=True)
    db.conn.close()


if __name__=="__main__":
    asyncio.run(main())
