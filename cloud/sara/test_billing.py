import asyncio
from pathlib import Path
from unittest import TestCase
from unittest.mock import patch
from src import portal
import test_subscriptions as base

NOW,CLIENT,OTHER=base.NOW,base.CLIENT,base.OTHER
DIGEST="a"*64


class Billing(TestCase):
    save=base.Subscriptions.save
    req=base.Subscriptions.req
    usage=base.Subscriptions.usage
    voice=base.Subscriptions.voice

    def setUp(self):
        base.Subscriptions.setUp(self)
        self.w.conn.executescript(Path(__file__).with_name("billing.sql").read_text())
        self.w.env.SARA_BILLING="yes"
        self.w.env.SARA_TEST_RESERVE_CENTS="30"
        self.assertEqual(self.save(),200)
        self.assertEqual(self.save(clientId=OTHER),200)
        self.renew()

    def renew(self,now=NOW):
        asyncio.run(portal.billing.renew(self.w,now))

    def bill(self,session=CLIENT):
        return self.req("billing_list",session=session)[1]["invoices"][0]

    def act(self,op,session=None,**kwargs):
        invoice=self.bill()
        values=dict(invoice=invoice["invoice"],revision=invoice["revision"],digest=DIGEST,amount=29900)
        return self.req("billing_"+op,session=session or (CLIENT if op=="submit" else "own"),**(values|kwargs))[0]

    def pay(self):
        self.assertEqual(self.act("submit"),200)
        self.assertEqual(self.act("confirm"),200)

    def test_roles_and_redaction(self):
        self.assertEqual(self.act("submit",OTHER),409)
        self.assertEqual(self.act("submit","own"),403)
        self.assertEqual(self.act("confirm",CLIENT),403)
        self.assertEqual(self.req("billing_issue",session=CLIENT)[0],403)
        self.assertEqual(self.req("billing_list",session=CLIENT,viewer="owner")[0],403)
        self.assertEqual(self.req("billing_list",session="bad")[0],401)
        self.assertEqual(self.act("submit"),200)
        self.assertNotIn("guard",self.bill())
        self.assertNotIn(DIGEST,str(self.bill("own")))
        self.assertEqual(len(self.req("billing_list",session=CLIENT)[1]["invoices"]),1)
        self.w.env.SARA_BILLING=""
        self.assertEqual(self.req("billing_list")[0],404)

    def test_verify_retry_and_dedup(self):
        self.assertEqual(self.act("confirm"),409)
        self.assertEqual(self.act("submit"),200)
        for fields in [dict(digest="f"*64),dict(amount=1),dict(revision=1)]:
            self.assertEqual(self.act("confirm",**fields),409)
        self.assertEqual(self.act("reject"),200)
        self.assertEqual(self.bill()["state"],"Retry")
        self.pay()
        self.assertEqual(self.bill()["state"],"Paid")
        self.assertEqual(self.act("confirm"),409)
        other=self.bill(OTHER)["invoice"]
        self.assertEqual(self.act("submit",OTHER,invoice=other,revision=1),200)
        self.assertEqual(self.act("confirm",invoice=other,revision=2),409)
        self.assertEqual(self.bill(OTHER)["state"],"Review")

    def test_snapshot_and_renewals(self):
        self.renew()
        self.assertEqual(self.save(revision=1,fee=41100),200)
        self.assertEqual(self.save(clientId=OTHER,revision=1,status="Paused"),200)
        self.assertEqual(self.req("billing_issue")[0],200)
        self.assertEqual(self.bill()["amount"],29900)
        feb=NOW+31*86400
        self.renew(feb)
        self.renew(feb)
        self.assertEqual(self.sql("SELECT count(*) FROM portal_invoices").fetchone()[0],3)
        self.assertEqual(self.sql("SELECT amount FROM portal_invoices WHERE month='2026-02'").fetchone()[0],41100)
        self.assertEqual(self.save(revision=2,status="Cancelled"),200)
        self.renew(feb+31*86400)
        self.assertEqual(self.sql("SELECT count(*) FROM portal_invoices").fetchone()[0],3)

    def test_owner_review_explains_blocks_without_issuing_a_reservation(self):
        def review(**changes):
            return self.req("client_get",**(dict(ownerId="owner",clientId=CLIENT,revision=0,review=True)|changes))

        def check(reason):
            status,body=review()
            self.assertEqual(status,200)
            self.assertEqual(body["review"]["blocker"],reason)
            self.assertEqual(body["review"]["budget"],reason is None)

        self.assertEqual(review(session=OTHER)[0],403)
        self.assertEqual(review(revision=1)[0],409)
        check("billing")
        self.pay()
        self.usage(None,None,tenant=OTHER)
        self.usage(None,None,started=NOW-1)
        check(None)
        self.w.env.SARA_TEST_RESERVE_CENTS="0"
        check("reserve")
        self.w.env.SARA_TEST_RESERVE_CENTS="30"
        for ms,cost,reason in [(None,0,"unreconciled"),(1,None,"unreconciled"),
                               (29940001,1,"minutes"),(1,9700001,"cost"),(29940000,9700000,None)]:
            self.usage(ms,cost)
            check(reason)
        self.assertEqual(self.sql("SELECT count(*) FROM portal_voice_attempts").fetchone()[0],0)
        self.sql("INSERT INTO portal_voice_attempts VALUES(1,'legacy',?,?,NULL)",(CLIENT,NOW))
        check("unreconciled")

    def test_fail_closed_and_budget(self):
        self.assertEqual(self.voice(),403)
        self.pay()
        self.w.env.SARA_TEST_RESERVE_CENTS=""
        self.assertEqual(self.voice(),403)
        self.w.env.SARA_TEST_RESERVE_CENTS="30"
        for ms,cost in [(1,None),(None,1),(29940001,1),(100,9700001)]:
            self.usage(ms,cost)
            self.assertEqual(self.voice(),403)
        self.usage(29940000,9700000)
        self.assertEqual(self.voice(),200)
        self.assertEqual(self.voice(),403)
        row=self.sql("SELECT hold_cents FROM portal_voice_attempts").fetchone()
        self.assertEqual(row[0],30)
        guard=next(i["guard"] for i in self.req("billing_list")[1]["invoices"] if i["invoice"]==self.bill()["invoice"])
        self.assertEqual(guard,dict(reserve=30,held=30,remaining=0,blocked=True))

    def test_prior_holds_and_unpaid_debt(self):
        self.pay()
        self.sql("INSERT INTO portal_voice_attempts VALUES(1,'old',?,?,?)",(CLIENT,NOW,980))
        self.assertEqual(self.voice(),403)
        self.sql("DELETE FROM portal_voice_attempts")
        self.renew(NOW-86400)
        self.assertEqual(self.voice(),403)
        self.assertEqual(self.req("billing_list",session=CLIENT,month="2025-12")[1]["invoices"][0]["state"],"Due")

    def test_zero_fee_and_disabled(self):
        self.sql("DELETE FROM portal_invoices")
        self.sql("UPDATE portal_accounts SET enabled=0 WHERE id=?",(OTHER,))
        self.assertEqual(self.save(revision=1,fee=0),200)
        self.renew(NOW-8*86400)
        self.renew()
        self.assertEqual(len(self.req("billing_list")[1]["invoices"]),1)
        self.assertEqual(self.bill()["state"],"Paid")

    def test_overdue_and_stale_preference(self):
        self.sql("UPDATE portal_invoices SET due=? WHERE tenant=?",(NOW,CLIENT))
        self.assertEqual(self.bill()["state"],"Overdue")
        self.pay()
        self.assertEqual(self.save(revision=1,fee=30000),200)
        self.assertEqual(self.voice(),403)
        self.assertEqual(self.bill()["amount"],29900)

    def test_feature_mismatch_or_unpriced_attempt_fails_closed(self):
        self.pay()
        self.w.env.SARA_SUBSCRIPTIONS=""
        self.assertEqual(self.voice(),403)
        self.w.env.SARA_SUBSCRIPTIONS="yes"
        self.sql("INSERT INTO portal_voice_attempts VALUES(2,'unpriced',?,?,NULL)",(CLIENT,NOW))
        self.assertEqual(self.voice(),403)
        self.assertEqual(self.sql("SELECT count(*) FROM portal_voice_attempts").fetchone()[0],1)

    def test_retry_recovers_a_missed_renewal_without_double_invoicing(self):
        feb=NOW+31*86400
        self.w.env.SARA_BILLING=""
        self.renew(feb)
        self.assertEqual(self.sql("SELECT count(*) FROM portal_invoices").fetchone()[0],2)
        self.w.env.SARA_BILLING="yes"
        self.renew(feb+600)
        self.renew(feb+1200)
        self.assertEqual(self.sql("SELECT count(*) FROM portal_invoices").fetchone()[0],4)
