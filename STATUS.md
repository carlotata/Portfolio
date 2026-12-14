# STATUS.md

## Done
- **Editorial Warm Monochrome overhaul** across all pages, tokens (`styles/globals.css`), typography (Geist Sans + Geist Mono), and Emil Kowalski motion standards.
- **1:1 Three.js Curved Hallway Gallery** (`components/common/hallway-gallery-3d.tsx`) + **3D Curved Tech Mosaic Wall** (`components/common/tech-mosaic-wall-3d.tsx`):
  - Fixed homepage infinite scroll-trapping: `TechMosaicWall3D` now uses passive scroll-velocity momentum (no blocking `wheel` `preventDefault`), and `HallwayGallery3D` releases `wheel` at start/end boundaries on the homepage (`!isClosedRing`) while keeping 360° infinite loop on `/projects`.
  - Framed homepage `ProjectShowcase` to `max-w-5xl` with responsive bottom HUD (`whitespace-nowrap shrink-0` so `02 / 04` never wraps on mobile).
- **Minimalist Liquid Glass Navigation & Mobile Polish**:
  - 1:1 `liveness.cloud` scroll morph (`scrollY > 20`, `h-16 md:h-18` → `h-14`, `max-w-5xl`, Liquid Glass `bg-background/55 backdrop-blur-md backdrop-saturate-150`), containerless custom Sun/Crescent Moon toggle before `Contact`, removed header search button (`⌘K` remains global), and smooth scroll-to-top on Home/Name clicks in both Header & Footer.
  - Cleaned `MobileMenu` editorial curtain to show only `Home`, `About`, `Projects`, and `Contact`, with containerless burger/close icons.
  - Added global mobile-native rules in `styles/globals.css` (`-webkit-tap-highlight-color: transparent`, `touch-action: manipulation`, `overflow-x: clip`, `16px` mobile inputs to prevent iOS Safari zoom).
- **About, Contact & Footer Polish**:
  - Restored official GitHub contribution green color scheme (light & dark) and added smooth horizontal auto-pan on overflow in `GithubContributions`.
  - Replaced broken/monochrome OpenStreetMap with full-color Google Maps embed + `Open ↗` link in `/contact` and `Location`.
  - Unified unboxed status lines across Hero, About, Contact, and `ContactSection`, and added smooth fading gradient dividers between sections on Home and `/projects`.
  - Upgraded Footer live clock to tick every second (`HH:MM:SS PHT (GMT+8)`) with `tabular-nums` and updated copyright to `© 2026 John Carl Aviso. All rights reserved.`

## Current State / Known Issues
- **Branch**: `main`.
- **Verification**: `npx tsc --noEmit` and `npm run lint` pass with 0 errors (4 pre-existing `@next/next/no-img-element` warnings).
- **Env vars for production**: Set `GEMINI_API_KEY1..4`, `RESEND_API_KEY`, and optionally `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` on Vercel.

## Next 1–3 Steps
1. Optimize the homepage portal transition (`HallwayGallery3D` → `/projects`) with `router.prefetch("/projects")` and a GPU-composited opacity crossfade.
2. Deploy `main` to Vercel and verify production env vars and live mobile responsiveness on real hardware.
3. Optional: migrate the 4 remaining `<img>` tags (`hallway-gallery-3d`, `modalproject`, `heroimage`, `projectcard`) to `next/image` to clear ESLint warnings.
