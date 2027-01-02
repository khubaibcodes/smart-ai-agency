-- One-time migration after portal.sql. Existing workspaces remain self-managed.
ALTER TABLE portal_accounts ADD COLUMN client_label TEXT;
ALTER TABLE portal_accounts ADD COLUMN managed_org TEXT;
ALTER TABLE portal_accounts ADD COLUMN managed_checked INTEGER;
CREATE UNIQUE INDEX one_client_per_retell_org ON portal_accounts(managed_org)
 WHERE managed_org IS NOT NULL;
