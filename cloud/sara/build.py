"""Package the upstream Sellbird outbound path for Wrangler without desktop dependencies."""
from pathlib import Path
import json
import shutil
import sys
import uuid

base = Path(__file__).resolve().parent
repo = base.parents[1]
target = repo / ".vercel/cloudsetup/worker"
src = target / "src"
src.mkdir(exist_ok=True, parents=True)
config = json.loads((base/"wrangler.jsonc").read_text())
if len(sys.argv)>1:
    config["d1_databases"][0]["database_id"] = str(uuid.UUID(sys.argv[1]))
(target/"wrangler.jsonc").write_text(json.dumps(config))
shutil.copy(base/"pyproject.toml",target)
shutil.copy(base/"src/entry.py",src)
shutil.copy(base/"src/meetings.py",src)
shutil.copy(base/"src/portal.py",src)
shutil.copy(base/"src/call_sync.py",src)
shutil.copy(base/"src/subscriptions.py",src)
shutil.copy(base/"src/billing.py",src)
shutil.copy(base/"src/callback_mail.py",src)
# Dependency order for a new database only. Several ALTERs cannot be replayed.
migrations = (
    "schema.sql", "inquiries.sql", "meetings.sql", "portal.sql", "voice-attempts.sql",
    "callbacks.sql", "callback-alerts.sql", "callback-jobs.sql", "agency-ledger.sql",
    "managed-clients.sql", "call-sync.sql", "subscriptions.sql", "billing.sql",
    "portal_booking_reliability.sql",
)
for migration in migrations:
    shutil.copy(base/migration,target)
(target/"fresh-schema-order.txt").write_text("\n".join(migrations)+"\n", encoding="utf8")
original = (repo/"api/sara-mail.py").read_text(encoding="utf8")
(src/"templates.py").write_text(original[original.index("ADDRESS ="):original.index("class Sender")] +
    original[original.index("def compose"):original.index("async def deliver")],encoding="utf8")
# Keep Sellbird's MIME rendering and send_email. Cloudflare fetch handles the HTTP calls.
upstream = repo/"api/_upstream/sellbird/integrations"
gmail = (upstream/"gmail.py").read_text(encoding="utf8")
method = gmail[gmail.index("    async def send_email"):gmail.index("    async def get_replies")]
shutil.copy(upstream/"mail_provider.py",src)
signature = (upstream/"signature.py").read_text(encoding="utf8").replace("from sellbird.paths import PROJECT_ROOT","PROJECT_ROOT = Path('/')")
(src/"signature.py").write_text(signature,encoding="utf8")
(src/"outbound.py").write_text("""# Adapted from Sellbird, AGPL-3.0-only, see api/_upstream/NOTICE
import base64
import logging
from email.message import EmailMessage
from email.utils import formataddr
from signature import SignatureError, load_signature, set_body
from mail_provider import SendResult
logger = logging.getLogger(__name__)

class GmailProvider:
    def __init__(self, config, env, identity):
        self.config = config
        self.identity = identity

""" + method,encoding="utf8")
