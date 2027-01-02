# Sara appointment reliability (Phase 1)

## Booking lifecycle

- The reservation starts in `checking`. D1 atomically rejects overlapping time
  ranges for the tenant and duplicate call references.
- Checking reservations expire after 90 seconds. A unique attempt ID prevents an
  expired request from starting a calendar write or deleting a newer reservation.
- Sara checks Google free/busy while the short reservation is active. A conflict
  or read failure releases it. The database transition to `pending` must succeed
  before the calendar write is attempted.
- Google receives a deterministic event ID derived from the tenant and call ID.
  Definitive HTTP rejections release the reservation. Timeouts, ambiguous responses,
  and duplicate-ID responses trigger event retrieval. Only a confirmed event with
  the same ID, start and end can confirm the database row.
- An unresolved `pending` reservation stays blocked. A retry for the same call
  checks the existing event rather than inserting another one. The authenticated
  calendar preview also attempts to reconcile up to 10 pending reservations
  connected to the same Google credential. Staff see the remaining count and the first five affected times.
- Confirmed reservations continue blocking their time. Cancellation, rescheduling
  and automated handling of manual calendar edits are separate future features.

The Google Calendar identity check uses a keyed digest of the tenant's stored
refresh credential. A reconnect that changes that credential requires staff
review of earlier unresolved reservations. No caller names, phone numbers,
Google tokens or API keys are added to reservation storage.

## Verify in development

Run from the repository root:

```sh
node --test scripts/*.test.mjs tests/*.test.mjs
python -B -m unittest discover -s cloud/sara
npm run build
```

The automated tests use local SQLite and simulated provider responses. They do
not connect paid telephony, send messages or create real Google appointments.

## Staged release

1. Use an isolated worker, D1 database and test Google calendar. For a new
   database, apply the existing schema files including `portal.sql`.
2. Back up an existing D1 database. Inspect `PRAGMA table_info(portal_bookings)`
   and apply `cloud/sara/portal_booking_reliability.sql` exactly once if
   its three columns are absent. Existing rows retain their references and
   status. Legacy reservations with an unknown duration block 60 minutes until
   they are reviewed or pass. The migration is deliberately separate from the
   original schema.
3. Deploy the updated worker after the migration, then deploy the Next.js app.
   Do not deploy the new web app against the old worker. It will fail closed.
4. In a dedicated test workspace, enable booking, connect an isolated calendar
   and sync the Retell agent to pick up the revised tool instructions and
   timeouts. Verify the Retell and hosting request duration settings.
5. Check availability, place a test reservation, repeat the same call reference,
   simulate a provider failure, inspect the calendar, and confirm only one event
   exists. Verify that calendar preview reports unresolved reservations.
6. Roll out to production only after the staging checks and provider acceptance.
   Do not enable paid phone routing as part of a database migration.

During worker-first rollout, the previous portal's legacy reserve/finish
operations still work and cannot modify new reservations. Legacy holds block a
conservative 60-minute range. Rollback of the website can keep the additive
database columns and current worker.

## Unconfirmed reservation review

Staff should confirm the exact appointment in the linked Google Calendar and
check that it matches the caller before promising a booking. Do not blindly
delete aged pending rows. Google may have accepted a write after the response
was lost. For a reservation that cannot be reconciled by retry or calendar
preview, an authorized operator should inspect the tenant's reservation by
opaque event ID (`ref`) and verify the event with Google. Only release a pending
row after confirming no event was created and no in-flight request remains.
The legacy scheduled cleanup continues to remove records for slots more than
seven days in the past.

Each business should use a dedicated calendar. Google Calendar does not expose
an atomic transaction with D1: a manual calendar edit or another system writing
to that calendar can still race with our free/busy check.
