"""Exercise Sellbird's Gmail integration without calling Google or sending mail."""
import base64
import json
import runpy
import unittest
from email import message_from_bytes, policy
from pathlib import Path
from types import SimpleNamespace

import httpx

adapter = runpy.run_path(str(Path(__file__).resolve().parents[1] / "api/sara-mail.py"))


class CloudTests(unittest.IsolatedAsyncioTestCase):
    async def test_send_only(self):
        calls = []

        def google(request):
            calls.append(request.url.path)
            if request.url.path == "/token":
                return httpx.Response(200, json={"access_token": "test", "expires_in": 3600})
            self.assertEqual(request.url.path, "/gmail/v1/users/me/messages/send")
            raw = base64.urlsafe_b64decode(json.loads(request.content)["raw"])
            message = message_from_bytes(raw, policy=policy.default)
            self.assertEqual(message["To"], "test@example.invalid")
            self.assertIn("Oak Studio", message.get_content())
            return httpx.Response(200, json={"id": "test"})

        sender = adapter["Sender"](
            None, SimpleNamespace(gmail_client_id="test", gmail_client_secret="test"),
            transport=httpx.MockTransport(google),
            identity=adapter["MailIdentity"](adapter["ADDRESS"], "Smart AI Solutions"),
            tokens=SimpleNamespace(load=lambda: {"refresh_token": "test"}))
        subject, body = adapter["compose"]({
            "token": "a"*64, "stage": "demo", "business": "Oak Studio", "sample": "Hi!"
        })
        result = await sender.send_email("test@example.invalid", subject, body)
        self.assertTrue(result.ok)
        self.assertEqual(len(calls), 2)


if __name__ == "__main__":
    unittest.main()
