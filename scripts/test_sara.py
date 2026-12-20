"""Offline delivery tests. No network access or real mail."""
import runpy
import sqlite3
import unittest
from pathlib import Path

worker = runpy.run_path(str(Path(__file__).with_name("sara-sellbird.py")))


class DemoTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        worker["init"](self.db)
        self.r = dict(id="1", token="example", proof=None, business="Acme",
                      industry="Plumbing", sample="Which suburb?", marketing=False)

    def test_confirmation_required(self):
        reserve = worker["reserve"]
        demo = dict(self.r, proof={"id": "1"})
        self.assertFalse(reserve(self.db, demo, 20))
        self.assertTrue(reserve(self.db, self.r, 20))
        self.assertFalse(reserve(self.db, self.r, 20))
        self.assertFalse(reserve(self.db, demo, 20))
        self.db.execute("UPDATE deliveries SET status='sent'")
        self.db.commit()
        self.assertFalse(reserve(self.db, demo, 1))
        self.assertTrue(reserve(self.db, demo, 20))
        self.assertFalse(reserve(self.db, demo, 20))

    def test_content(self):
        _, body = worker["message"](self.r)
        self.assertNotIn("Acme", body)
        self.assertEqual(body.count("https://"), 1)
        self.assertIn("https://www.smartaiaoltions.com/sara-email#example", body)
        self.assertIn("Confirm my demo", body)
        self.assertIn("one demo and no marketing", body)
        self.r["marketing"] = True
        self.assertIn("selected email tips", worker["message"](self.r)[1])
        self.r["proof"] = {"id": "1"}
        _, body = worker["message"](self.r)
        for value in ("Acme", "Which suburb?", "Unsubscribe"):
            self.assertIn(value, body)


if __name__ == "__main__":
    unittest.main()
