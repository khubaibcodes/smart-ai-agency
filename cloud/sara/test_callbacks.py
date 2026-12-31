"""Run offline with python -B cloud/sara/test_callbacks.py."""
import asyncio
from pathlib import Path
from types import SimpleNamespace
from unittest import TestCase, main
from unittest.mock import patch

from src import portal
from test_voice_attempts import MockD1


class InboxDB(MockD1):
    def sql(self, query, *args):
        async def all_rows():
            result = self.conn.execute(query, args)
            return SimpleNamespace(results=[SimpleNamespace(**r) for r in result])
        stmt = super().sql(query, *args)
        stmt.all = all_rows
        return stmt


class Callbacks(TestCase):
    def setUp(self):
        self.db = InboxDB()
        self.db.env = SimpleNamespace(SARA_CALLBACKS="yes")
        self.addCleanup(self.db.conn.close)
        self.db.conn.executescript(Path(__file__).with_name("callbacks.sql").read_text())
        self.db.conn.execute("UPDATE portal_accounts SET until_ts=9000000")

    def request(self, op="callbacks", now=100, **kwargs):
        data = dict(op=op, session="first", tenant="a", requestId="one", payload="sealed")
        data.update(kwargs)
        with patch.object(portal.time, "time", return_value=now):
            return asyncio.run(portal.handle(self.db, data, None,
                lambda body, status=200: (status, body)))

    def enable_jobs(self):
        self.db.env.SARA_CALLBACK_ANALYTICS="yes"
        self.db.conn.executescript(Path(__file__).with_name("callback-jobs.sql").read_text())

    def test_outcomes_require_current_revision_completed_auth_and_explicit_enablement(self):
        job=dict(version=0,outcome="won",currency="NZD",cents=24575)
        self.request("callback_add")
        self.assertEqual(self.request("callback_job",**job)[0],404)
        self.enable_jobs()
        self.assertEqual(self.request("callback_job",**job)[0],409)
        self.request("callback_done",now=160)
        self.assertEqual(self.request("callback_job",now=161,tenant="b",**job)[0],403)
        self.assertEqual(self.request("callback_job",now=161,session="second",tenant="b",**job)[0],409)
        self.assertEqual(self.request("callback_job",now=9000000,**job)[0],401)
        self.assertEqual(self.request("callback_job",now=2592100,**job)[0],409)
        for bad in [dict(cents=-1),dict(cents=True),dict(cents=1.25),dict(cents=1000000000),
                    dict(currency="xyz"),dict(outcome="pending"),dict(version=False)]:
            self.assertEqual(self.request("callback_job",now=161,**(job|bad))[0],400)
        status,data=self.request("callback_job",now=161,**job)
        self.assertEqual(status,200)
        self.assertEqual(data["report"],[dict(age=0,total=1,completed=1,elapsed=60,
                         won=1,lost=0,currency="NZD",cents=24575)])
        self.assertEqual(data["items"][0]["job"],job|dict(version=1))
        self.assertEqual(self.request("callback_job",now=162,**job)[0],409)
        self.assertEqual(self.request(now=162,session="second",tenant="b")[1]["report"],[])
        data=self.request("callback_job",now=170,version=1,outcome="lost")[1]
        self.assertEqual(data["report"][0]["cents"],0)
        self.assertEqual(data["report"][0]["lost"],1)
        self.assertEqual(data["report"][0]["won"],0)
        self.assertEqual(self.request(now=2592100)[1]["report"],[])

    def test_full_cohort_paging_and_currencies(self):
        self.enable_jobs()
        for n in range(23):
            key=str(n)
            self.request("callback_add",now=100+n,requestId=key)
            if n!=22:
                self.request("callback_done",now=120+n,requestId=key)
                self.request("callback_job",now=130+n,version=0,requestId=key,outcome="won",
                             currency="AUD" if n%2 else "NZD",cents=99)
        data=self.request(now=7*86400+110)[1]
        self.assertEqual(len(data["items"]),21)
        self.assertEqual(sum(g["total"] for g in data["report"]),23)
        self.assertEqual(sum(g["total"] for g in data["report"] if g["age"]<7),12)
        self.assertEqual(sum(g["elapsed"] for g in data["report"]),22*20)
        for code in ["AUD","NZD"]:
            self.assertEqual(sum(g["cents"] for g in data["report"] if g["currency"]==code),1089)
        older=self.request(now=7*86400+110,page=1)[1]
        self.assertEqual([r["requestId"] for r in older["items"]],["22","1","0"])
        self.assertEqual(older["report"],data["report"])

    def test_isolation_and_replay(self):
        self.assertEqual(self.request("callback_add")[0], 200)
        self.assertEqual(self.request("callback_add")[0], 409)
        other = dict(session="second", tenant="b")
        self.assertEqual(self.request(**other)[1]["items"], [])
        self.assertEqual(self.request("callback_done", **other)[0], 409)
        self.assertEqual(self.request("callback_add", payload="other", **other)[0], 200)
        self.assertEqual(self.request("callback_done", now=150)[1]["items"][0]["done"], 150)
        self.assertEqual(self.request("callback_done")[0], 409)
        self.assertIsNone(self.request(**other)[1]["items"][0]["done"])

    def test_gate_and_auth(self):
        for op in ("callback_add", "callbacks", "callback_done"):
            self.assertEqual(self.request(op, tenant="b")[0], 403)
            self.assertEqual(self.request(op, session="")[0], 401)
            self.assertEqual(self.request(op, now=9000000)[0], 401)
        self.db.env = SimpleNamespace()
        self.assertEqual(self.request("callback_add")[0], 404)
        self.db.conn.execute("UPDATE portal_accounts SET enabled=0")
        self.assertEqual(self.request()[0], 401)

    def test_cleanup_when_disabled_and_before_migration(self):
        self.assertEqual(self.request("callback_add")[0], 200)
        self.assertEqual(self.request("callback_add", session="second", tenant="b", now=101)[0], 200)
        self.db.env = SimpleNamespace()
        asyncio.run(portal.purge_callbacks(self.db, 100+30*86400))
        rows = self.db.conn.execute("SELECT created FROM portal_callbacks")
        self.assertEqual([row[0] for row in rows], [101])
        self.db.conn.execute("DROP TABLE portal_callbacks")
        asyncio.run(portal.purge_callbacks(self.db, 101+30*86400))

    def test_inbound_requires_selected_active_revision_and_no_browser_session(self):
        def inbound(**changes):
            data = dict(op="callback_inbound", id="a", revision=7, requestId="call1", payload="sealed")
            data.update(changes)
            return asyncio.run(portal.handle(self.db, data, None,
                lambda body, status=200: (status, body)))
        self.assertEqual(inbound()[0], 404)
        self.db.env.SARA_INBOUND_CALLBACK_TENANT = "a"
        self.assertEqual(inbound(id="b")[0], 403)
        self.assertEqual(inbound(session="first")[0], 403)
        self.assertEqual(inbound(revision=6)[0], 409)
        self.assertEqual(inbound()[0], 200)
        self.assertEqual(inbound(payload="different")[1]["payload"], "sealed")
        self.assertEqual(self.db.conn.execute("SELECT count(*) FROM portal_callbacks").fetchone()[0], 1)
        self.db.conn.execute("UPDATE portal_accounts SET enabled=0")
        self.assertEqual(inbound()[0], 409)
        self.db.env.SARA_CALLBACKS = "no"
        self.assertEqual(inbound()[0], 404)

    def test_capacity_order_and_expiry(self):
        for i in range(50):
            self.assertEqual(self.request("callback_add", now=100+i, requestId=str(i))[0], 200)
        self.assertEqual(self.request("callback_add")[0], 409)
        self.db.env.SARA_INBOUND_CALLBACK_TENANT = "a"
        data = dict(op="callback_inbound", id="a", revision=7, requestId="new", payload="opaque")
        with patch.object(portal.time, "time", return_value=170):
            self.assertEqual(asyncio.run(portal.handle(self.db, data, None,
                lambda body, status=200: status)), 409)
        self.request("callback_done", requestId="0", now=180)
        rows = self.request("callback_add", now=200)[1]["items"]
        self.assertEqual([rows[0]["requestId"], rows[-1]["requestId"]], ["1","0"])
        self.assertEqual(self.request(now=200+30*86400)[1]["items"], [])


if __name__ == "__main__":
    main()
