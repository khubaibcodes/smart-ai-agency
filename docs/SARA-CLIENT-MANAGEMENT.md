# Sara Studio · Client management

Phase 1 covers access, connection checks and encrypted linking. It does not provision a Retell organization, create or update a model or agent, change routing, purchase a number, grant billing rights or start a call.

## Owner workflow

1. Open Clients. Search the full roster by email or agency display name before adding a workspace. Creating a client approves that email for portal sign-in without sending an invitation. Confirm the address carefully.
2. Select a client. The display name is an agency label, independent of the customer's business profile. Read the profile, agent, calendar and line indicators as saved configuration. No live call readiness is implied.
3. Only after separate approval for provider access, prepare a dedicated organization and restricted credential for the selected client. Do not use a shared agency key. Never paste credentials in chat. Verify the expected organization independently.
4. Enter the key in the password field and select Verify connection. The server reads Retell identity, compatible voices and any already linked model and agent. For existing clients and agency configurations it may also check the previous and agency identities. A failed check leaves stored settings unchanged. No credential is returned to the browser.
5. Compare the returned organization name, voice count and client email. If in doubt, discard. The name alone cannot establish legal ownership. Confirm within five minutes to save. Saving verifies again, encrypts the configuration and binds the organization to one managed workspace. A recheck with a blank field uses the saved key. Rotation must remain in the same organization. An inaccessible legacy credential or migration to a different organization needs manual review.
6. Managed connections lock customer self-service key changes, agent synchronization and activation. See the Phase 2 builder notes below. Existing agents from outside this builder remain protected.
7. Suspension ends portal access and blocks booking tools. It does not disconnect telephony or stop charges. Restore grants portal access again. Review any account or provider offboarding separately.

## Release gates

All switches default off. After separate approval, apply the one-time managed-clients.sql migration after portal.sql on a disposable staging database. Verify a secure bridge and stable storage encryption configuration. Set the worker's SARA_MANAGED_CLIENTS and the app build's NEXT_PUBLIC_SARA_MANAGED_CLIENTS to yes for owner roster testing. Leave server SARA_RETELL_CHECKS unset until authorized to use the live read API. No new credential is needed for mock tests.

Verify owner and customer sign-in, session expiry, disabled clients, duplicate email and concurrent edits. Test the Retell SDK identity and voice reads in an isolated approved workspace before production. Confirm unique organization IDs per client and check legacy links separately. The unique database constraint covers agency-managed records only. A successful connection check does not prove call permissions, credit availability or voice quality.

To pause provider checks disable SARA_RETELL_CHECKS. To hide client management disable the worker gate and rebuild without the app gate. Preserve the database and encryption keys. Do not roll back the managed-client API restrictions while agency connections exist. Do not log request bodies or record the credential form in monitoring tools.

Mock checks run with node --test scripts/managed-clients.test.mjs at repository root and python -B -m unittest test_clients inside cloud/sara.

## Phase 2 · Receptionist builder

Open Clients, choose an enabled agency-managed client and select Receptionist builder. Set the business details, knowledge and limits, then the greeting, name, voice, tone and speed. The accent is part of the actual voice selection. Choose local hours, days, time zone and appointment preferences. Check the text greeting and review all four steps before saving. Drafts are encrypted with the client's configuration. They do not change the active profile. Save before navigating away.

The builder requires the Phase 1 migration and switches, NEXT_PUBLIC_SARA_AGENT_BUILDER=yes on the web build and SARA_AGENT_BUILDER=yes on the worker. It does not need another schema migration. With provider writes disabled, draft editing uses the client's stored voice list and makes no provider request. The existing agency ledger is the place to record a budget. Its warnings do not enforce spending limits.

For a separately authorized staging test only, provider operations additionally require SARA_RETELL_CHECKS=yes and SARA_AGENT_BUILD_CLIENT set to exactly one approved client ID on the server. Leave that selection unset for local drafts and disable it to stop future builds. Confirm commercial permissions, costs, isolated organization, no external phone routing or shared resources, and provider permissions before any real test. This flow does not publish a release, link a number, place calls or create appointments.

Only a saved draft at the current revision can be submitted. Confirm the client on Review within five minutes of loading or saving. An expired approval requires reloading or saving again. Provider identity, compatible voice, existing model relationship and calendar linkage are checked before writing. Reviewers must confirm the calendar actually works before promising appointments. A successful build applies the reviewed profile and clears its draft. It is not proof of live readiness.

Only resources created by the builder may be updated. An existing phone link, unknown model, legacy agent, unresolved creation or interrupted build blocks provider writes. For a partial failure stop, inspect the isolated provider workspace and compare saved checkpoints with remote model and agent IDs. Require explicit operator review before reconciling or clearing pending state. Never blindly retry a create. Suspending access does not undo provider changes.

Run node --test scripts/owner-builder.test.mjs for offline lifecycle tests. The fake SDK has no network transport.
