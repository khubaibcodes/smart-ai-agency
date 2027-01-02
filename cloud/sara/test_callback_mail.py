"""Offline SQLite integration with a synthetic workspace and no network client."""
from pathlib import Path
from types import SimpleNamespace as NS
from unittest import IsolatedAsyncioTestCase
from unittest.mock import AsyncMock, patch
import asyncio

from src import callback_mail as mail, portal
from test_callbacks import InboxDB


class OwnerMail(IsolatedAsyncioTestCase):
    def setUp(self):
        self.w = InboxDB()
        self.addCleanup(self.w.conn.close)
        self.now = 10000
        clock = patch("time.time", side_effect=lambda: self.now)
        clock.start()
        self.addCleanup(clock.stop)
        self.w.env = NS(SARA_CALLBACKS="yes", SARA_CALLBACK_MAIL_TENANT="a",
                        SARA_INBOUND_CALLBACK_TENANT="a")
        self.tasks = []
        self.w.ctx = NS(waitUntil=self.tasks.append)
        self.send = AsyncMock(return_value=NS(ok=True,message_id="test-id"))
        self.sender = AsyncMock(return_value=NS(send_email=self.send))
        self.sql = self.w.conn.execute
        self.sql("ALTER TABLE portal_accounts ADD COLUMN email TEXT")
        self.sql("UPDATE portal_accounts SET email=id||'@example.invalid'")
        for name in ("callbacks.sql","callback-alerts.sql"):
            self.w.conn.executescript(Path(__file__).with_name(name).read_text())

    async def request(self, op="callback_add", **changes):
        d = dict(op=op, requestId="12345678-1234", payload="private-note",
                 session="first", tenant="a", email="injected@example.invalid")
        if op == "callback_inbound":
            del d["session"]
            d.update(id="a", revision=7)
        d.update(changes)
        status,body = await portal.handle(self.w,d,self.sender,
            lambda body,status=200:(status,body))
        self.assertEqual(status,200)
        return body

    async def flush(self):
        tasks,self.tasks = self.tasks,[]
        await asyncio.gather(*tasks)

    async def tick(self, seconds=0):
        self.now += seconds
        await mail.drain(self.w,self.sender,self.now)

    async def item(self):
        return (await self.request("callbacks"))["items"][0]

    async def test_inbound_and_retry_race_use_one_owner_and_no_personal_data(self):
        await self.request("callback_inbound")
        await self.request("callback_inbound")
        self.assertEqual(len(self.tasks),1)
        await asyncio.gather(self.flush(),self.tick(),self.tick())
        self.send.assert_awaited_once()
        recipient,subject,body = self.send.await_args.args
        self.assertEqual(recipient,"a@example.invalid")
        self.assertIn("12345678",subject)
        self.assertIn(mail.INBOX,body)
        self.assertNotIn("private-note",body)
        self.assertNotIn("injected",body)
        self.assertEqual((await self.item())["mail"]["new"],"sent")

    async def test_overdue_reminder_only_once_and_close(self):
        await self.request()
        await self.flush()
        await self.tick(7199)
        self.assertFalse((await self.item())["overdue"])
        self.send.assert_awaited_once()
        await self.tick(1)
        await self.tick(600)
        self.assertEqual(self.send.await_count,2)
        self.assertIn("overdue",self.send.await_args.args[1])
        item = await self.item()
        self.assertTrue(item["overdue"])
        self.assertEqual(item["mail"]["reminder"],"sent")
        await self.request("callback_done")
        self.assertFalse((await self.item())["overdue"])
        self.assertEqual(self.sql("SELECT count(*) FROM portal_callback_mail").fetchone()[0],0)

    async def test_retry_backoff_and_cap(self):
        self.send.return_value = NS(ok=False)
        await self.request()
        await self.flush()
        self.assertEqual((await self.item())["mail"]["new"],"retry")
        for n,delay in enumerate((600,1200,2400),1):
            await self.tick(delay-1)
            self.assertEqual(self.send.await_count,n)
            await self.tick(1)
            self.assertEqual(self.send.await_count,n+1)
        await self.tick(300)
        self.assertEqual(self.send.await_count,4)
        self.assertEqual((await self.item())["mail"]["new"],"failed")
        self.assertEqual(len({str(c.kwargs) for c in self.send.await_args_list}),1)

    async def test_confirmation_unknown_never_blindly_retries(self):
        self.send.side_effect = TimeoutError()
        await self.request()
        await self.flush()
        await self.tick(600)
        self.send.assert_awaited_once()
        self.assertEqual((await self.item())["mail"]["new"],"review")

    async def test_rejected_provider_and_reminder_can_recover(self):
        rejected = RuntimeError()
        rejected.rejected = True
        ok = NS(ok=True,message_id="receipt")
        self.send.side_effect=[rejected,ok,NS(ok=False),ok]
        await self.request()
        await self.flush()
        await self.tick(600)
        self.assertEqual((await self.item())["mail"]["new"],"sent")
        await self.tick(6600)
        self.assertEqual((await self.item())["mail"]["reminder"],"retry")
        await self.tick(600)
        self.assertEqual((await self.item())["mail"]["reminder"],"sent")

    async def test_completion_before_delivery_cancels_both(self):
        await self.request()
        await self.request("callback_done")
        await self.flush()
        await self.tick(8000)
        self.sender.assert_not_awaited()

    async def test_completed_while_loading_sender(self):
        async def close_before_send(env):
            await self.request("callback_done")
            return NS(send_email=self.send)
        self.sender.side_effect = close_before_send
        await self.request()
        await self.flush()
        self.send.assert_not_awaited()

    async def test_recovery_after_sender_unavailable_and_mail_gate_off(self):
        self.sender.side_effect = RuntimeError("unavailable")
        await self.request()
        await self.flush()
        self.assertEqual((await self.item())["mail"]["new"],"retry")
        self.sender.side_effect = None
        self.w.env.SARA_CALLBACK_MAIL_TENANT = ""
        await self.tick(600)
        self.send.assert_not_awaited()
        self.w.env.SARA_CALLBACK_MAIL_TENANT = "a"
        await self.tick()
        self.send.assert_awaited_once()

    async def test_atomic_failure_leaves_no_untracked_callback(self):
        self.sql("""CREATE TRIGGER simulate_failure BEFORE INSERT ON portal_callback_mail
                    WHEN NEW.stage='reminder' BEGIN SELECT RAISE(ABORT,'no space'); END""")
        import sqlite3
        with self.assertRaises(sqlite3.IntegrityError):
            await self.request()
        for table in ("portal_callbacks","portal_callback_mail"):
            self.assertEqual(self.sql("SELECT count(*) FROM "+table).fetchone()[0],0)
        self.assertEqual(self.tasks,[])

    async def test_off_and_unselected_workspace_never_backfill(self):
        await self.request(session="second",tenant="b")
        del self.w.env.SARA_CALLBACK_MAIL_TENANT
        await self.request()
        self.assertEqual(self.tasks,[])
        self.w.env.SARA_CALLBACK_MAIL_TENANT="a"
        await self.tick(7200)
        self.sender.assert_not_awaited()
        self.assertIsNone((await self.item())["mail"])

    async def test_disabled_account_and_retention(self):
        await self.request()
        self.sql("UPDATE portal_accounts SET enabled=0 WHERE id='a'")
        await self.flush()
        await self.tick(7200)
        self.sender.assert_not_awaited()
        await portal.purge_callbacks(self.w,self.now+30*86400)
        self.assertEqual(self.sql("SELECT count(*) FROM portal_callback_mail").fetchone()[0],0)

    async def test_interrupted_background_task_recovers_without_stale_new_mail(self):
        await self.request()
        self.tasks.pop().close()
        await self.tick(7200)
        self.send.assert_awaited_once()
        self.assertIn("overdue",self.send.await_args.args[1])

    async def test_stale_claim_and_no_receipt_need_review(self):
        await self.request()
        self.sql("UPDATE portal_callback_mail SET state='sending' WHERE stage='new'")
        await self.flush()
        await self.tick(600)
        self.send.assert_not_awaited()
        self.assertEqual((await self.item())["mail"]["new"],"review")
        self.send.return_value=NS(ok=True,message_id="")
        await self.tick(6600)
        self.assertEqual((await self.item())["mail"]["reminder"],"review")
