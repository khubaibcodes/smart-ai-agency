# Verification notes

## Built

- Feeling curve + peak recorded in `BRIEF.md`
- Signature move: `AgentTraceSignature` (RAG / Voice / Booking)
- Hero: five photographic planes in `public/images/hero-layers/`
- Theme ground `#0F0F14`
- All prior demos/services/CTAs retained on the homepage
- Extra routes `/services` `/about` `/voice-agents` redirect to home anchors

## Local

`npm run build` — passed after cinematic upgrade.

## Visual (manual)

Open `npm run dev` and check:

1. Hero open — headline readable over left vignette
2. Mid-scroll hero — layers separate at different rates
3. `#agent-trace` — packet travels; cards reveal
4. Mobile — hero stacks copy above scene; no horizontal overflow
5. `prefers-reduced-motion` — static layers, no pointer drift

## Limits

- Layer plates are photoreal JPGs composited with blend modes (not true alpha PNGs from Nano Banana). Swap in true cutouts later by replacing files in `public/images/hero-layers/`.
- Full Scrollcraft doctor/playwright contact sheet not run in this environment (ffmpeg/playwright optional).
