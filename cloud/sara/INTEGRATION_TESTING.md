# Phase 3 - integration verification

## Automated end-to-end test

From the repository root run `npm run test:sara` and
`python cloud/sara/test_flow.py -v`. The new integration test uses the real
Next.js route handlers, cryptographic tenant/session functions, Retell SDK,
Google adapter and Python portal worker in a temporary SQLite database.
Provider HTTP responses are simulated and unexpected destinations fail the test.
It verifies no unauthenticated requests, CSRF, wrong tenant keys, outbound or
ended calls can create appointments; the Twilio route verifier; read-only
health checks; explicit confirmation, duplicate call retries, ambiguous provider
responses, overlap protection; and durable booking storage. No emails, paid calls
or events are sent to real providers.

## Live staging acceptance

1. Provision an isolated worker and D1 database, with the portal migrations and
   the same code as the preview. Scope the preview worker URL/key and exact
   portal origin to that staging deployment. Use a dedicated Retell workspace
   and Google Calendar account, and a dedicated Twilio voice/SIP line.
2. In Connections, save and sync test configuration. Run read-only integration
   checks, then verify the Twilio number and SIP route. Confirm the matching
   inbound agent in Retell. Do not route a customer number.
3. Run Phase 2's real browser voice test after enabling the staging flag.
4. With explicit agreement on any test charges, enable phone routing in staging
   and dial the dedicated line. Verify conversation, caller confirmation,
   availability in the business time zone, one calendar event, one stored
   booking and call metadata. Try overlapping slots and a repeat tool invocation.
5. Test denied/expired calendar authorization, unavailable slot, and failure
   recovery using controlled test fixtures. Check the unconfirmed reservations
   warning. Do not revoke a production calendar token.
6. Disable the staging line after testing. Record call ID, masked destination,
   event ID, timestamps and pass/fail results, without recording API secrets or
   real customer details.

Provider-specific acceptance cannot be inferred from a successful Vercel build
or the simulation. Actual SIP audio, live Calendar writes, trial restrictions
and billable usage must be verified with the isolated provider accounts.
