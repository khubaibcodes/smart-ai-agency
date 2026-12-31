# Sara Studio agency profitability

## Monthly close

With billing enabled, paid invoices appear against the invoice month. A new record suggests the paid amount as recurring revenue. Review it before saving. Existing entries retain their values and show a discrepancy warning if different. Usage is subject to [call sync limitations](sara-call-sync.md).

Sign in as the agency owner, open Profitability, and select the reporting month. Use one consistent accounting basis and convert all statements into USD before entering amounts. The roster includes disabled accounts so prior records can still be corrected. An empty record means unknown and is excluded from totals. Enter zeros explicitly for a known inactive month.

For each client, enter that month's recurring revenue and any setup fee billed in that month. Add the Retell charge, the Twilio charge and other direct costs. Check for bundled telephony so the same cost is counted only once. Allocate shared expenses consistently. The optional budget applies to the total of these three cost fields. Saving replaces that client's monthly figures. It never charges a customer, buys minutes or changes a provider limit.

Gross profit equals recurring revenue plus setup fees less direct costs. Margin divides gross profit by revenue and is undefined for zero revenue. It excludes unentered overhead, taxes and other expenses. A one-time fee can make a loss-making subscription look profitable in its first month. Compare recurring revenue alone with ongoing delivery costs before quoting renewals.

Use Review to filter for losses or budgets at least 80% spent. At 100% the dashboard marks the budget reached. Above 100% it marks an overrun. A blank budget disables threshold alerts for that client. Alerts are visual and depend on current manual entries. They do not poll provider invoices, send emails or enforce limits.

## Access and release

The app checks the portal owner on each finance request. The worker checks the live session, enabled owner and selected client against portal accounts. Amounts are encrypted together per owner, month and client. Account IDs, month, revision and update time are stored as metadata. Records persist beyond the callback retention period. Agree a financial retention policy and backup process before production.

The feature defaults off. A separately approved staging release requires the existing portal schema, cloud/sara/agency-ledger.sql, the worker switch SARA_AGENCY_LEDGER=yes and a web build with NEXT_PUBLIC_SARA_AGENCY_LEDGER=yes. Verify owner and ordinary client access, a disabled account, corrections, stale edits and month changes with fictional records. Disable the worker switch to block reads and writes, then rebuild without the public switch to remove the navigation entry. Preserve the ledger and encryption key for recovery.

## Offline checks

Run node --test scripts/agency.test.mjs from the project root and python -B -m unittest test_agency from cloud/sara. These use simulated sessions, an in-memory database and synthetic amounts. No provider account is required.
