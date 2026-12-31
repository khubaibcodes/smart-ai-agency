-- One-time migration after callbacks.sql. Outcomes expire with the parent record.
ALTER TABLE portal_callbacks ADD COLUMN outcome TEXT NOT NULL DEFAULT 'pending'
 CHECK(outcome IN ('pending','won','lost'));
ALTER TABLE portal_callbacks ADD COLUMN cents INTEGER;
ALTER TABLE portal_callbacks ADD COLUMN currency TEXT;
ALTER TABLE portal_callbacks ADD COLUMN version INTEGER NOT NULL DEFAULT 0;
CREATE INDEX callbacks_report ON portal_callbacks(tenant,created);
