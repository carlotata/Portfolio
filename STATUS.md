# STATUS.md

## Done
- **Editorial Warm Monochrome overhaul** across all pages, tokens (`styles/globals.css`), typography (Geist Sans + Geist Mono), and Emil Kowalski motion standards.
- **1:1 Three.js Curved Hallway Gallery** (`components/common/hallway-gallery-3d.tsx`): glossy procedural hospital floor, matte plaster walls, circular recessed ceiling downlights with subtle organic flicker, smooth dark-mode bulb warm-up, raycast walk-up + Detail Panel, cracking doorway portal on Home, and 360° infinite loop on full-screen `/projects`.
- **Fluid UI & Navigation**: Streamlined 4-page nav, `Search + ⌘K` Command Palette, full-height `100dvh` mobile curtain, View Transitions radial water-ripple theme toggle + Hero canvas ripple wake, GSAP `ScrollTrigger` on `/about`, and 52-week GitHub Contribution Heatmap.
- **Unified Editorial Contact Studio** (`/contact`) with Resend form, one-click Copy Email, socials, live `Cebu, PH` status, and monochrome OpenStreetMap.
- **Hardened Streaming AI Chatbot**: `x-goog-api-key` header, distributed Upstash Redis rate limiting (`@upstash/ratelimit` + `@upstash/redis` with automatic in-memory fallback), origin check, strict `history` validation, SSE token streaming, pure JSX rendering (zero `dangerouslySetInnerHTML`), and starter prompt chips.
- **17 Projects** populated in `constants/project.ts` with multi-screenshot modal support and fresh captures.

## Current State / Known Issues
- **Branch**: `main` (dev server running at `http://localhost:3000`).
- **Verification**: `npx tsc --noEmit`, `npm run lint` (0 errors, 6 pre-existing `@next/next/no-img-element` warnings), and `npm run build` all pass.
- **Env vars for production**: Set `GEMINI_API_KEY1..4`, `RESEND_API_KEY`, and optionally `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` on Vercel (in-memory rate limiting is used automatically if Upstash env vars are unset).

## Next 1–3 Steps
1. Push `main` to remote and deploy to Vercel, verifying production env vars (`GEMINI_API_KEY1..4`, `RESEND_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`).
2. Optional polish from visual QA: adjust bottom-right `Ask AI` FAB spacing on narrow viewports so it doesn't overlap the `/projects` `Inspect` button or footer text.
