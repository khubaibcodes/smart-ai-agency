-- Run exactly once after portal.sql, before deploying the updated portal worker.
-- Existing reservations are preserved; a missing end is treated as a conservative 60 minutes.
ALTER TABLE portal_bookings ADD COLUMN end_slot INTEGER;
ALTER TABLE portal_bookings ADD COLUMN attempt TEXT;
ALTER TABLE portal_bookings ADD COLUMN calendar_key TEXT;
