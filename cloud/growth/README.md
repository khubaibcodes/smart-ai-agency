# Sellbird Growth

The public Worker receives aggregate activity and serves approved guides. Deploy from this folder with Wrangler after applying schema.sql to the sara-growth D1 database.

From the website root run `python -X utf8 cloud/growth/integrate.py PATH_TO_PRIVATE_SELLBIRD_CLOUD`. Review the diff, run the private Worker tests and deploy from that directory. Keep the dashboard key and GSC_AUTH in private storage. Retain both public verification files.

The private Worker uses the existing five-minute trigger. UTC jobs prepare drafts Monday and Thursday at 01:25, rank guides daily at 02:35, fetch Search Console at 03:25 and check pending IndexNow submissions every six hours at minute 55.

Scheduled articles enter review at 01:30 UTC. Unprocessed drafts retry hourly through 04:30. Format, sensitive content and similarity checks run before the AI editor. Only an exact PASS can publish the unchanged revision. A hold, edit or manual withdrawal removes the article from automatic review. Extra drafts require the review button. Check results or pause publication in Growth. Instagram Reel scripts and captions stay in Sellbird. There are no social API calls.

Run `node cloud/growth/editor.test.mjs` with Node 22.19 or later to exercise publication controls locally.

Counts include repeat events and tests. Privacy preferences can suppress view events. Guide ranking requires at least 50 views and 3 verified marketing opt-ins over 30 days. It never authorizes email or changes campaign state.
