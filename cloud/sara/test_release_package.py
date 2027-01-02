"""Rehearse the exact packaged SQL and Python without Wrangler, network or real data."""
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from package_fixture import build_fixture


class ReleasePackage(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        cls.worker = build_fixture(Path(tmp.name))
        base = Path(__file__).resolve().parent
        cls.order = (cls.worker/"fresh-schema-order.txt").read_text().splitlines()
        cls.source_sql = [p.name for p in base.glob("*.sql")]

    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.execute("PRAGMA foreign_keys=ON")

    def apply(self, names):
        for name in names:
            self.db.executescript((self.worker/name).read_text(encoding="utf8"))
        self.assertEqual(self.db.execute("PRAGMA integrity_check").fetchone(), ("ok",))
        self.assertEqual(self.db.execute("PRAGMA foreign_key_check").fetchall(), [])

    def test_clean_worker_import(self):
        self.assertTrue((self.worker/"pyproject.toml").is_file())
        subprocess.run([sys.executable, "-I", "-B", "-c", """
import sys, types
sys.path.insert(0, "src")
sys.modules["workers"] = types.SimpleNamespace(WorkerEntrypoint=object, Response=None, fetch=None)
import entry
assert callable(entry.portal.billing.review)
"""], cwd=self.worker, check=True)

    def test_fresh_install_includes_meetings_and_callback_lifecycle(self):
        self.assertCountEqual(self.order, self.source_sql)
        self.apply(self.order)
        self.db.execute("SELECT slot FROM meetings")
        self.db.execute("SELECT id FROM inquiries")
        self.db.execute("""INSERT INTO portal_callbacks(tenant,request_id,payload,created,alert_due)
                           VALUES('test','r','fixture',1,60)""")
        self.assertEqual(self.db.execute("SELECT stage,due FROM portal_callback_mail ORDER BY due").fetchall(),
                         [("new", 1), ("reminder", 60)])
        self.db.execute("UPDATE portal_callbacks SET done=10 WHERE tenant='test'")
        self.assertEqual(self.db.execute("SELECT count(*) FROM portal_callback_mail").fetchone(), (0,))

    def test_upgrade_from_main_preserves_records_without_replaying_alerts(self):
        previous = ("schema.sql", "inquiries.sql", "meetings.sql", "portal.sql", "voice-attempts.sql")
        self.apply(previous)
        self.db.execute("INSERT INTO portal_voice_attempts VALUES(1,'test','client',1)")
        self.db.execute("INSERT INTO portal_accounts(id,email) VALUES('client','test@example.invalid')")
        self.db.execute("INSERT INTO meetings VALUES(1,'r','test@example.invalid','test','demo',1,NULL,NULL)")
        self.db.executemany("INSERT INTO portal_bookings VALUES('client',?,?,?,1)",
                            [(100,"old1","pending"),(3800,"old2","confirmed")])
        self.apply(n for n in self.order if n not in previous)
        self.assertEqual(self.db.execute(
            "SELECT ref,state,end_slot,attempt,calendar_key FROM portal_bookings ORDER BY slot"
        ).fetchall(), [("old1","pending",None,None,None),("old2","confirmed",None,None,None)])
        self.assertEqual(self.db.execute("SELECT hold_cents FROM portal_voice_attempts").fetchall(), [(None,)])
        self.assertEqual(self.db.execute("SELECT client_label FROM portal_accounts WHERE id='client'").fetchall(), [(None,)])
        self.assertEqual(self.db.execute("SELECT ref FROM meetings").fetchall(), [("r",)])
        for table in ("portal_invoices", "portal_callback_mail", "portal_subscriptions"):
            self.assertEqual(self.db.execute(f"SELECT count(*) FROM {table}").fetchone(), (0,))
