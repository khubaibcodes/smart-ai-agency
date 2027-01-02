# CLAUDE.md

Guidance for Claude Code when working in this repository.

---

## Project Overview

**Smart AI Agency** — Professional AI agency marketing site and lead capture platform.

Services marketed: RAG Agents, Voice AI, n8n Automation, Claude AI, SharePoint Integration, Custom Agents, AI Consulting.

**Stack:** Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui (Radix)

The original static HTML site is archived in `legacy/` for reference.

---

## File Structure

See `Smart-AI-Agency.md` for full structure and content data model.

Key rules:
- All business content lives in `lib/constants/` — never duplicate in components
- Marketing pages under `app/(marketing)/`
- shadcn UI primitives in `components/ui/`
- Page sections in `components/sections/`
- Contact form submits to `/api/contact` (server-side Supabase)

---

## Development Standards

- Match existing Tailwind + shadcn patterns before adding new abstractions
- The public site looks like a phone message pad: cobalt, white, ink and one
  pink slip, with square corners, punched holes and tick boxes. Colors are
  `--brand-primary`, `--home-ink`, `--slip`, `--slip-deep` and `--slip-ink` in
  `app/globals.css`. Pink means a note or the offer, so don't use it as plain
  decoration. No gradients, glows or rounded cards on public pages
- Use Lucide icons (brand icons like LinkedIn: inline SVG if not in Lucide)
- Per-page SEO via `createPageMetadata()` from `lib/seo.ts`
- Never hardcode Supabase keys in client code — use server env vars only
- Update `Smart-AI-Agency.md` after major milestones

**Copy rules**

- Write for a business owner, not an engineer. Outcome first, mechanism second:
  lead with what it saves them, then explain how it works as supporting proof
- **Never hardcode a model version string** (`claude-sonnet-x-y`, "200K context",
  "GPT-4"). They go stale within months. Say "Anthropic's most advanced models"
  and keep it in `lib/constants/`, not in JSX
- Avoid unqualified absolutes ("never hallucinates", "100% accurate")
- Sara has three plans, all in `lib/constants/pricing.ts`. Don't type the
  numbers anywhere else. The offer (a percentage off for the first customers)
  must stay real: charge the standard price afterwards, and take the offer down
  when its places are gone
- The home page film (`promoVideo.ts`) must match what Sara does today. Update
  its transcript with it. The older `sara-promo` film says she books jobs, so
  don't link it
- **Only say what Sara does today.** `SARA_SCOPE` in `content.ts` lists it. She
  takes details and the owner rings back. She doesn't book, text, transfer or
  change appointments yet, so no page, sample or schema may say she does. Move
  an item to `now` only after it passes a real test call
- Sara says she's an AI assistant at the start of a call. Every greeting comes
  from `greeting()` in `lib/sara-demo.ts`
- Plain and humble. We're a new, two-person team with no customer stories yet,
  and the site says so. No "worldwide", "never miss" or "best"
- **Never publish a client story we cannot evidence.** Stories use the `Story`
  type, where `verified` is required; unverified ones render an "awaiting
  sign-off" marker and must keep their `after` line qualitative. Numbers stay
  inside the client's quoted words, never asserted as our finding
- Positioning: one system doing several jobs, not a menu of separate products.
  Copy sounds like hiring help, not deploying software
- **Every market statistic carries its source on screen.** Use the `CitedStat`
  type, which makes `source` required and separates published `research` from
  industry `estimate` — the UI labels estimates so they can't pass as findings.
  Never present a third-party figure as our own research

**Motion rules**

- Every decorative animation collapses under `prefers-reduced-motion`
- Pointer-driven effects gated on `(hover: hover) and (pointer: fine)` so touch
  devices never arm them and `:hover` can't stick after a tap
- Canvas/WebGL work is gated on in-view + tab visibility, and always has a
  static fallback (see `ShaderField`)
- Interactive elements keep a 44px minimum touch target
- At most one attention-competing animation per viewport. Motion should explain
  something real (a call flow, a pipeline, a booking) — decorative movement that
  represents nothing gets cut
- Each new section needs its own layout idea, not another card grid
- **Never let an animation own the only copy of a value.** Render the real
  content server-side and animate on top of it: a count-up that writes the
  number itself leaves zeros in the HTML for crawlers, reduced-motion visitors
  and any failed JS load (see `AnimatedStat`)

---

## Key Business Context

- Target clients: international companies + local SMBs wanting AI automation
- Owner: **Khubab**
- Contact email: `smrtaisolutions@gmail.com`
- Domain: set via `NEXT_PUBLIC_SITE_URL` (see `lib/site-url.ts`). Never hardcode
  a domain — that one value feeds `metadataBase`, every canonical, `og:url`,
  the sitemap, robots.txt, llms.txt and the JSON-LD graph. Unset, it falls back
  to the Vercel production URL and then `smart-ai-agency.vercel.app`
- Location: Pakistan (the founder is in Lahore). No office anywhere else. "New
  Zealand" on the site describes customers, or the WhatsApp number, never the team
- Free-call times are Pakistan windows, shown in the visitor's own time zone
  (`lib/meeting-times.ts`)
- Lead service: Sara, the AI receptionist, for small service businesses.
  Websites and automations get one line, "Ask us"

---

## Commands

```bash
npm run dev
npm run build
npm run lint
```
