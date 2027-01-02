-- Apply once after callbacks.sql. Older callbacks deliberately stay silent.
CREATE TABLE portal_callback_mail (
 tenant TEXT NOT NULL, request_id TEXT NOT NULL,
 stage TEXT NOT NULL CHECK(stage IN ('new','reminder')),
 state TEXT NOT NULL DEFAULT 'queued' CHECK(state IN ('queued','sending','sent','failed','review')),
 attempts INTEGER NOT NULL DEFAULT 0, due INTEGER NOT NULL,
 PRIMARY KEY(tenant,request_id,stage)
);
CREATE INDEX callback_mail_due ON portal_callback_mail(tenant,state,due);
ALTER TABLE portal_callbacks ADD COLUMN alert_due INTEGER;
CREATE TRIGGER callback_mail_insert AFTER INSERT ON portal_callbacks
WHEN NEW.alert_due IS NOT NULL
BEGIN
 INSERT INTO portal_callback_mail(tenant,request_id,stage,due) VALUES
 (NEW.tenant,NEW.request_id,'new',NEW.created),
 (NEW.tenant,NEW.request_id,'reminder',NEW.alert_due);
END;
CREATE TRIGGER callback_mail_close AFTER UPDATE OF done ON portal_callbacks
WHEN NEW.done IS NOT NULL
BEGIN
 DELETE FROM portal_callback_mail WHERE tenant=NEW.tenant AND request_id=NEW.request_id;
END;
CREATE TRIGGER callback_mail_delete AFTER DELETE ON portal_callbacks
BEGIN
 DELETE FROM portal_callback_mail WHERE tenant=OLD.tenant AND request_id=OLD.request_id;
END;
