CREATE TABLE IF NOT EXISTS first_wins(lead TEXT PRIMARY KEY,at INTEGER NOT NULL);
CREATE TRIGGER IF NOT EXISTS capture_won AFTER UPDATE OF stage ON leads
WHEN NEW.stage='won' AND OLD.stage IS NOT 'won'
BEGIN INSERT OR IGNORE INTO first_wins(lead,at) VALUES(NEW.id,unixepoch()); END;
CREATE TRIGGER IF NOT EXISTS capture_new_won AFTER INSERT ON leads
WHEN NEW.stage='won'
BEGIN INSERT OR IGNORE INTO first_wins(lead,at) VALUES(NEW.id,unixepoch()); END;
