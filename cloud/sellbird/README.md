# Sellbird consent matching

The private prospect dashboard is deployed independently from this Next.js site.
Apply matching.patch at the root of the local Smart AI Sales repository at
a6139df with git apply. The matching change is already present in 0f6dfd0.

From its cloud directory run node test-match.mjs and node test.mjs. Apply
matching.sql to the prospect D1 database before deploying the dashboard Worker.
It reads the existing Sara consent binding every five minutes. A tick checks
up to twelve addresses and resumes on the next tick. The dashboard also
offers Sync opt-ins under Automation. No new paid service is needed.

A confirmation without a separate marketing checkbox never enrolls a lead.
Match by case-insensitive exact address only. Existing notes are preserved.
New matches start in review. Duplicates and exclusions require review. Sending
remains subject to the live permission check, completed demo, exclusions,
qualification and explicit campaign approval. Test only with reserved .invalid
addresses or mailboxes you own.
