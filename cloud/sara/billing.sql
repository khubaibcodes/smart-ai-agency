-- One-time migration after voice-attempts.sql and subscriptions.sql.
CREATE TABLE IF NOT EXISTS portal_invoices (
 invoice TEXT PRIMARY KEY,
 tenant TEXT NOT NULL REFERENCES portal_accounts(id),
 customer TEXT NOT NULL,
 month TEXT NOT NULL,
 plan TEXT NOT NULL,
 minutes INTEGER NOT NULL,
 amount INTEGER NOT NULL CHECK(amount>=0),
 issued INTEGER NOT NULL,
 due INTEGER NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('Due','Review','Retry','Paid')),
 digest TEXT,
 paid INTEGER,
 revision INTEGER NOT NULL DEFAULT 1,
 UNIQUE(tenant,month)
);
CREATE UNIQUE INDEX IF NOT EXISTS billing_reference ON portal_invoices(digest) WHERE state='Paid';
CREATE INDEX IF NOT EXISTS billing_period ON portal_invoices(month,issued);
ALTER TABLE portal_voice_attempts ADD COLUMN hold_cents INTEGER;
