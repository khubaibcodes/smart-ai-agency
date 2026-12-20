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
        async def post(action):
            data=dict(action=action,email="test@example.org",business="Test Salon",sample="Hello",marketing=False,token="a"*64,version="sara-v1",bucket="fake")
            request=types.SimpleNamespace(headers={"Authorization":"Bearer fake"},method="POST",text=AsyncMock(return_value=json.dumps(data)))
            status=await worker.fetch(request)
            for task in tasks:await task
            tasks.clear()
            return status
        for action in ["request","request","confirm","confirm","stop"]:
            self.assertEqual(await post(action),200)
        self.assertEqual(await post("confirm"),410)
        self.assertEqual([r[0] for r in db.execute("select stage from sends where state='sent' order by rowid")],["confirmation","demo"])
        db.close()

if __name__=="__main__":unittest.main()
