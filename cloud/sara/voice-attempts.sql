-- Apply separately before enabling browser tests. A reservation is never refunded.
CREATE TABLE IF NOT EXISTS portal_voice_attempts (
    utc_day INTEGER PRIMARY KEY,
    approval TEXT NOT NULL UNIQUE,
    tenant TEXT NOT NULL,
    created INTEGER NOT NULL
);
