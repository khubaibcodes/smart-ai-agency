"""Offline tests of the Worker SQL using SQLite in place of Cloudflare D1."""
import asyncio
from pathlib import Path
import sqlite3
from types import SimpleNamespace
import unittest
from unittest.mock import patch

from src import portal


class MockD1:
    def __init__(self):
        self.conn = sqlite3.connect(":memory:")
        self.conn.row_factory = sqlite3.Row
        self.conn.execute("""CREATE TABLE portal_accounts
            (id TEXT, session TEXT, until_ts INTEGER, enabled INTEGER, revision INTEGER)""")
        self.conn.executescript(Path(__file__).with_name("voice-attempts.sql").read_text())
        self.conn.executemany("INSERT INTO portal_accounts VALUES(?,?,999999,1,7)",
                              [("a", "first"), ("b", "second")])

    def sql(self, query, *args):
        async def first():
            row = self.conn.execute(query, args).fetchone()
            return SimpleNamespace(**row) if row else None

        async def run():
            change = self.conn.execute(query, args)
            return SimpleNamespace(meta=SimpleNamespace(changes=change.rowcount))

        return SimpleNamespace(first=first, run=run)


class VoiceReservations(unittest.TestCase):
    def setUp(self):
        self.db = MockD1()
        self.addCleanup(self.db.conn.close)

    def reserve(self, now=100000, **values):
        data = dict(op="reserve_voice", session="first", tenant="a",
                    revision=7, approval="trial", start=now, end=now + 300)
        data.update(values)
        with patch.object(portal.time, "time", return_value=now):
            return asyncio.run(portal.handle(self.db, data, None,
                                             lambda body, status=200: (status, body)))

    def test_one_per_day_and_one_per_approval(self):
        self.assertEqual(self.reserve(), (200, {"reserved": True}))
        self.assertEqual(self.reserve(session="second", tenant="b", approval="other")[0], 429)
        self.assertEqual(self.reserve(now=200000)[0], 429)
        self.assertEqual(self.reserve(now=200000, approval="new")[0], 200)

    def test_wrong_session_revision_or_window_never_reserves(self):
        for args in (dict(tenant="b"), dict(session="invalid"), dict(revision=8),
                     dict(start=100001), dict(end=100000), dict(end=100601)):
            self.assertNotEqual(self.reserve(**args)[0], 200)
        self.assertEqual(self.reserve()[0], 200)

    def test_disabled_or_expired(self):
        self.db.conn.execute("UPDATE portal_accounts SET enabled=0 WHERE id='a'")
        self.assertEqual(self.reserve()[0], 401)
        self.assertEqual(self.reserve(now=1000000, session="second", tenant="b")[0], 401)

    def test_missing_table_fails_closed(self):
        self.db.conn.execute("DROP TABLE portal_voice_attempts")
        with self.assertRaises(sqlite3.OperationalError):
            self.reserve()


if __name__ == "__main__":
    unittest.main()
