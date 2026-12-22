"""Stage identity, schema, worker boundary and tenant isolation test (SQLite)."""
from pathlib import Path
import json
import sqlite3
import types
import unittest
from unittest.mock import AsyncMock
from test_flow import Query, entry
from prepare_staging import prepare

ID="a"*32
DB="a14b9ade-afe0-4445-9c1b-abb1678bb673"
OWNER="owner@example.invalid"
SENDER="sender@example.invalid"
STAFF="staff@example.invalid"

class TestStaging(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.config,self.schema=prepare(DB,"sara-staging-tests",OWNER,SENDER,[STAFF],ID)
        self.db=sqlite3.connect(":memory:")
        self.db.row_factory=sqlite3.Row
        self.db.executescript(self.schema)
        self.w=entry.Default()
        self.w.sql=lambda sql,*args:Query(self.db,sql,args)
        self.w.env=types.SimpleNamespace(SARA_BRIDGE_KEY="fake-test-key",**self.config["vars"])

    def tearDown(self):
        self.db.close()

    def test_fresh_schema_and_no_production_resources(self):
        self.assertNotIn("triggers",self.config)
        self.assertNotIn("ai",self.config)
        self.assertEqual(self.config["d1_databases"][0]["database_id"],DB)
        self.assertEqual(self.db.execute("SELECT email FROM portal_accounts").fetchone()[0],OWNER)
        self.assertEqual(self.db.execute("SELECT identity FROM sara_staging_identity").fetchone()[0],ID)
        self.assertFalse(self.db.execute("SELECT name FROM sqlite_master WHERE name='requests'").fetchone())
        for args in (("00000000-0000-0000-0000-000000000000","sara-staging-test",OWNER,SENDER),
                     (DB,"sara-sellbird",OWNER,SENDER),(DB,"sara-staging-test","smrtaisolutions@gmail.com",SENDER)):
            with self.assertRaises(ValueError): prepare(*args)

    async def request(self, action="stage_check", stage=ID, auth="fake-test-key", method="POST", payload=None):
        headers={"Authorization":"Bearer "+auth}
        if stage is not None: headers["X-Sara-Staging-ID"]=stage
        req=types.SimpleNamespace(method=method,headers=headers,text=AsyncMock(return_value=json.dumps(payload if payload is not None else {"action":action})))
        return await self.w.fetch(req)

    async def test_proof_and_staging_boundary(self):
        self.assertEqual(await self.request(),200)
        self.assertEqual(await self.request(stage=None),403)
        self.assertEqual(await self.request(stage="b"*32),403)
        self.assertEqual(await self.request(auth="wrong"),401)
        self.assertEqual(await self.request(method="GET"),401)
        for action in ("talk","request","inquiry","reserve","check","confirm"):
            self.assertEqual(await self.request(action),403)
        self.db.execute("UPDATE sara_staging_identity SET identity=?",("b"*32,))
        self.assertEqual(await self.request(),503)

    async def test_wrong_or_incomplete_database(self):
        self.db.execute("DROP TABLE portal_booking_notifications")
        self.assertEqual(await self.request(),503)
        self.db.execute("DROP TABLE sara_staging_identity")
        self.assertEqual(await self.request(),503)

    async def test_production_worker_rejects_staging_header(self):
        self.w.env=types.SimpleNamespace(SARA_BRIDGE_KEY="fake-test-key")
        self.assertEqual(await self.request(),403)

    async def test_background_jobs_disabled(self):
        self.w.sql=lambda *args: self.fail("staging cron attempted a database operation")
        await self.w.scheduled(None)

    async def test_only_approved_test_mailboxes_and_tenants(self):
        import portal
        mail=AsyncMock(return_value=types.SimpleNamespace(send_email=AsyncMock(return_value=types.SimpleNamespace(ok=True))))
        async def op(name,**kw):
            return await portal.handle(self.w,dict(op=name,**kw),mail,lambda body,status=200:body if status==200 else status)
        request=dict(bucket="simulation",code="12345678",digest="test-digest")
        self.assertEqual(await op("request",email="customer@example.invalid",**request),401)
        mail.assert_not_called()
        self.assertEqual(await op("request",email=OWNER,**request),{})
        self.assertEqual(await op("verify",email=OWNER,digest="test-digest",session="owner"),{})
        self.assertEqual(await op("access",session="owner",email="customer@example.invalid",enabled=True),401)
        self.assertEqual(await op("access",session="owner",email=STAFF,enabled=True),{})
        self.assertEqual(await op("request",email=STAFF,**request),{})
        self.assertEqual(await op("verify",email=STAFF,digest="test-digest",session="staff"),{})
        self.assertEqual(await op("save",session="owner",config="test-owner-config",revision=0),{})
        self.assertIsNone((await op("read",session="staff"))["config"])
        self.assertNotIn("clients",await op("read",session="staff"))
        # A row accidentally inserted by an administrator is still denied.
        self.db.execute("INSERT INTO portal_accounts(id,email,session,until_ts) VALUES(?,?,?,?)",
                        ("b"*32,"customer@example.invalid","wrong",9999999999))
        self.assertEqual(await op("read",session="wrong"),401)
        self.assertEqual(await op("tool",id="b"*32),401)

if __name__=="__main__":
    unittest.main()
