from pathlib import Path
from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import patch
import asyncio

from src import portal
from test_callbacks import InboxDB


class ManagedClients(TestCase):
    def setUp(self):
        self.w = InboxDB()
        self.addCleanup(self.w.conn.close)
        self.w.env = SimpleNamespace(SARA_MANAGED_CLIENTS="yes")
        self.sql = self.w.conn.execute
        self.sql("DROP TABLE portal_accounts")
        for file in ("portal.sql","managed-clients.sql"):
            self.w.conn.executescript(Path(__file__).with_name(file).read_text())
        self.sql("UPDATE portal_accounts SET id='owner',session='first',until_ts=99999")
        self.sql("""INSERT INTO portal_accounts(id,email,enabled,session,until_ts)
                    VALUES ('client','client@example.invalid',1,'second',99999)""")

    def call(self, op, **options):
        data=dict(op="client_"+op,ownerId="owner",session="first",clientId="client",
                  revision=0,label="Sample",email="other@example.invalid",config="sealed",binding="a"*64)
        with patch.object(portal.time,"time",return_value=100):
            return asyncio.run(portal.handle(self.w,data|options,None,lambda body,status=200:(status,body)))

    def test_owner_only(self):
        for op in ("list","get","name","access","create","connect","builder"):
            self.assertEqual(self.call(op,session="second",ownerId="client")[0],403)
            self.assertEqual(self.call(op,session="second")[0],403)
            self.assertEqual(self.call(op,session="")[0],401)
        self.assertEqual(self.call("connect",clientId="owner")[0],403)
        self.assertEqual(self.call("create",email=portal.OWNER)[0],400)
        self.w.env=SimpleNamespace()
        self.assertEqual(self.call("list")[0],404)
        self.sql("UPDATE portal_accounts SET until_ts=100")
        self.assertEqual(self.call("connect")[0],401)

    def test_access_conflicts_and_suspension(self):
        self.assertEqual(self.call("name")[0],200)
        self.assertEqual(self.call("access",enabled=False)[0],409)
        self.assertEqual(self.call("access",enabled=False,revision=1)[0],200)
        self.assertIsNone(self.sql("SELECT session FROM portal_accounts WHERE id='client'").fetchone()[0])
        self.assertEqual(self.call("get",revision=2)[0],409)
        self.assertEqual(self.call("connect",revision=2)[0],409)
        self.assertEqual(self.call("create",email="client@example.invalid")[0],409)
        self.assertEqual(self.call("access",enabled=True,revision=2)[0],200)
        self.assertEqual(self.call("get",revision=3)[0],200)

    def test_builder_rechecks_binding_revision_owner_and_enabled_status(self):
        self.assertEqual(self.call("connect")[0],200)
        self.assertEqual(self.call("builder",revision=1)[0],404)
        self.w.env.SARA_AGENT_BUILDER="yes"
        self.assertEqual(self.call("builder",revision=1,binding="b"*64)[0],409)
        self.assertEqual(self.call("builder",revision=1,session="second")[0],403)
        self.assertEqual(self.call("builder",revision=1,config="draft")[0],200)
        self.assertEqual(self.call("builder",revision=1,config="stale")[0],409)
        self.assertEqual(self.call("get",revision=2)[1]["config"],"draft")
        self.assertEqual(self.call("access",revision=2,enabled=False)[0],200)
        self.assertEqual(self.call("builder",revision=3)[0],409)

    def test_one_binding_per_managed_client(self):
        other=self.call("create")[1]["id"]
        self.assertEqual(self.call("connect")[0],200)
        self.assertEqual(self.call("connect",clientId=other)[0],409)
        self.assertEqual(self.call("connect",revision=1,binding="b"*64)[0],409)
        self.assertEqual(self.call("connect",config="stale")[0],409)
        self.assertEqual(self.call("get",revision=1)[1]["config"],"sealed")
        self.assertEqual(self.call("connect",revision=1,config="rotated")[0],200)
        self.assertEqual(self.call("get",revision=2)[1]["config"],"rotated")
        self.assertIsNone(self.call("get",clientId=other)[1]["config"])
        roster=self.call("list")[1]["clients"]
        self.assertEqual(len(roster),2)
        self.assertNotIn("config",roster[0])
        self.assertNotIn("binding",roster[0])
