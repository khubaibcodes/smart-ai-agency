# Sara Studio real voice test (Phase 2)

The Voice studio retains the browser practice conversation. Its new Real voice
test uses the saved and synced Retell agent with a server-created gateway call.
Only connection details are sent to the browser. Retell credentials remain in
the encrypted tenant configuration.

The feature is disabled unless `SARA_ALLOW_WEB_TEST=yes`. It also requires an
authenticated, enabled client, matching saved revision, a synced agent and
explicit acceptance of potential Retell charges. The bridge permits three
test session requests per tenant per hour and ten per UTC day. Each call has
a two-minute provider cap. Browser connections also stop after two minutes, on
cancel, on end and when the Voice studio unmounts.

Retell per-call overrides retain the selected voice and business LLM. They
allow only the end-call tool, disable post-session tools and request minimal
data storage. The test greeting explicitly states that no appointments are made.
The endpoint checks for state-based and MCP tools and rejects such agents.
The existing appointment endpoint still requires authorized inbound phone calls.

## Test before enabling

1. Deploy the updated bridge to an isolated worker (after Phase 1), and preview
   the application with the environment flag disabled.
2. Configure a dedicated Retell test workspace and verify provider-level
   webhooks and billing settings. Enable the environment flag for the isolated
   preview only. Set `SARA_PORTAL_ORIGIN` to the exact staging HTTPS origin
   and use that deployment's own worker URL and bridge secret. Keep the
   production origin unchanged.
3. Save and sync the test business profile. In Voice studio, confirm the
   cost notice and start the test. Allow the browser microphone and talk to
   the agent. Check greeting, pronunciation, voice speed, speaking interruptions
   and the end button on desktop and mobile.
4. Ask for a booking. Verify that no Calendar event or D1 booking appears.
   Inspect Retell call metadata and verify no account webhook or external
   integration performs an action from the test. Verify the provider's
   two-minute limit and disabled post-session tools.
5. Confirm the rate limit and feature gate before enabling the feature for
   production tenants.

The test exercises voice conversation and business knowledge. Live appointment
booking still requires a separate isolated inbound phone and Calendar test.
Run `npm run test:sara` and the existing worker tests before deployment.
The build and offline tests do not establish that a specific Retell workspace
has credits or that live audio connects successfully.
