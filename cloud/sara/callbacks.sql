-- Additive pilot migration. No phone data in indexed columns.
CREATE TABLE IF NOT EXISTS portal_callbacks (
 tenant TEXT NOT NULL,
 request_id TEXT NOT NULL,
 payload TEXT NOT NULL,
 created INTEGER NOT NULL,
 done INTEGER,
 PRIMARY KEY (tenant, request_id)
);
CREATE INDEX IF NOT EXISTS callbacks_pending ON portal_callbacks(tenant,done,created);
CREATE INDEX IF NOT EXISTS callbacks_expiry ON portal_callbacks(created);
