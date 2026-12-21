CREATE TABLE IF NOT EXISTS activity(
 day TEXT NOT NULL, industry TEXT NOT NULL, country TEXT NOT NULL, channel TEXT NOT NULL, event TEXT NOT NULL,
 n INTEGER NOT NULL DEFAULT 1, PRIMARY KEY(day,industry,country,channel,event)
);
CREATE TABLE IF NOT EXISTS editions(
 slug TEXT PRIMARY KEY, industry TEXT NOT NULL, market TEXT NOT NULL, title TEXT NOT NULL, article TEXT NOT NULL,
 social TEXT NOT NULL, created INTEGER NOT NULL, published INTEGER, revision INTEGER DEFAULT 1, notified INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS logs(name TEXT PRIMARY KEY, at INTEGER, state TEXT, message TEXT);
CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY,v TEXT);
CREATE TABLE IF NOT EXISTS search(day TEXT, country TEXT, page TEXT, clicks INTEGER, impressions INTEGER, PRIMARY KEY(day,country,page));
