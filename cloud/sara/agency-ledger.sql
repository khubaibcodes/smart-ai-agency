-- Owner-only monthly records. Monetary amounts are sealed by the portal API.
CREATE TABLE IF NOT EXISTS portal_agency_ledger (
  owner_id TEXT NOT NULL,
  month TEXT NOT NULL,
  client_id TEXT NOT NULL,
  payload TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK(revision>0),
  updated INTEGER NOT NULL,
  PRIMARY KEY(owner_id,month,client_id)
);
