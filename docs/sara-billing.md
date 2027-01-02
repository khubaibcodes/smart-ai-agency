# Sara Studio billing pilot

Local and disabled by default. The collection method is external USD transfer with independent owner verification. Studio does not initiate transfers, debit cards, check a bank account, email invoices or manage provider routing. Use only dummy values for offline testing.

## Monthly workflow

1. The existing Worker schedule checks for missing invoices on each run. Only active subscriptions belonging to enabled accounts qualify. The owner can also issue missing invoices for the current UTC month. The database allows one invoice per tenant and month. Retrying in the same month is safe. Months missed entirely require manual accounting review.
2. Each invoice freezes the current fee, plan and allowance. Due dates are seven days from issue. New accounts are charged a full month in this model, even when activated mid-month. No proration, tax computation, partial payments, refunds, automatic cancellation or automatic debit. A zero-fee invoice has zero balance. Pausing or cancelling stops future invoices without deleting existing ones. A plan change after issue leaves the original invoice intact and blocks tests until the plan matches a paid invoice again.
3. Clients open Billing, choose a month and invoice, and print or save a PDF. The client uses the displayed payment instructions outside Studio and includes the invoice number with the transfer. For reconciliation only, enter the external transaction ID. Do not enter bank numbers, passwords or card data. The server normalizes the ID to uppercase and stores only a keyed digest. Keep the bridge key stable. No reference is displayed to the owner.
4. The owner must find the invoice number, check that funds cleared, and independently enter the transaction ID and the exact USD amount. The Worker verifies both before recording Paid. A transfer can settle only one invoice. The owner can request a correction for an unmatched reference. Refresh after an uncertain response before retrying. A receipt replaces the invoice view once paid.
5. The dashboard groups payments by invoice month, not by cash receipt date. The existing profitability ledger is independent. Reconcile actual cash received there manually. Receipts here are internal billing records. Review the business identity, invoice numbering, applicable tax fields and retention policy before commercial use.

## Voice spending controls

When the Worker billing flag is enabled, a Studio test reservation requires matching paid plan terms, enabled access, no unpaid invoices, complete known inbound measurements, a configured positive test reserve, and room for one full minute plus the reserve. Holds and the prior one-per-day, one-per-approval reservation are written together. Ambiguous failures consume their hold. All existing browser approval and session checks remain. Near month-end reservations fail closed. Owner workspaces without client subscriptions cannot test under this guard.

The billing meter uses reported inbound micro-USD amounts plus monthly test reserves. The earlier Packages panel still shows only reported inbound consumption. A test reserve is a conservative estimate in USD cents, not a charge or provider guarantee. An absent event can be invisible. Existing phone lines, provider-side calls and active sessions cannot be stopped by this mechanism. A guaranteed provider cap requires a separate provider-side control or admission path with a verified maximum call cost. No such cap is claimed.

## Future rollout checklist

- Review the full-month policy and invoice template first. Use a separate test database and leave voice issuance disabled. Apply existing portal, managed clients, call sync, subscription and voice-attempt migrations before cloud/sara/billing.sql. The new migration adds one column and must run only once.
- Existing Worker switches SARA_MANAGED_CLIENTS, SARA_CALL_SYNC and SARA_SUBSCRIPTIONS must be yes. Set SARA_BILLING only after approval. When enabled with yes, the scheduler will issue invoices for active clients. SARA_TEST_RESERVE_CENTS must be a positive integer based on verified costs or new Studio tests will stay blocked.
- The web build switch is NEXT_PUBLIC_SARA_BILLING=yes. Configure SARA_PAYMENT_INSTRUCTIONS only with client-facing transfer instructions intended for all signed-in clients. Leave blank to disable reference submissions. Never include private credentials.
- Verify scheduler access, data isolation and a test payment in staging before production. Do not enable live calls for this exercise.
- For rollback, first disable voice issuance. Disable billing on the Worker and web build. This restores Phase 4 reservation rules, so keep voice issuance off. Preserve invoices, digests and reservations for reconciliation.
- Offline checks use node --test scripts/billing.test.mjs from the root and python -B -m unittest test_billing from cloud/sara.
