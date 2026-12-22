-- Additive phase 4 migration; apply after portal_booking_reliability.sql.
CREATE TABLE IF NOT EXISTS portal_booking_changes (
 tenant TEXT NOT NULL, ref TEXT NOT NULL, attempt TEXT NOT NULL,
 action TEXT NOT NULL CHECK(action IN ('cancel','reschedule')),
 state TEXT NOT NULL CHECK(state IN ('checking','pending','done')),
 old_slot INTEGER NOT NULL, new_slot INTEGER, end_slot INTEGER,
 created INTEGER NOT NULL, PRIMARY KEY(tenant,ref,attempt)
);
CREATE UNIQUE INDEX IF NOT EXISTS portal_booking_active_change
 ON portal_booking_changes(tenant,ref) WHERE state IN ('checking','pending');
CREATE INDEX IF NOT EXISTS portal_booking_change_range
 ON portal_booking_changes(tenant,new_slot,end_slot,state);
-- One SQLite statement commits both the change record and original reservation.
CREATE TRIGGER IF NOT EXISTS portal_booking_change_commit
 AFTER UPDATE OF state ON portal_booking_changes
 WHEN OLD.state='pending' AND NEW.state='done'
 BEGIN
   UPDATE portal_bookings SET slot=NEW.new_slot,end_slot=NEW.end_slot
     WHERE tenant=NEW.tenant AND ref=NEW.ref AND slot=NEW.old_slot AND NEW.action='reschedule';
   DELETE FROM portal_bookings
     WHERE tenant=NEW.tenant AND ref=NEW.ref AND slot=NEW.old_slot AND NEW.action='cancel';
 END;
-- A pending confirmation cannot be sent again after an ambiguous provider response.
CREATE TABLE IF NOT EXISTS portal_booking_notifications (
 tenant TEXT NOT NULL, ref TEXT NOT NULL, slot INTEGER NOT NULL,
 channel TEXT NOT NULL CHECK(channel IN ('email','sms')),
 attempt TEXT NOT NULL, state TEXT NOT NULL CHECK(state IN ('pending','accepted','review')),
 created INTEGER NOT NULL, PRIMARY KEY(tenant,ref,slot,channel)
);
