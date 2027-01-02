import asyncio
from pathlib import Path
from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import patch
from src import portal
from test_callbacks import InboxDB

NOW=1767225600
CLIENT="b"*32

class CallSync(TestCase):
    def setUp(self):
        self.w=InboxDB()
        self.addCleanup(self.w.conn.close)
        self.w.env=SimpleNamespace(SARA_CALL_SYNC="yes",SARA_AGENCY_LEDGER="yes",SARA_MANAGED_CLIENTS="yes")
        self.sql=self.w.conn.execute
        self.sql("DROP TABLE portal_accounts")
        for f in ("portal","managed-clients","agency-ledger","callbacks","call-sync"):
            self.w.conn.executescript(Path(__file__).with_name(f+".sql").read_text())
        self.sql("UPDATE portal_accounts SET id='owner',session='own',until_ts=?", (NOW+100,))
        self.sql("INSERT INTO portal_accounts(id,email,session,until_ts,managed_org) VALUES(?,?,?,?,?)",
                 (CLIENT,"client@example.invalid","second",NOW+100,"bound"))
        self.event=dict(id=CLIENT,revision=0,ref="c"*64,callback="d"*36,started=NOW,
                        rank=1,micros=None,duration=18000,details=None)

    def request(self,op="call_event",**kwargs):
        data=self.event.copy() if op=="call_event" else {}
        with patch.object(portal.time,"time",return_value=NOW):
            return asyncio.run(portal.handle(self.w,dict(data|kwargs,op=op),None,
                lambda body,status=200:(status,body)))

    def test_isolation(self):
        self.assertEqual(self.request(session="own")[0],403)
        self.assertEqual(self.request(revision=1)[0],409)
        self.assertEqual(self.request(micros=-1)[0],400)
        self.assertEqual(self.request("call_history",tenant="owner",session="second")[0],403)
        self.assertEqual(self.request("call_history",tenant=CLIENT)[0],401)
        self.sql("UPDATE portal_accounts SET enabled=0 WHERE id=?",(CLIENT,))
        self.assertEqual(self.request()[0],409)
        self.w.env.SARA_CALL_SYNC=""
        self.assertEqual(self.request()[0],404)

    def test_updates(self):
        for changes in ({},{},{"rank":2,"micros":105000,"details":"x"*32},
                        {"micros":30000},{"rank":2,"micros":105000},{"rank":3,"micros":125000}):
            self.assertEqual(self.request(**changes)[0],200)
        self.request(ref="f"*64,callback="e"*36)
        self.request(ref="1"*64,started=NOW-1,micros=990000)
        def usage(month):
            return self.request("agency_month",ownerId="owner",session="own",month=month)[1]["entries"][0]["usage"]
        self.assertEqual(usage("2026-01"),dict(calls=2,missing=1,cents=13,ms=36000))
        self.assertEqual(usage("2025-12")["cents"],99)
        self.assertEqual(self.request("agency_month",ownerId="owner",session="second",month="2026-01")[0],403)
        self.assertEqual(self.sql("SELECT details FROM portal_call_usage WHERE ref=?",("c"*64,)).fetchone()[0],"x"*32)

    def test_confirmed_only_and_retention(self):
        self.request()
        def history(session="second"):
            return self.request("call_history",session=session,tenant=CLIENT)[1]["calls"][0]
        self.sql("INSERT INTO portal_bookings VALUES(?,?,?,'pending',?)",(CLIENT,NOW+30,"c"*64,NOW))
        self.assertIsNone(history()["slot"])
        self.sql("UPDATE portal_bookings SET state='confirmed'")
        self.sql("INSERT INTO portal_callbacks VALUES(?,?,?,?,NULL)",(CLIENT,"d"*36,"opaque",NOW))
        self.request(rank=2,details="x"*32)
        self.assertEqual(history()["slot"],NOW+30)
        self.assertEqual(history("own")["callback"],"Open")
        self.assertNotIn("micros",history())
        asyncio.run(portal.purge_callbacks(self.w,NOW+31*86400))
        self.assertEqual(tuple(self.sql("SELECT booked,callback_id,details FROM portal_call_usage").fetchone()),(None,None,None))
        asyncio.run(portal.purge_callbacks(self.w,NOW+401*86400))
        self.assertFalse(self.sql("SELECT 1 FROM portal_call_usage").fetchone())

    def test_booking_finishes_after_last_event(self):
        self.request()
        self.request(duration=0)
        self.sql("INSERT INTO portal_bookings VALUES(?,?,?,'confirmed',?)",(CLIENT,NOW+30,"c"*64,NOW))
        asyncio.run(portal.purge_callbacks(self.w,NOW+60))
        self.sql("DELETE FROM portal_bookings")
        row=self.request("call_history",tenant=CLIENT,session="second")[1]["calls"][0]
        self.assertEqual(row["slot"],NOW+30)
        self.assertEqual(row["duration"],18000)
