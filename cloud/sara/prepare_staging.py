"""Generate a fresh staging-only Worker config and D1 schema; never deploys."""
import argparse
import json
from pathlib import Path
import re
import secrets
import subprocess
import sys
import uuid

BASE = Path(__file__).resolve().parent
REPO = BASE.parents[1]

def prepare(database_id, worker_name, owner, sender, staff=(), identity=None):
    database_id = str(uuid.UUID(database_id))
    if uuid.UUID(database_id).int == 0:
        raise ValueError("Use a newly created, nonzero staging database ID.")
    if not re.fullmatch(r"sara-staging-[a-z0-9-]{1,35}", worker_name):
        raise ValueError("Worker name must begin sara-staging-.")
    emails = (owner, sender, *staff)
    if any(not re.fullmatch(r"[-a-z0-9_.+]+@[-a-z0-9.]+\.[a-z]{2,}", x) for x in emails):
        raise ValueError("Use explicit, lowercase test email addresses.")
    if any(x == "smrtaisolutions@gmail.com" for x in emails):
        raise ValueError("The seeded production mailbox cannot be reused for staging.")
    identity = identity or secrets.token_hex(16)
    if not re.fullmatch(r"[a-f0-9]{32}", identity):
        raise ValueError("Invalid staging identity.")
    config = json.loads((BASE / "wrangler.jsonc").read_text())
    config["name"] = worker_name
    config.pop("triggers", None)
    config.pop("ai", None)
    config["d1_databases"] = [{"binding": "DB", "database_name": worker_name, "database_id": database_id}]
    config["vars"] = {"SARA_STAGING_ID": identity, "SARA_STAGING_OWNER": owner,
                      "SARA_STAGING_STAFF": ",".join(staff), "SARA_STAGING_SENDER": sender}
    # Stage only needs the portal store and rate-limit schema. Never copy production data.
    portal = (BASE / "portal.sql").read_text()
    portal = "\n".join(line for line in portal.splitlines() if not line.startswith("INSERT OR IGNORE INTO portal_accounts"))
    schema = "\n".join((portal,
        "CREATE TABLE IF NOT EXISTS limits(bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, created INTEGER NOT NULL);",
        (BASE / "portal_booking_reliability.sql").read_text(),
        (BASE / "portal_booking_changes.sql").read_text(),
        "CREATE TABLE sara_staging_identity(singleton INTEGER PRIMARY KEY CHECK(singleton=1), identity TEXT NOT NULL UNIQUE);",
        f"INSERT INTO sara_staging_identity VALUES(1,'{identity}');",
        f"INSERT INTO portal_accounts(id,email) VALUES(lower(hex(randomblob(16))),'{owner}');",
    ))
    return config, schema

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--database-id", required=True, help="ID of a fresh dedicated staging D1 database")
    parser.add_argument("--worker-name", required=True)
    parser.add_argument("--owner", required=True)
    parser.add_argument("--sender", required=True)
    parser.add_argument("--staff", action="append", default=[])
    args = parser.parse_args()
    config, schema = prepare(args.database_id,args.worker_name,args.owner,args.sender,args.staff)
    subprocess.run([sys.executable,str(BASE/"build.py")],check=True)
    paths = REPO/".vercel/cloudsetup/worker"
    # Separate filename; never overwrite the established production configuration.
    (paths/"wrangler.staging.jsonc").write_text(json.dumps(config,indent=2)+"\n")
    (paths/"staging-schema.sql").write_text(schema+"\n")
    print("Generated local staging config and schema. No provider resources created or deployed.")
    print("Staging identity:", config["vars"]["SARA_STAGING_ID"])
    print("Read cloud/sara/STAGING_READINESS.md before using these files.")

if __name__ == "__main__":
    main()
