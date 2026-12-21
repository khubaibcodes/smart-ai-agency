# Sellbird Growth

The public Worker receives aggregate activity and serves approved guides. Deploy from this folder with Wrangler after applying schema.sql to the sara-growth D1 database.

From the website root run `python -X utf8 cloud/growth/integrate.py PATH_TO_PRIVATE_SELLBIRD_CLOUD`. Review the diff, run the private Worker tests and deploy from that directory. Keep the dashboard key and GSC_AUTH in private storage. Retain both public verification files.

The private Worker uses the existing five-minute trigger. UTC jobs prepare drafts Monday and Thursday at 01:25, rank guides daily at 02:35, fetch Search Console at 03:25 and check pending IndexNow submissions every six hours at minute 55.

Scheduled articles enter review at 01:30 UTC. Unprocessed drafts retry hourly through 04:30. Format, sensitive content and similarity checks run before the AI editor. Only an exact PASS can publish the unchanged revision. A hold, edit or manual withdrawal removes the article from automatic review. Extra drafts require the review button. Check results or pause publication in Growth. Instagram Reel scripts and captions stay in Sellbird. There are no social API calls.

Run `node cloud/growth/editor.test.mjs` with Node 22.19 or later to exercise publication controls locally.

Counts include repeat events and tests. Privacy preferences can suppress view events. Guide ranking requires at least 50 views and 3 verified marketing opt-ins over 30 days. It never authorizes email or changes campaign state.

## Verified subscriber automation

Apply acquisition.sql to sellbird-prospects once before deploying the dashboard. Run the integration script, then run node test-acquisition.mjs, node test.mjs and node test-match.mjs in the private Worker directory. Deploy the Sara confirmation Worker before publishing the updated form. In Growth, enable verified follow-ups after checking inbox sync and the campaign queue.

The new form records sara-2 and a priority. Marketing requires a separate selection and affirmative confirmation, a recent unique match and a successful demo send. Enrollment prepends two controlled drafts to the record. Older records, ambiguous matches and full draft lists stay out of automatic enrollment. No opt-in comes from opening a demo link. A first send waits at least 24 hours, and a second waits at least four days. Campaigns use weekday hours 09:00–17:00 in the browser time zone captured at signup. Replies, withdrawals and edits stop the sequence. All confirmations, demos and campaigns share 20 reservations per rolling day. The campaign pause control leaves requested confirmations and demos running.

Use the personalised demo link inside a record only where sharing is appropriate. The business name is in the URL fragment and visible to anyone who has the link. The industry page reads it locally. Analytics report aggregate landing views, confirmation events, Gmail-accepted sends and first Won transitions from installation onward.
