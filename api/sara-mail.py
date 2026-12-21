# SPDX-License-Identifier: AGPL-3.0-only
"""Private outbound-only Sellbird adapter for verified Sara requests."""
import asyncio
import hmac
import json
import os
import re
import sys
from http.server import BaseHTTPRequestHandler
from pathlib import Path
from types import SimpleNamespace

import httpx

sys.path.insert(0, str(Path(__file__).resolve().parent / "_upstream"))
from sellbird.integrations.gmail import GmailProvider
from sellbird.integrations.mail_provider import MailIdentity

ADDRESS = "smrtaisolutions@gmail.com"
SITE = "https://www.smartaiaoltions.com"


class Sender(GmailProvider):
    async def _request(self, method, path, **kwargs):
        # The upstream provider optionally looks up metadata after sending.
        # No inbox access is granted to this worker.
        if method != "POST" or path != "/messages/send":
            return None
        return await super()._request(method, path, **kwargs)


async def authenticated_sender():
    credentials = json.loads(os.environ["SARA_GMAIL"])
    provider = Sender(None, SimpleNamespace(
        gmail_client_id=credentials["client_id"],
        gmail_client_secret=credentials["client_secret"]),
        identity=MailIdentity(ADDRESS, "Smart AI Solutions"),
        tokens=SimpleNamespace(load=lambda: {"refresh_token": credentials["refresh_token"]}))
    token = await provider._token()
    if not token:
        raise RuntimeError("refresh failed")
    async with httpx.AsyncClient(timeout=10) as client:
        profile = await client.get("https://openidconnect.googleapis.com/v1/userinfo",
                                   headers={"Authorization": "Bearer " + token})
    info = profile.raise_for_status().json()
    if info.get("email") != ADDRESS or info.get("email_verified") is not True:
        raise RuntimeError("sender mismatch")
    return provider


def compose(r):
    link = SITE + "/sara-email#" + r["token"]
    if r["stage"] == "confirmation":
        if r.get("plan") == "sara-2":
            opted = r["marketing"]
            return ("Confirm your Sara demo from Smart AI Solutions",
                    "Hi,\n\nThanks for requesting a Sara call script and an AI receptionist opportunity report. "
                    "Use the link below within 48 hours to confirm your email.\n\n"
                    + ("You also selected up to two follow-up emails with Sara tips and offers from Smart AI Solutions. "
                       "Choose ‘Confirm demo and follow-ups’ or ‘Demo and report only’ on the next page.\n" if opted
                       else "Select ‘Confirm my demo’ to receive one email with your demo and report. No marketing emails.\n")
                    + link + (".offers" if opted else "") +
                    "\n\nIf you didn’t request this, ignore this message. You can unsubscribe on the same page.\n\nKhubaib Haider\nSmart AI Solutions")
        choice = ("You also selected email tips and offers from Smart AI Solutions."
                  if r["marketing"] else "We’ll send one demo and no marketing emails.")
        return ("Confirm your Sara demo from Smart AI Solutions",
                "Hi,\n\n"
                "Thanks for requesting a Sara receptionist demo on the Smart AI Solutions website. "
                "Once you confirm, I’ll email you a sample call script for your business and a link to hear Sara.\n\n"
                f"Open this link and select “Confirm my demo” within 48 hours.\n{link}\n\n"
                f"{choice} You can unsubscribe on the same page.\n\n"
                "If you didn’t request this demo, ignore this email.\n\n"
                "Khubaib Haider\nSmart AI Solutions")
    if r.get("report"):
        plans = {
            "missed": ("Recover missed calls", "Ask for a callback window and repeat the number. Give one team member responsibility for returning the call.", "How many missed calls received a callback that day?"),
            "booking": ("Clarify booking requests", "Ask for two suitable times. Check the calendar before confirming either one.", "How many requests became confirmed bookings?"),
            "handover": ("Make handovers easier", "Use a short note with the request, callback window and next owner. Read it back before the call ends.", "How many notes could staff act on without asking for clarification?")
        }
        goal,action,metric = plans.get(r.get("priority"),plans["missed"])
        checks = {"timing":"Try a call just before closing and check who receives the note.",
                  "conflict":"Try two requests for the same slot and check that neither gets a premature confirmation.",
                  "detail":"Test a caller who changes their preferred day mid-call and check the final note."}
        check = checks.get(r.get("check"),"Review five example calls with your team before making changes.")
        return (f"Your Sara demo and opportunity report for {r['business']}",
                f"Hi {r['business']} team,\n\nYour AI receptionist opportunity report · {r['industry']}\n\n"
                f"Your goal — {goal}\n{action}\n\nTry this greeting\n“{r['sample']}”\n\n"
                f"Example handover\n{r['report']['example']}\n\nOne test for this week\n{check}\n\n"
                f"Measure the result\n{metric} Compare one week before and after the change.\n\n"
                f"Listen to the sample call\n{SITE}{r['report']['demoPath']}\n\n"
                f"Khubaib Haider\nSmart AI Solutions\n{ADDRESS}\n\nUnsubscribe or manage preferences\n{link}")
    return (f"Sara’s call script for {r['business']}",
            f"Hi {r['business']} team,\n\nHere’s how Sara could answer your next call.\n\n"
            f"“{r['sample']}”\n\nIf a caller can’t book right away, Sara could ask for a preferred callback time "
            "and leave your team a short note.\n\n"
            f"Try the voice demo and enter your website to tailor it to your services and hours.\n{SITE}/#create-receptionist\n\n"
            f"Khubaib Haider\nSmart AI Solutions\n{ADDRESS}\n\nUnsubscribe or manage your email preferences\n{link}")


async def deliver(data):
    provider = await authenticated_sender()
    if data == {"check": True}:
        return 200
    if (data.get("stage") not in ("demo", "confirmation")
            or not re.fullmatch(r"[a-f0-9]{64}", data["token"])
            or not re.fullmatch(r"[^\s<>@,;]+@[^\s<>@,;]+", data["email"])
            or data["email"].lower().endswith(".invalid")):
        return 400
    subject, body = compose(data)
    result = await provider.send_email(to_email=data["email"], subject=subject, body=body)
    return 200 if result.ok else 502


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        key = os.environ.get("SARA_BRIDGE_KEY", "")
        if not key or not hmac.compare_digest(self.headers.get("Authorization", ""), "Bearer " + key):
            return self.finish_response(401)
        try:
            length = int(self.headers.get("Content-Length", 0))
            if not 0 < length <= 8192:
                return self.finish_response(400)
            status = asyncio.run(deliver(json.loads(self.rfile.read(length))))
        except Exception:
            status = 503
        self.finish_response(status)

    def finish_response(self, status):
        self.send_response(status)
        self.send_header("Cache-Control", "no-store")
        self.end_headers()

    def log_message(self, *args):
        pass
