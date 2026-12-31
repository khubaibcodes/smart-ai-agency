-- Apply after managed-clients.sql, portal.sql and callbacks.sql.
CREATE TABLE IF NOT EXISTS portal_call_usage (
 tenant TEXT NOT NULL, ref TEXT NOT NULL, started INTEGER NOT NULL,
 duration INTEGER, micros INTEGER, cost_rank INTEGER NOT NULL,
 details TEXT, callback_id TEXT, booked INTEGER, updated INTEGER NOT NULL,
 PRIMARY KEY(tenant,ref)
);
CREATE INDEX IF NOT EXISTS call_usage_recent ON portal_call_usage(tenant,started DESC);
CREATE INDEX IF NOT EXISTS call_usage_month ON portal_call_usage(started);
