# Phase 7 — isolated Sara staging and production acceptance

**Status:** code and simulated tests, not a provisioned or live-tested environment.
No customer traffic or production routes should be changed for this procedure.

## 1. Create isolated resources (owner action)

Use separate resources: a fresh Cloudflare Worker and D1 database, a test Google
account and OAuth client, dedicated Retell test workspace/API credential, and
a test Twilio number/SIP trunk. Use a test sender mailbox for sign-in and separate
test recipient email and caller number you control. If a provider requires a
payment, stop and agree a budget first. Never paste credentials into chat or
commit credentials to Git. Credential values belong in provider secret settings.
Do not copy any production database, OAuth token, inbound assignment or customer
data into staging.

## 2. Prepare the Worker locally (no provider requests)

From the repository root, after the owner creates an **empty** D1 database
named e.g. `sara-staging-qa`, generate a dedicated config (replace example values):

```sh
python cloud/sara/prepare_staging.py --database-id YOUR_FRESH_D1_UUID --worker-name sara-staging-qa --owner owner@example.invalid --sender sender@example.invalid --staff tester@example.invalid
```

Use real **controlled test** mailboxes, not example.invalid addresses. Staff
is optional; repeat `--staff` for a second test tenant. The generator refuses
the production mailbox and worker names and emits
`.vercel/cloudsetup/worker/wrangler.staging.jsonc` and
`.vercel/cloudsetup/worker/staging-schema.sql`. It never contacts Cloudflare.
The setup is for **one fresh database only**. Inspect config and compare the D1
UUID against the dedicated database in the dashboard before applying SQL.
Save the generated staging identity; do not rerun the generator against a
database that is already initialized. Configure the worker's `SARA_BRIDGE_KEY`
with a fresh random 64-hex secret (different from production) and `SARA_GMAIL`
with the dedicated sender's existing OAuth credentials, using provider secret
management. The staging worker verifies the sender's Google identity and allows
only approved portal mailboxes; cron and public marketing, inquiry, chat and
meeting actions are disabled. Deploy only using the explicitly generated
staging config. Confirm in the dashboard that no production resources changed.

## 3. Configure the Vercel Preview environment

Use a stable, distinct HTTPS staging origin that is reachable by the test
Retell webhook without exposing production. Allow the exact Google callback
`STAGING_ORIGIN/api/portal/google` in the test OAuth client. Do not put these
credentials in production or in client-side NEXT_PUBLIC variables.

| Variable | Value |
|---|---|
| SARA_STAGING_ORIGIN | Exact HTTPS staging origin |
| SARA_STAGING_WORKER_URL | Dedicated staging workers.dev URL |
| SARA_STAGING_WORKER_KEY | Matching fresh worker bridge secret |
| SARA_STAGING_ID | Generated database identity |
| SARA_STAGING_RETELL_KEY_SHA256 | SHA-256 hex fingerprint of dedicated Retell key |
| SARA_STAGING_GOOGLE_ID / SECRET | Separate OAuth credentials |
| SARA_STAGING_GOOGLE_EMAIL | Verified dedicated calendar owner |
| SARA_STAGING_TEST_PHONE | Approved Twilio sender/voice line in E.164 |
| SARA_STAGING_TEST_CALLER | Approved test caller/recipient number in E.164 |
| SARA_STAGING_TEST_EMAIL | Approved email invitation recipient (not the calendar owner) |
| SARA_STAGING_LIVE_TESTS | no |
| SARA_STAGING_ALLOW_PHONE / WEB_TEST / NOTIFICATIONS | no |

Vercel Preview automatically requires these staging-specific settings. For a
self-hosted local staging instance set `SARA_DEPLOYMENT_MODE=staging`. The
private bridge refuses a production/default URL, inherited production key or
missing stage ID/origin. The worker checks the ID against the D1 singleton
and required schema columns on every request. An older production worker might
not know the staging header; the separate key and URL are therefore mandatory.
The generated config does not create a public production fallback.

Compute a SHA-256 fingerprint of the test API key with a trusted local tool,
without logging or pasting the key. Enter the actual test credential only into
the private staging portal. The fingerprint makes accidental use of a different
credential fail closed. It cannot independently prove the owner actually made
a separate Retell workspace; verify that in the provider dashboard. Google
tokens are checked against the approved test account with OpenID Connect
userinfo. This is why staging requests the additional openid/email scopes.
Twilio routes, callers, callbacks and notification addresses are restricted
to explicit test destinations. Public contact/lead submission routes are
disabled in preview to avoid production storage fallback; production behavior
is unchanged by these guards.

## 4. Read-only deployment proof

With the same staging variables securely loaded in a Node 22+ shell:

```sh
node --experimental-strip-types scripts/check-sara-staging.mjs
```

The script makes one signed stage_check request, verifies the stage identity
and required schema, prints only readiness, and never calls Retell, Google or
Twilio. A failure must be resolved before connecting providers. This script is
not a claim that the real staging worker exists; the owner must provision it.

## 5. Acceptance matrix

Run offline first:

```sh
npm run test:sara
python cloud/sara/test_flow.py
python cloud/sara/test_staging.py
npx tsc --noEmit
npm run build
```

After provisioning, test these in order:
- Log in as test owner; grant a second preapproved staff email. Verify distinct
  configurations, no cross-tenant bookings, and denied unauthorized addresses.
- Read-only Connections health checks; verify correct Google/Retell/Twilio
  test accounts and matching agent, then review the call and SMS budget.
- If authorized, turn on SARA_STAGING_LIVE_TESTS and only the feature needed
  for the next test. Test the real browser conversation first.
- Provision an isolated phone/SIP route only with owner consent; dial from the
  approved caller. Verify audio, booking, one event and one reservation, then
  reschedule/cancel and verify against the actual test calendar.
- Send one explicitly approved SMS to the controlled caller and one invitation
  to the controlled email; inspect real provider delivery status. A provider
  accepted response is not delivery.
- Compare 7-/30-day usage with the Retell test dashboard. Do not invoice or
  collect payment from test calls.
- Check portal UX on desktop and mobile. Capture anonymized pass/fail results.
- Turn all staging live flags back off. **Also remove/disconnect** the staging
  Twilio/Retell assignment in the provider dashboards; flags do not stop
  a number already routed at the provider.

No real provider acceptance, UI visual test, callback reachability, billing
or production authorization has been demonstrated by the offline suite.
For production release: review stacked PRs, take a D1 backup, apply migrations
in the documented order, verify worker compatibility and choose a rollback
window. Do not merge or deploy production without the owner's approval and
passing live staging acceptance.
