from pathlib import Path
from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import patch
import asyncio

from src import portal
from test_callbacks import InboxDB


class Ledger(TestCase):
    def setUp(self):
        self.w = InboxDB()
        self.addCleanup(self.w.conn.close)
        self.w.env = SimpleNamespace(SARA_AGENCY_LEDGER="yes")
        sql = self.w.conn.execute
        sql("ALTER TABLE portal_accounts ADD COLUMN email TEXT")
        sql("UPDATE portal_accounts SET email=? WHERE id='a'", (portal.OWNER,))
        sql("UPDATE portal_accounts SET email='client@example.invalid' WHERE id='b'")
        self.w.conn.executescript(Path(__file__).with_name("agency-ledger.sql").read_text())

    def request(self, save=False, **params):
        data = dict(op="agency_save" if save else "agency_month", ownerId="a",
                    session="first", month="2026-08", clientId="b", revision=0, payload="opaque")
        with patch.object(portal.time,"time",return_value=1234):
            return asyncio.run(portal.handle(self.w,data|params,None,lambda body,status=200:(status,body)))

    def test_private(self):
        for save in [False,True]:
            for opts,code in [({"session":"second","ownerId":"b"},403),({"session":"second"},403),
                              ({"ownerId":"b"},403),({"session":""},401),({"month":"2026-13"},400)]:
                self.assertEqual(self.request(save,**opts)[0],code)
        self.assertEqual(self.request(True,clientId="a")[0],409)
        self.assertEqual(self.request(True,clientId="unknown")[0],409)
        self.assertEqual(self.request(True,revision=3)[0],409)
        self.assertEqual(self.request(True,revision=True)[0],400)
        self.w.env=SimpleNamespace()
        self.assertEqual(self.request(True)[0],404)
        self.assertEqual(self.request()[0],404)
        self.w.conn.execute("UPDATE portal_accounts SET until_ts=1234")
        self.assertEqual(self.request(True)[0],401)

    def test_months_and_edits(self):
        self.assertEqual(len(self.request()[1]["entries"]),1)
        self.assertEqual(self.request(True)[0],200)
        self.assertEqual(self.request(True,payload="duplicate")[0],409)
        self.assertEqual(self.request(month="2026-09")[1]["entries"][0]["payload"],None)
        self.assertEqual(self.request(True,month="2026-09",payload="different")[0],200)
        self.w.conn.execute("UPDATE portal_accounts SET enabled=0 WHERE id='b'")
        edit=self.request(True,revision=1,payload="updated")[1]["entries"][0]
        self.assertEqual((edit["payload"],edit["revision"],edit["enabled"]),("updated",2,False))
        self.assertEqual(self.request(True,revision=1)[0],409)
        self.assertEqual(self.request(month="2026-09")[1]["entries"][0]["payload"],"different")
        self.w.conn.execute("UPDATE portal_accounts SET enabled=0")
        self.assertEqual(self.request()[0],401)
