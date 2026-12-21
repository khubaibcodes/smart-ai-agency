import asyncio,json,sqlite3,sys,types,unittest
from pathlib import Path
from unittest.mock import AsyncMock
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/".vercel/cloudsetup/worker/src"))
sys.modules['workers']=types.SimpleNamespace(WorkerEntrypoint=object,Response=lambda body,status,headers:status,fetch=None)
import entry

class Query:
    def __init__(self,db,sql,args):
        self.db=db
        self.sql=sql
        self.args=args
    async def first(self):
        row=self.db.execute(self.sql,self.args).fetchone()
        return types.SimpleNamespace(**dict(row)) if row else None
    async def run(self):
        result=self.db.execute(self.sql,self.args)
        return types.SimpleNamespace(meta=types.SimpleNamespace(changes=result.rowcount))

class Test(unittest.IsolatedAsyncioTestCase):
    def test_mailbox(self):
        self.assertEqual(entry.mailbox("A.b+tag@googlemail.com"),"ab@gmail.com")
        self.assertEqual(entry.mailbox("a.b+tag@example.org"),"a.b+tag@example.org")

    def test_confirmation(self):
        subject,body=entry.compose(dict(stage="confirmation",token="a"*64,marketing=False))
        self.assertEqual(subject,"Confirm your Sara demo from Smart AI Solutions")
        self.assertIn("one demo and no marketing emails",body)
        self.assertEqual(body.count("https://"),1)
        self.assertIn("Confirm my demo",body)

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
