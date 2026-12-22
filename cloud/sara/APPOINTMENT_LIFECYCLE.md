# Sara phases 4–6: appointment lifecycle, confirmations, usage

## Deployment order — isolated staging first

1. Finish phases 1–3 and apply the existing portal schema and
   `portal_booking_reliability.sql`.
2. Apply `portal_booking_changes.sql` to the **staging** D1 database before
   deploying the new worker. It creates only new tables, indexes and a trigger.
   Back up D1, inspect the schema, and verify the database binding.
3. Deploy the rebuilt worker and then the corresponding web app in staging.
   Do not deploy these changes to a production database or portal until reviewed.
4. Keep `SARA_ALLOW_PHONE`, `SARA_ALLOW_WEB_TEST` and
   `SARA_ALLOW_NOTIFICATIONS` disabled until the owner agrees to isolated
   provider test costs. Use separate test agents, numbers and calendars.
5. Run `npm run test:sara`, `python cloud/sara/test_flow.py`,
   `npx tsc --noEmit` and the Node 22 production build.

## Phase 4
Staff can list upcoming confirmed bookings, cancel and reschedule existing
events. The tenant is derived from the session. IDs are opaque and Google
credentials stay encrypted on the server. The original calendar key and exact
event ID/timestamps must match. Google writes carry If-Match; target intervals
must satisfy configured hours and duration and pass both the atomic local
reservation and live free/busy check. A pending reschedule blocks both times.
An ambiguous result never automatically reissues the write; staff can recheck
the original requested action. A cancelled reference cannot recreate a booking
on a repeated phone tool request. Existing calendar attendees may receive
standard Google updates when staff explicitly approves the change.

Limitations: caller self-service cancellation/rescheduling is intentionally
not enabled; it requires a verified callback or another customer authentication
mechanism. A provider change made outside Sara is flagged for manual review.
A permanent unresolved hold requires a documented manual reconciliation
procedure with the real calendar and D1 administrator; don't manually delete
holds without verifying the provider.

## Phase 5
Staff previews a confirmation for an exact, verified upcoming event. The
deployment opt-in `SARA_ALLOW_NOTIFICATIONS=yes`, explicit recipient consent,
and charge acknowledgement are mandatory for live sends. Email uses a standard
Google Calendar invitation to a staff-verified address; SMS uses the booked
callback number from the event, a previously verified Twilio sender, and
one-time staff-supplied credentials. SMS capability is checked before sending.
No customer email or message content is stored in D1. Twilio credentials are
not persisted. One attempt per appointment slot and channel is allowed after
an accepted or unknown result. A definite rejection releases the attempt for
retry. Provider acceptance is not delivery. For an ambiguous result, check the
provider dashboard rather than sending again. Do not enable automated outreach.
This release does not collect message consent from voice callers, send reminders,
or implement delivery receipts; staff must obtain and verify consent separately.

## Phase 6
Read-only 7- or 30-day reports paginate current-agent calls (at most 500;
incomplete reports are labelled). Phone/web counts, statuses, known duration,
reported Retell cost in cents and missing data are separated. Booking and
notification counts are tenant-scoped. The optional service rate is entered
locally in USD/minute and calculates a draft duration-based charge. No prices
are automatically set, no invoices or payment instruments are created, and no
payments are collected. The draft includes all retrieved call types and excludes
other provider fees, taxes, base subscriptions and discounts. Provider invoices
remain the source of truth.

## Real staging acceptance tests still required

- Call the assigned test phone number and book a disposable event; verify audio,
  exact caller intent, availability, event ID/time and call status.
- Reschedule and cancel that event, check the original/target holds, and verify
  calendar attendee updates using only controlled test addresses.
- With consent and approved charges, send one SMS to an owned test phone and
  one calendar invitation to an owned test email; verify provider logs and
  actual receipt. Inspect retry and ambiguity behavior without sending duplicates.
- Compare the usage report against the test-agent provider dashboard. Verify UI
  functionality on desktop and mobile; inspect the migration and rollback plan.

Automated tests simulate external network providers. They do not prove actual
call audio, phone routing, OAuth permissions, SMS deliverability or email delivery.
