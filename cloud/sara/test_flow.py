import asyncio,json,sqlite3,sys,types,unittest
from pathlib import Path
from unittest.mock import AsyncMock
from tempfile import TemporaryDirectory
from package_fixture import build_fixture

# Exercise the deployable bundle even on a fresh checkout without .vercel output.
with TemporaryDirectory() as folder:
    sys.path.insert(0, str(build_fixture(Path(folder)) / "src"))
    try:
        sys.modules['workers']=types.SimpleNamespace(WorkerEntrypoint=object,Response=lambda body,status,headers:status,fetch=None)
        import entry
    finally:
        sys.path.pop(0)

class Query:
    def __init__(self,db,sql,args):
        self.db=db
        self.sql=sql
        self.args=args
    async def all(self):
        rows=self.db.execute(self.sql,self.args)
        return types.SimpleNamespace(results=[types.SimpleNamespace(**dict(row)) for row in rows])
    async def first(self):
        row=self.db.execute(self.sql,self.args).fetchone()
        return types.SimpleNamespace(**dict(row)) if row else None
    async def run(self):
        result=self.db.execute(self.sql,self.args)
        return types.SimpleNamespace(meta=types.SimpleNamespace(changes=result.rowcount))

class Test(unittest.IsolatedAsyncioTestCase):
    async def test_callback_scheduler_with_fake_gmail_transport(self):
        import base64,email
        from unittest.mock import patch
        worker=entry.Default()
        db=sqlite3.connect(":memory:")
        self.addCleanup(db.close)
        db.row_factory=sqlite3.Row
        for file in ("schema.sql","portal.sql","meetings.sql","inquiries.sql",
                     "callbacks.sql","callback-alerts.sql"):
            db.executescript(Path(__file__).with_name(file).read_text())
        db.execute("INSERT INTO portal_accounts(id,email) VALUES ('pilot','pilot@example.invalid')")
        db.execute("""INSERT INTO portal_callbacks(tenant,request_id,payload,created,alert_due)
                   VALUES ('pilot','abcd1234','private-test-data',10000,17200)""")
        worker.sql=lambda sql,*args:Query(db,sql,args)
        worker.env=types.SimpleNamespace(SARA_CALLBACKS="yes",SARA_CALLBACK_MAIL_TENANT="pilot")
        provider=entry.Sender(None,types.SimpleNamespace(),
            identity=entry.MailIdentity("sender@example.invalid","Sara"))
        provider._access_token="offline-placeholder"
        responses=[types.SimpleNamespace(status=429),
                   types.SimpleNamespace(status=200,text=AsyncMock(return_value='{"id":"receipt"}'))]
        with patch.object(entry,"sender",AsyncMock(return_value=provider)), \
             patch.object(entry,"fetch",AsyncMock(side_effect=responses)) as transport, \
             patch.object(entry.time,"time",return_value=10000) as clock:
            await worker.scheduled(None)
            clock.return_value=10600
            await worker.scheduled(None)
            await worker.scheduled(None)
            self.assertEqual(transport.await_count,2)
            messages=[email.message_from_bytes(base64.urlsafe_b64decode(
                json.loads(call.kwargs["body"])["raw"])) for call in transport.await_args_list]
            self.assertEqual(messages[0]["Message-ID"],messages[1]["Message-ID"])
            self.assertEqual(messages[1]["To"],"pilot@example.invalid")
            self.assertNotIn("private-test-data",messages[1].as_string())
            self.assertEqual(db.execute("SELECT state FROM portal_callback_mail WHERE stage='new'").fetchone()[0],"sent")

    async def test_meetings(self):
        import time,re,meetings
        worker=entry.Default()
        db=sqlite3.connect(":memory:")
        db.row_factory=sqlite3.Row
        for file in ("schema.sql","meetings.sql"):
            db.executescript(Path(__file__).with_name(file).read_text())
        worker.sql=lambda sql,*args:Query(db,sql,args)
        worker.env=types.SimpleNamespace()
        tasks=[]
        worker.ctx=types.SimpleNamespace(waitUntil=tasks.append)
        worker.notify=AsyncMock()
        send=AsyncMock(return_value=types.SimpleNamespace(ok=True))
        sender=AsyncMock(return_value=types.SimpleNamespace(send_email=send))
        async def call(action,**payload):
            return await meetings.handle(worker,dict(action=action,**payload),sender,lambda body,status=200:body if status==200 else status)
        slot=(int(time.time())//1800+100)*1800
        data=dict(slot=slot,email="test@example.org",name="Test",label="test time",bucket="test")
        self.assertTrue((await call("reserve",**data))["held"])
        token=re.search(r"#meeting=([a-f0-9]{64})",send.await_args.args[2])[1]
        self.assertEqual(await call("reserve",**dict(data,email="other@example.org")),409)
        self.assertEqual(await call("reserve",**dict(data,slot=slot+1800)),409)
        self.assertEqual((await call("meetingStatus",token=token))["state"],"pending")
        self.assertEqual((await call("confirmMeeting",token=token))["state"],"confirmed")
        self.assertEqual((await call("slots"))["taken"],[slot])
        self.assertEqual((await call("cancelMeeting",token=token))["state"],"cancelled")
        self.assertEqual((await call("slots"))["taken"],[])
        await asyncio.gather(*tasks)
        self.assertEqual(worker.notify.await_count,2)
        db.close()

    async def test_portal_access(self):
        import portal
        w=entry.Default()
        db=sqlite3.connect(":memory:")
        db.row_factory=sqlite3.Row
        for f in ("schema.sql","portal.sql","portal_booking_reliability.sql"):
            db.executescript(Path(__file__).with_name(f).read_text())
        w.sql=lambda sql,*args:Query(db,sql,args)
        w.env=types.SimpleNamespace()
        mail=AsyncMock(return_value=types.SimpleNamespace(ok=True))
        async def call(op,**fields):
            return await portal.handle(w,dict(op=op,**fields),AsyncMock(return_value=types.SimpleNamespace(send_email=mail)),lambda body,status=200:body if status==200 else status)
        async def login(address,token):
            self.assertEqual(await call("request",bucket="test",email=address,code="12345678",digest="correct"),{})
            self.assertEqual(await call("verify",email=address,digest="bad",session=token),401)
            self.assertEqual(await call("verify",email=address,digest="correct",session=token),{})
            self.assertEqual(await call("verify",email=address,digest="correct",session=token),401)
        other="person@example.org"
        await login(portal.OWNER,"a")
        await call("access",session="a",email=other,enabled=True)
        await login(other,"b")
        self.assertEqual(await call("access",session="b",email="test@example.org",enabled=True),403)
        self.assertEqual(await call("save",session="a",config="private",revision=0),{})
        self.assertEqual(await call("save",session="a",config="old",revision=0),409)
        self.assertIsNone((await call("read",session="b"))["config"])
        self.assertNotIn("clients",await call("read",session="b"))
        await call("access",session="a",email=other,enabled=False)
        self.assertEqual(await call("read",session="b"),401)
        db.execute("UPDATE portal_accounts SET until_ts=0 WHERE session='a'")
        self.assertEqual(await call("read",session="a"),401)
        await login(portal.OWNER,"a")
        await call("logout",session="a")
        self.assertEqual(await call("read",session="a"),401)
        db.close()

    async def test_booking_reservations(self):
        import time,portal
        w=entry.Default()
        db=sqlite3.connect(":memory:")
        db.row_factory=sqlite3.Row
        for f in ("schema.sql","portal.sql"):
            db.executescript(Path(__file__).with_name(f).read_text())
        tenant=db.execute("SELECT id FROM portal_accounts").fetchone()[0]
        now=int(time.time())
        slot=now+86400
        # Upgrade preserves old records and treats unknown legacy durations conservatively.
        db.execute("INSERT INTO portal_bookings VALUES(?,?,?,'pending',?)",(tenant,slot,"legacy",now))
        db.executescript(Path(__file__).with_name("portal_booking_reliability.sql").read_text())
        other="other-tenant"
        db.execute("INSERT INTO portal_accounts(id,email) VALUES(?,?)",(other,"other@example.org"))
        w.sql=lambda sql,*args:Query(db,sql,args)
        async def call(op,tid=tenant,**fields):
            return await portal.handle(w,dict(op=op,id=tid,**fields),None,
                lambda body,status=200:body if status==200 else status)
        async def reserve(ref,start,end,attempt,tid=tenant):
            return await call("booking_reserve",tid,ref=ref,slot=start,end=end,
                attempt=attempt,calendarKey="calendar")
        self.assertEqual((await call("booking_lookup",ref="legacy"))["booking"]["end"],slot+3600)
        self.assertEqual(await reserve("blocked",slot+1800,slot+3600,"x"),409)
        start=slot+3600
        self.assertEqual(await reserve("a",start,start+3600,"a1"),{})
        self.assertEqual(await reserve("b",start+1800,start+3600,"b1"),409)
        self.assertEqual(await reserve("other",start,start+3600,"other",other),{})
        self.assertIsNone((await call("booking_lookup",other,ref="a"))["booking"])
        self.assertEqual(await call("booking_begin",ref="a",attempt="wrong"),409)
        self.assertEqual(await call("booking_begin",ref="a",attempt="a1"),{})
        self.assertEqual(await call("booking_confirm",ref="a",attempt="a1"),{})
        self.assertEqual(await call("booking_confirm",ref="a",attempt="a1"),{})
        self.assertEqual(await call("booking_release",ref="a",attempt="a1"),409)
        self.assertEqual(await reserve("adjacent",start+3600,start+5400,"c1"),{})
        ranges=(await call("booking_reserved",start=slot,end=start+7200))["reserved"]
        self.assertEqual(len(ranges),3)
        self.assertEqual(await call("booking_release",ref="adjacent",attempt="wrong"),409)
        self.assertEqual(await call("booking_release",ref="adjacent",attempt="c1"),{})
        self.assertEqual(await reserve("adjacent",start+3600,start+5400,"c2"),{})
        db.close()

    async def test_booking_check_lease(self):
        import time,portal
        w=entry.Default()
        db=sqlite3.connect(":memory:")
        db.row_factory=sqlite3.Row
        for f in ("schema.sql","portal.sql","portal_booking_reliability.sql"):
            db.executescript(Path(__file__).with_name(f).read_text())
        tenant=db.execute("SELECT id FROM portal_accounts").fetchone()[0]
        slot=int(time.time())+86400
        w.sql=lambda sql,*args:Query(db,sql,args)
        async def call(op,**fields):
            return await portal.handle(w,dict(op=op,id=tenant,**fields),None,
                lambda body,status=200:body if status==200 else status)
        args=dict(ref="a",slot=slot,end=slot+1800,attempt="old",calendarKey="calendar")
        self.assertEqual(await call("booking_reserve",**args),{})
        db.execute("UPDATE portal_bookings SET created=0 WHERE ref='a'")
        self.assertIsNone((await call("booking_lookup",ref="a"))["booking"])
        self.assertEqual((await call("booking_reserved",start=slot,end=slot+1800))["reserved"],[])
        self.assertEqual(await call("booking_begin",ref="a",attempt="old"),409)
        self.assertEqual(await call("booking_reserve",**dict(args,attempt="new")),{})
        self.assertEqual(await call("booking_release",ref="a",attempt="old"),409)
        self.assertEqual(await call("booking_begin",ref="a",attempt="new"),{})
        db.execute("UPDATE portal_bookings SET created=0 WHERE ref='a'")
        self.assertEqual((await call("booking_lookup",ref="a"))["booking"]["state"],"pending")
        self.assertEqual(await call("booking_reserve",**dict(args,ref="b",attempt="b")),409)
        self.assertEqual(await call("booking_release",ref="a",attempt="new"),{})
        self.assertEqual(await call("booking_reserve",**dict(args,ref="b",attempt="b")),{})
        db.close()

    def test_mailbox(self):
        self.assertEqual(entry.mailbox("A.b+tag@googlemail.com"),"ab@gmail.com")
        self.assertEqual(entry.mailbox("a.b+tag@example.org"),"a.b+tag@example.org")

    def test_confirmation(self):
        subject,body=entry.compose(dict(stage="confirmation",token="a"*64,marketing=False))
        self.assertEqual(subject,"Confirm your Sara demo from Smart AI Solutions")
        self.assertIn("one demo and no marketing emails",body)
        self.assertEqual(body.count("https://"),1)
        self.assertIn("Confirm my demo",body)

    async def test_inquiry(self):
        from email import message_from_bytes
        from email.policy import default
        import base64
        worker=entry.Default()
        db=sqlite3.connect(":memory:")
        db.row_factory=sqlite3.Row
        db.executescript(Path(__file__).with_name("schema.sql").read_text())
        worker.sql=lambda sql,*args:Query(db,sql,args)
        tasks=[]
        worker.ctx=types.SimpleNamespace(waitUntil=tasks.append)
        worker.env=types.SimpleNamespace(SARA_BRIDGE_KEY="fake")
        provider=types.SimpleNamespace(_request=AsyncMock(side_effect=[RuntimeError("temporary"),{"id":"ok"}]))
        entry.sender=AsyncMock(return_value=provider)
        data=dict(action="inquiry",bucket="a"*64,contact=dict(firstName="Test",lastName="Visitor",email="visitor@example.com",
                  service="Voice agent",message="Please call me back.",to="elsewhere@example.com"))
        async def submit():
            return await worker.fetch(types.SimpleNamespace(headers={"Authorization":"Bearer fake"},method="POST",text=AsyncMock(return_value=json.dumps(data))))
        self.assertEqual(await submit(),200)
        with self.assertRaises(RuntimeError):
            await tasks.pop()
        row=db.execute("select * from inquiries").fetchone()
        self.assertIsNone(row["sent"])
        db.execute("update inquiries set due=0")
        await worker.notify(row["id"])
        self.assertEqual(await submit(),200)
        await tasks.pop()
        self.assertEqual(provider._request.await_count,2)
        raw=provider._request.await_args.kwargs["json"]["raw"]
        msg=message_from_bytes(base64.urlsafe_b64decode(raw),policy=default)
        self.assertEqual(msg["To"],"smrtaisolutions@gmail.com")
        self.assertEqual(msg["Reply-To"],"visitor@example.com")
        self.assertIn("Please call me back.",msg.get_content())
        self.assertIsNone(db.execute("select payload from inquiries").fetchone()[0])
        self.assertEqual(db.execute("select count(*) from requests").fetchone()[0],0)
        data["contact"]["email"]="x@example.com\\nBcc:test@example.com"
        self.assertEqual(await submit(),400)
        db.close()

    def test_report(self):
        data=dict(plan="sara-2",token="b"*64,marketing=True,industry="Plumbing",business="Acme",priority="booking",sample="Hello",report=dict(example="Test handover",demoPath="/ai-receptionist-for-plumbers#sample-call"))
        self.assertIn(".offers",entry.compose(dict(data,stage="confirmation"))[1])
        body=entry.compose(dict(data,stage="demo"))[1]
        for expected in ("Test handover","Acme","Clarify booking","plumbers#sample-call"):
            self.assertIn(expected,body)

    async def test_workflow(self):
        worker=entry.Default()
        db=sqlite3.connect(":memory:")
        db.row_factory=sqlite3.Row
        db.executescript(Path(__file__).with_name("schema.sql").read_text())
        worker.sql=lambda sql,*args:Query(db,sql,args)
        worker.env=types.SimpleNamespace(SARA_BRIDGE_KEY="fake")
        tasks=[]
        worker.ctx=types.SimpleNamespace(waitUntil=tasks.append)
        provider=entry.Sender(None,None,identity=entry.MailIdentity(entry.ADDRESS,"Smart AI Solutions"))
        provider._request=AsyncMock(return_value={"id":"fake"})
        entry.sender=AsyncMock(return_value=provider)
        async def post(action,email="test@gmail.com",token="a"*64,offers=False):
            data=dict(action=action,email=email,business="Test Salon",sample="Hello",marketing=True,acceptOffers=offers,plan="sara-2",token=token,version="sara-v1",bucket="fake")
            request=types.SimpleNamespace(headers={"Authorization":"Bearer fake"},method="POST",text=AsyncMock(return_value=json.dumps(data)))
            status=await worker.fetch(request)
            for task in tasks:await task
            tasks.clear()
            return status
        for action in ["request","request","confirm","confirm","stop"]:
            self.assertEqual(await post(action),200)
        self.assertEqual(await post("confirm"),410)
        self.assertEqual(await post("request","t.est+tag@gmail.com","b"*64),200)
        self.assertEqual(db.execute("SELECT count(*) FROM requests").fetchone()[0],1)
        self.assertEqual([r[0] for r in db.execute("select stage from sends where state='sent' order by rowid")],["confirmation","demo"])
        self.assertEqual(db.execute("select marketing from requests").fetchone()[0],0)
        for action in ("request","confirm"):
            self.assertEqual(await post(action,"new@example.com","c"*64,True),200)
        self.assertEqual(db.execute("select marketing from requests where email='new@example.com'").fetchone()[0],1)
        db.close()

if __name__=="__main__":unittest.main()
