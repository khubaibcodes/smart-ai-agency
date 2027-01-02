"""Offline subscription checks using a disposable SQLite database."""
from types import SimpleNamespace
from pathlib import Path
from unittest import TestCase
from unittest.mock import patch
import asyncio
from src import portal
from test_callbacks import InboxDB

NOW=1767225600
CLIENT="c"*32
OTHER="d"*32


class Subscriptions(TestCase):
    def setUp(self):
        self.w=InboxDB()
        self.addCleanup(self.w.conn.close)
        self.w.env=SimpleNamespace(SARA_MANAGED_CLIENTS="yes",SARA_CALL_SYNC="yes",SARA_SUBSCRIPTIONS="yes")
        self.sql=self.w.conn.execute
        self.sql("DROP TABLE portal_accounts")
        for name in ("portal","managed-clients","call-sync","subscriptions"):
            self.w.conn.executescript(Path(__file__).with_name(name+".sql").read_text())
        self.sql("UPDATE portal_accounts SET id='owner',session='own',until_ts=?",(NOW+1000,))
        for client in [CLIENT,OTHER]:
            self.sql("INSERT INTO portal_accounts(id,email,session,until_ts) VALUES(?,?,?,?)",
                     (client,client[0]+"@example.invalid",client,NOW+1000))

    def req(self,op="subscription_list",session="own",**changes):
        data=dict(op=op,session=session,viewer="owner" if session=="own" else session)
        with patch.object(portal.time,"time",return_value=NOW):
            return asyncio.run(portal.handle(self.w,data|changes,None,lambda body,status=200:(status,body)))

    def save(self,**changes):
        data=dict(clientId=CLIENT,revision=0,status="Active",plan="Growth",month="2026-01",
                  minutes=500,fee=29900,budget=1000)
        return self.req("subscription_save",**(data|changes))[0]

    def voice(self):
        return self.req("reserve_voice",session=CLIENT,tenant=CLIENT,start=NOW,end=NOW+60,
                        approval="mock",revision=0)[0]

    def usage(self,ms,micros,tenant=CLIENT,started=NOW):
        self.sql("""INSERT OR REPLACE INTO portal_call_usage
            (tenant,ref,started,duration,micros,cost_rank,updated) VALUES(?,'r',?,?,?,1,?)""",
            (tenant,started,ms,micros,NOW))

    def test_owner_only_and_stale_write(self):
        self.assertEqual(self.save(session=CLIENT),403)
        self.assertEqual(self.save(session=CLIENT,viewer="owner"),403)
        self.assertEqual(self.save(revision=1),409)
        self.assertEqual(self.save(),200)
        self.assertEqual(self.save(),409)
        self.assertEqual(self.save(revision=1,status="Paused"),200)
        self.assertEqual(self.save(revision=1),409)
        self.assertEqual(self.save(revision=2,month="2025-12"),409)
        self.assertEqual(self.req(session="expired")[0],401)
        self.sql("UPDATE portal_accounts SET enabled=0 WHERE id=?",(CLIENT,))
        self.assertEqual(self.save(revision=2),409)

    def test_fail_closed(self):
        for data in [dict(minutes=0),dict(fee=-1),dict(budget=True),dict(plan="Other"),dict(status="Trial")]:
            self.assertEqual(self.save(**data),400)
        self.assertEqual(self.voice(),429)
        self.assertEqual(self.save(budget=0),200)
        self.assertEqual(self.voice(),429)
        self.w.env.SARA_CALL_SYNC=""
        self.assertEqual(self.voice(),403)
        self.assertEqual(self.req()[0],404)

    def test_session_scope_and_redaction(self):
        self.save()
        self.usage(120000,50000)
        self.usage(60000,70000,OTHER)
        result=self.req(session=CLIENT)[1]
        self.assertEqual(result["reset"],1769904000)
        self.assertEqual(len(result["clients"]),1)
        row=result["clients"][0]
        self.assertEqual(row["usage"],dict(calls=1,incomplete=False,ms=120000))
        self.assertNotIn("budget",row["plan"])
        self.assertNotIn("email",row)
        self.assertEqual(self.req(session=CLIENT,clientId=OTHER)[0],400)
        self.assertEqual(self.req()[1]["clients"][0]["usage"]["micros"],50000)

    def test_reservation_guard_and_reactivation(self):
        self.save()
        for ms,cost in [(None,1),(1,None),(30000000,1),(1,10000000)]:
            self.usage(ms,cost)
            self.assertEqual(self.voice(),429)
        self.usage(100,250000)
        for rev,state in enumerate(["Paused","Cancelled"],1):
            self.assertEqual(self.save(revision=rev,status=state),200)
            self.assertEqual(self.voice(),429)
        self.assertEqual(self.save(revision=3),200)
        self.assertEqual(self.req()[1]["clients"][0]["usage"]["ms"],100)
        self.assertEqual(self.voice(),200)
        self.assertEqual(self.voice(),429)

    def test_utc_reset_and_other_tenant(self):
        self.save()
        self.usage(100,10000000,started=NOW-1)
        self.usage(30000000,10000000,OTHER)
        self.assertEqual(self.req()[1]["clients"][0]["usage"]["calls"],0)
        self.assertEqual(self.voice(),200)
