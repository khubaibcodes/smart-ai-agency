CREATE TABLE IF NOT EXISTS portal_accounts (
 id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, enabled INTEGER NOT NULL DEFAULT 1,
 revision INTEGER NOT NULL DEFAULT 0, config TEXT, otp TEXT, expires INTEGER, attempts INTEGER DEFAULT 0,
 session TEXT, until_ts INTEGER
);
INSERT OR IGNORE INTO portal_accounts(id,email) VALUES(lower(hex(randomblob(16))),'smrtaisolutions@gmail.com');
CREATE TABLE IF NOT EXISTS portal_bookings (
 tenant TEXT NOT NULL, slot INTEGER NOT NULL, ref TEXT NOT NULL, state TEXT NOT NULL,
 created INTEGER NOT NULL, PRIMARY KEY(tenant,slot), UNIQUE(tenant,ref)
);
