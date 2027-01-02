# Sara Studio subscriptions

This is a local, disabled-by-default entitlement and monitoring feature. It does not connect a payment processor, issue invoices, buy numbers, change provider settings or activate calling.

## Using Packages

- The agency owner can find an existing client, select Assign plan, choose Starter, Growth or Pro, edit monthly USD fee and included minutes, and supply a private USD budget. The presets match the onboarding quote options. Selecting a preset replaces fee and minutes, leaving the budget untouched.
- A client can view their own terms and reported inbound usage. Changing the onboarding preference never changes the assigned package. The agency's own onboarding preference stays separate.
- Save applies immediately. Active plans carry forward until an owner pauses or cancels them. Resume by saving Active. Cancellation preserves the record. Changes do not prorate fees, remove usage or erase previous charges. Fees are current contracted monthly amounts, not receipts. Continue entering actual revenue in Profitability.
- Review limits highlights active, enabled clients at or above 80% of either allowance and clients with incomplete readings. The budget covers reported inbound Retell costs only. The Profitability ledger's separate spending alert covers the manual accounting view, including other direct costs.
- Disabled accounts are excluded from active fees and cannot be edited on this screen. Disabling a client leaves existing subscription terms intact.

## Enforcement boundary

The Worker checks subscription status and usage in the same database statement that claims a Studio browser voice reservation. Existing trial windows, per-day limits, session, revision and other checks still apply. A missing plan, paused/cancelled status, exhausted minutes, zero or exhausted budget, missing duration or missing cost blocks reservation. The owner account cannot assign itself a plan and will not be able to reserve tests while this gate is active. Only opted-in client workspaces with verified metering should be considered for rollout.

Usage covers Phase 3 inbound records by call start in the current UTC calendar month. It resets on the first of each month with no rollover. Checks compare integer milliseconds and millionths of USD before display rounding. Browser tests and provider-side charges outside that stream are not included. Missing events cannot be detected from the meter alone. Inbound traffic, ongoing calls and payment collection are outside the gate. For a guaranteed cap, first implement a provider-side admission control with reservations against maximum call cost and reconcile missing events.

## Future release dependencies

1. Confirm managed-client access, the call-sync schema and the actual signed webhook flow for every participating business. Confirm which accounts will lose browser eligibility. The guard applies across the Worker.
2. Apply cloud/sara/subscriptions.sql after portal.sql, managed-clients.sql and call-sync.sql. Leave all browser voice approvals off during rollout.
3. The Worker requires SARA_MANAGED_CLIENTS, SARA_CALL_SYNC and SARA_SUBSCRIPTIONS set to yes. The web build requires NEXT_PUBLIC_SARA_SUBSCRIPTIONS=yes. Keep the established Phase 3 configuration. No new provider secrets are required.
4. Check tenant isolation, current usage against provider records, warning thresholds and manual fee terms before enabling any eligible test. This release does not authorize calls.
5. For rollback keep voice issuance disabled first. Restore the prior web UI and disable SARA_SUBSCRIPTIONS. Removing the guard restores previous reservation rules. Preserve the table for review.

Offline checks use node --test scripts/subscriptions.test.mjs and python -B -m unittest test_subscriptions from cloud/sara for the Worker tests.
