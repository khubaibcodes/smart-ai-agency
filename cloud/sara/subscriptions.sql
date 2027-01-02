-- Additive. Requires portal.sql, managed-clients.sql and call-sync.sql.
CREATE TABLE IF NOT EXISTS portal_subscriptions (
 tenant TEXT PRIMARY KEY REFERENCES portal_accounts(id),
 plan TEXT NOT NULL CHECK(plan IN ('Starter','Growth','Pro')),
 status TEXT NOT NULL CHECK(status IN ('Active','Paused','Cancelled')),
 fee INTEGER NOT NULL CHECK(fee BETWEEN 0 AND 99999999),
 minutes INTEGER NOT NULL CHECK(minutes BETWEEN 1 AND 100000),
 budget INTEGER NOT NULL CHECK(budget BETWEEN 0 AND 99999999),
 revision INTEGER NOT NULL, updated INTEGER NOT NULL
);
