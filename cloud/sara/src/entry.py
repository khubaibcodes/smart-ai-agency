"""Private Cloudflare entry point. No arbitrary recipient or message API."""
import hashlib
import hmac
import json
import re
import time
from types import SimpleNamespace
from urllib.parse import urlencode
from workers import WorkerEntrypoint, Response, fetch
from outbound import GmailProvider
from mail_provider import MailIdentity
from templates import ADDRESS, compose


class Sender(GmailProvider):
    async def _request(self, method, path, **kwargs):
        if (method, path) != ("POST", "/messages/send"):
            return None
        response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
                               method="POST", headers={"Authorization": "Bearer " + self._access_token,
                                                      "Content-Type": "application/json"},
                               body=json.dumps(kwargs["json"]))
        if response.status != 200:
            raise RuntimeError("delivery needs review")
        return json.loads(await response.text())


async def sender(env):
    cfg = json.loads(env.SARA_GMAIL)
    response = await fetch("https://oauth2.googleapis.com/token", method="POST",
                           headers={"Content-Type": "application/x-www-form-urlencoded"},
                           body=urlencode({**cfg, "grant_type": "refresh_token"}))
    if response.status != 200:
        raise RuntimeError("refresh failed")
    token = json.loads(await response.text())["access_token"]
    profile = await fetch("https://openidconnect.googleapis.com/v1/userinfo",
                          headers={"Authorization": "Bearer " + token})
    info = json.loads(await profile.text())
    if info.get("email") != ADDRESS or info.get("email_verified") is not True:
        raise RuntimeError("wrong sender")
    provider = Sender(None, SimpleNamespace(), identity=MailIdentity(ADDRESS, "Smart AI Solutions"))
    provider._access_token = token
    return provider


def sha(value):
    return hashlib.sha256(value.encode()).hexdigest()


def mailbox(email):
    # Group consumer Gmail aliases for abuse prevention only. Deliver to the original address.
    local, domain = email.lower().rsplit("@", 1)
    if domain in ("gmail.com", "googlemail.com"):
        return local.split("+", 1)[0].replace(".", "") + "@gmail.com"
    return email


def answer(status=200):
    return Response(json.dumps({"ok":status == 200}),status=status,
                    headers={"Content-Type":"application/json","Cache-Control":"no-store"})


class Default(WorkerEntrypoint):
    def sql(self, query, *args):
        stmt = self.env.DB.prepare(query)
        return stmt.bind(*args) if args else stmt

    async def send(self, ident):
        now = int(time.time())
        row = await self.sql("SELECT * FROM requests WHERE id=?",ident).first()
        if not row or row.created < now-604800 or row.email.endswith(".invalid"):
            return
        record = json.loads(row.payload)
        if sha(record["token"]) != ident or record["version"] != "sara-v1":
            return
        first = await self.sql("SELECT state FROM sends WHERE id=? AND stage='confirmation'",ident).first()
        if first:
            if first.state != "sent" or not row.confirmed or row.confirmed>row.created+172800:
                return
            if await self.sql("SELECT 1 FROM sends WHERE id=? AND stage='demo'",ident).first():
                return
        elif row.created+172800 < now:
            return
        if await self.sql("SELECT 1 FROM stopped WHERE email=?",row.email).first():
            return
        stage = "demo" if first else "confirmation"
        if first and record.get("report"):
            # Only fixed public categories enter inference. Never send the contact record.
            try:
                import asyncio
                from pyodide.ffi import to_js
                from js import Object
                priority = record.get("priority","missed")
                record["check"] = {"booking":"conflict","missed":"timing","handover":"detail"}[priority]
                prompt = ("Pick one reception test: timing, conflict, or detail. Return one word. "
                          + record["industry"] + " goal: " + priority)
                args = to_js({"messages":[{"role":"user","content":prompt}],"max_tokens":8},dict_converter=Object.fromEntries)
                result = await asyncio.wait_for(self.env.AI.run("@cf/ibm-granite/granite-4.0-h-micro",args),timeout=8)
                check = str(result.response).strip().lower().rstrip(".")
                if check in ("timing","conflict","detail"):
                    record["check"] = check
            except Exception:
                pass  # Use the editorial fallback when inference is unavailable.
        subject,body = compose({**record,"stage":stage})
        provider = await sender(self.env)
        # One atomic statement reserves a quota slot and prevents concurrent delivery.
        claim = await self.sql("""INSERT OR IGNORE INTO sends(id,stage,created)
          SELECT ?,?,? WHERE (SELECT count(*) FROM sends WHERE created>?)<20
          AND NOT EXISTS (SELECT 1 FROM stopped WHERE email=?)""",
          ident,stage,now,now-86400,row.email).run()
        if not claim.meta.changes:
            return
        sent = await provider.send_email(row.email,subject,body)
        if sent.ok:
            await self.sql("UPDATE sends SET state='sent' WHERE id=? AND stage=?",ident,stage).run()

    async def fetch(self, request, env=None, ctx=None):
        if request.method != "POST" or not hmac.compare_digest(
                request.headers.get("Authorization") or "", "Bearer "+self.env.SARA_BRIDGE_KEY):
            return answer(401)
        data = json.loads(await request.text())
        action = data.get("action")
        if action == "check":
            await self.sql("SELECT count(*) FROM sends").first()
            await sender(self.env)
            return answer()
        token = data.get("token","")
        if not re.fullmatch("[a-f0-9]{64}", token):
            return answer(400)
        ident = sha(token)
        now = int(time.time())
        if action in ("stop","confirm"):
            row = await self.sql("SELECT email,created FROM requests WHERE id=?",ident).first()
            if not row:
                return answer(410)
            if action == "stop":
                await self.sql("INSERT OR IGNORE INTO stopped VALUES(?,?)",row.email,now).run()
                return answer()
            if now > row.created+172800 or await self.sql("SELECT 1 FROM stopped WHERE email=?",row.email).first():
                return answer(410)
            await self.sql("""UPDATE requests SET confirmed=?,
                marketing=CASE WHEN json_extract(payload,'$.plan')='sara-2' THEN marketing AND ? ELSE marketing END
                WHERE id=? AND confirmed IS NULL""",now,int(data.get("acceptOffers") is True),ident).run()
        elif action == "request" and data.get("version") == "sara-v1":
            email = data["email"]
            if not re.fullmatch(r"[^@\s,;<>]+@[^@\s,;<>]+",email):
                return answer(400)
            bucket = data.pop("bucket")
            hit = await self.sql("""INSERT INTO limits VALUES(?,1,?)
                ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits""",bucket,now).first()
            if hit.hits>5:
                return answer(429)
            # Don't let alternate spellings trigger repeat mail to an unverified inbox.
            if email.endswith(("@gmail.com", "@googlemail.com")):
                key = "inbox:" + sha(mailbox(email))
                claimed = await self.sql("""INSERT INTO limits VALUES(?,1,?)
                    ON CONFLICT(bucket) DO UPDATE SET created=excluded.created
                    WHERE limits.created<=?""",key,now,now-86400).run()
                if not claimed.meta.changes:
                    return answer()
            insert = await self.sql("""INSERT OR IGNORE INTO requests(id,email,payload,created,marketing)
                SELECT ?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM stopped WHERE email=?)
                AND NOT EXISTS (SELECT 1 FROM requests WHERE email=? AND created>?)""",
                ident,email,json.dumps(data),now,int(data["marketing"]),email,email,now-86400).run()
            if not insert.meta.changes:
                return answer()
        else:
            return answer(400)
        self.ctx.waitUntil(self.send(ident))
        return answer()

    async def scheduled(self, controller, env=None, ctx=None):
        now = int(time.time())
        await self.sql("DELETE FROM limits WHERE created<?",now-86400).run()
        batch = await self.sql("""SELECT r.id FROM requests r
          LEFT JOIN sends c ON c.id=r.id AND c.stage='confirmation'
          LEFT JOIN sends d ON d.id=r.id AND d.stage='demo'
          WHERE r.created>? AND d.id IS NULL
          AND NOT EXISTS (SELECT 1 FROM stopped WHERE email=r.email)
          AND ((c.id IS NULL AND r.created>?) OR (c.state='sent' AND r.confirmed IS NOT NULL))
          AND (SELECT count(*) FROM sends WHERE created>?)<20
          ORDER BY r.confirmed IS NOT NULL DESC,r.created LIMIT 3""",
          now-604800,now-172800,now-86400).all()
        for item in batch.results:
            await self.send(item.id)
