# Harbour Tap Plumbing | First client handoff

**Decision — suitable for a supervised demonstration with fictional records. Hold paid operation until the live checks pass.** Harbour Tap is a demonstration workspace. Its fixture prices, receipts, conversations and job values are examples.

## Offer for the first client

Start with one location, one dispatcher and routine missed enquiries. Sara asks what happened, where the job is, how to reach the caller and the best callback window. Read the details back and ask for confirmation. A dispatcher accepts or declines the job. Keep emergencies on the existing human route. Leave booking disabled until the client accepts calendar behavior.

Agree on staffed hours, response target, service area, permitted work, urgent escalation wording, data retention, the stop procedure and a named fallback person. Compare a baseline week with two supervised weeks. Track confirmed requests, callbacks completed within target and jobs the business marked won. Report estimated job value separately from agency revenue.

## One connected local rehearsal

Run `node --test scripts/harbour-journey.test.mjs` from the project root with Python available. The route handlers use real Studio encryption and signing logic with synthetic secrets. A local Python process exercises the Worker against one disposable SQLite database. Provider calls, sign-in delivery and calendar access are mocked. The test grants fixture-only sessions and injects calendar and phone bindings. It never issues a real voice token or provisions a phone line.

1. Create Harbour Tap, simulate sign-in, confirm a dedicated workspace identity, then save and review a receptionist draft. Confirm one model and agent. Stage the callback tool on the same linked pair. A changed agent approval must invalidate the earlier review.
2. Assign Growth at a fictional USD 299 per UTC month, 500 minutes and a USD 50 inbound budget. Run renewal twice. Expect one invoice. Check the owner review, client privacy, transfer verification, duplicate confirmation rejection and one permitted reservation.
3. Check that the registered callback tool fails before a simulated line is present. After the fixture connects the line, save a confirmed callback, select an available time, confirm an appointment and replay a signed call event. Expect one history record with both linked outcomes.
4. Complete the callback and mark the job won for NZD 160. Reconcile the USD 299 invoice against a single simulated 25.4 US-cent cost. The expected USD 298.75 gross profit assumes zero other costs. This only checks rounding and double counting.
5. Confirm the client cannot read agency finances. Suspend the account and check that the previous session loses access.

For all local suites run `python -B -m unittest discover` inside cloud/sara and all scripts ending in .test.mjs with Node's test runner from the root. No live API key is required.

## Owner workflow and release order

- Review the complete working tree as a single candidate. Some of the five phases are untracked locally. A build made from the previous commit alone will omit them. Keep a database backup and a rollback build before a separately authorized release.
- In an isolated staging database check the migration ledger before applying anything. For a fresh schema use portal.sql, voice-attempts.sql, managed-clients.sql, callbacks.sql, callback-alerts.sql, callback-jobs.sql, agency-ledger.sql, call-sync.sql, subscriptions.sql and billing.sql. Several migrations are one-time ALTER statements. Never replay them blindly. Preserve the existing Worker database and its other applications.
- Follow [client setup](SARA-CLIENT-MANAGEMENT.md), [call sync](sara-call-sync.md), [subscriptions](sara-subscriptions.md), [billing](sara-billing.md) and [monthly close](AGENCY-LEDGER.md). The owner opens Clients, selects the business and checks Launch review. Package, Invoice and Check profitability open filtered views. A budget check alone never authorizes a call.
- Keep phone routing and browser issuance off. Confirm the client controls its email and calendar. Verify the dedicated provider organization, approved voice and agent identity. The builder blocks unreviewed existing resources and phone-linked updates. Do not duplicate an existing remote agent when a matching builder link is missing.
- The optional server-only SARA_STAGE_CALLBACK_TOOL switch defaults off. For a future approved update only, it requires yes, the callback feature, an exact SARA_INBOUND_CALLBACK_TENANT and SARA_INBOUND_CALLBACK_AGENT, the normal builder gates and an existing builder-owned, unlinked agent. Review a fresh draft that explicitly names callback installation. Binding changes invalidate the proof. This switch does not authorize runtime calls. Confirm the registered tool in the provider, Worker tenant, route and notification destination before any phone traffic. One pilot tenant is supported by these gates.
- Verify real microphone conversation quality, latency, interruption, name and number correction, fallback and safe handling of urgent calls under separate approval and cost controls. Validate genuine Google availability and one authorized test booking before enabling booking. The local workflow cannot verify these. Managed accounts cannot activate a phone through the client interface. Number setup and a reversible routing plan need separate work.
- Verify signed incoming events and actual cost and summary availability. Check alerts and retries with an approved mailbox. Confirm who will handle a missed notification. Budget reservations apply to Studio browser tests only. Direct provider calls can incur charges even if Studio access is suspended.
- Review invoicing with the business before enabling the Worker billing switch. It applies across all enabled active subscriptions, can issue full-month invoices immediately and has no automatic debit. Confirm currency, due dates, tax details, payment instructions, refunds and commercial terms. Reconcile an actual cleared transfer independently. Avoid changing invoiced plans mid-month without a correction process.

## Stop conditions

Do not route a real client if identity, consent, cost exposure, callback delivery, escalation or fallback is unresolved. For an incident restore the original business phone route first, then disable new voice issuance and provider updates, preserve evidence and reconcile outstanding work. Portal suspension alone cannot stop external traffic.
