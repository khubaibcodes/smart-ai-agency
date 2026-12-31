# Sara Studio inbound call sync

Local pilot only. No API key, provider, billing, phone or deployment changes are part of this patch.

## Before enabling a pilot

1. Review retention and business consent for call summaries. A summary may contain personal details. The endpoint processes the signed body in memory. Never log the body or signature. Do not enable request-body logging at a proxy. Only the short summary and enquiry flag are encrypted as a unit. No transcript, recording or caller-number field is copied. The 30-day history window and scheduled cleanup apply to summaries, callback references and booking times. Pseudonymous usage rows expire after 400 days. Historical profit estimates can change after expiry. Archive invoices independently.
2. Confirm managed-client and ledger migrations are in place, plus portal.sql and callbacks.sql. Apply cloud/sara/call-sync.sql once per future environment. The Worker package now includes the module and migration. Confirm scheduled retention is running before collecting customer information.
3. Require an enabled managed business with a unique workspace binding, an assigned agent and matching inbound destination. Verify that the linked API key is the workspace webhook signing key. A mismatch fails closed. No additional provider API reads or Call Edit permission are used by this handler. Leave disabled if the provider signing arrangement differs.
4. Future release flags are SARA_CALL_SYNC=yes on the private Worker, NEXT_PUBLIC_SARA_CALL_SYNC=yes at web build time and SARA_RETELL_SYNC_CLIENTS on the web server only (comma-separated internal client IDs). Keep the existing managed-client and agency ledger flags for owner access. Roll out the public UI flag in a pilot environment first, since it replaces manual history for all managed clients.
5. After separate approval, configure each opted-in agent's post-call webhook at /api/portal/retell-events?client=<internal-client-id> on the secure Studio domain. Preserve any existing webhook consumer. Subscribe to call_ended and call_analyzed. The optional transfer_ended event can supply later cost data if it carries the same call fields. Check actual event delivery and field availability with a permitted pilot before wider rollout. No historical backfill or reconciliation polling is included.
6. Validate one completed inbound call against provider history, elapsed time, final cost and a matching confirmed Studio record. The agent's privacy policy may omit analysis. An optional boolean custom analysis field named enquiry can flag leads, but it never creates a booking or a callback task. Existing inbound callback tools must be separately available for actual callback rows. The History view shows the latest 100 calls within 30 days. Its filters count overlapping outcomes, not distinct people. No calendar events are created here.
7. Compare the UTC month in Profitability against the provider statement. Combined cost is interpreted in fractional cents, accumulated as millionths of USD and rounded once per client/month. Repeated events replace the cost for the same call. Transfer costs outrank analysis costs, which outrank ended costs. Within the same rank the last supplied amount wins. Known charges are a floor for the manual Retell total, never an addition to that total. Partial charges, missing events and unrecorded clients can overstate profits. Budgets warn only. This is not billing enforcement.

## Rollback

Stop sending events to the pilot endpoint, remove its allowlist, disable the Worker flag and restore the previous web build with the UI flag off. Keep scheduled cleanup and the table until retention has completed. Manual ledger entries, callback requests and bookings are independent. No provider changes are made by this code.

## Offline checks

Run node --test scripts/call-sync.test.mjs at the project root and python -B -m unittest test_call_sync from cloud/sara. Fixtures use the installed SDK locally for signing with dummy data, an in-memory database and a mocked server bridge.
