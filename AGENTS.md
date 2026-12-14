# AGENTS.md — portfolio3c

## Overview
Personal portfolio for **John Carl Aviso** (4th-year graduating BSIT Frontend & UI/UX Developer) built in an **Editorial Warm Monochrome** aesthetic.
Stack: **Next.js 16.1.6** (App Router, Turbopack), **React 19**, **TypeScript 5 (strict)**, **Tailwind CSS v4**, **Framer Motion**, **GSAP + ScrollTrigger**, **Three.js**, **next-themes**, **Resend**, and **Gemini SSE streaming**.

## Commands
- `npm install` — Install dependencies
- `npm run dev` — Start local dev server (`http://localhost:3000`)
- `npm run build` — Production build + TypeScript check
- `npm run start` — Serve production build
- `npm run lint` — Run ESLint 9 flat config (`eslint-config-next/core-web-vitals` + `typescript`)
- `npx tsc --noEmit` — Standalone TypeScript typecheck

## Directory Map
- `app/(guest)/` — Public routes (`/`, `/about`, `/projects`, `/contact`, `/blog/*`) and `/api/openrouter` Gemini SSE endpoint
- `app/admin/` — Admin placeholder route (outside guest chrome)
- `components/common/` — Shared chrome & 3D galleries (`guest-chrome`, `header-nav`, `mobilemenu`, `footer`, `command-palette`, `hallway-gallery-3d`, `hallway-skeleton`, `tech-mosaic-wall-3d`, `projectshowcase`, `modalproject`, `section-ambient-bg`)
- `components/features/` — Route-scoped sections (`homepage/`, `about/`, `projects/`, `contact/`, `blog/`)
- `components/ui/` — Reusable primitives (`button`, `theme-toggle`, `aichatwidget`, `input`, `badge`, etc.)
- `components/provider/` — `theme-provider` (`next-themes` + `MotionConfig reducedMotion="user"`) and `actions/sendemail.ts` (Resend)
- `constants/` — `project.ts` (17 projects), `portfolio-data.json` (public AI chat knowledge), `blog.ts`
- `styles/globals.css` — Editorial Warm Monochrome CSS tokens (`:root` / `.dark`), `--ease-out`, View Transitions reset, reduced-motion rules
- `public/projectscreenshot/` — Project preview images; `public/additionals/` — portraits & Resume PDF

## Hard Rules & Gotchas
- **Design tokens only**: Use semantic tokens (`bg-background`, `bg-card`, `bg-secondary`, `text-foreground`, `text-muted-foreground`, `border-border`). Never add `shadow-2xl`, `backdrop-blur-xl`, `border-2`, or hardcoded page background hexes.
- **Motion discipline**: Never use `transition-all` or `scale(0)`. Keep UI transitions `<=250ms` with `cubic-bezier(0.23, 1, 0.32, 1)`, add `active:scale-[0.97]` press feedback, gate hover motion for fine pointers, and honor `prefers-reduced-motion`.
- **Three.js / Canvas 60fps**: `hallway-gallery-3d.tsx` and `tech-mosaic-wall-3d.tsx` must be lazy-loaded via `next/dynamic(..., { ssr: false })`, pause `requestAnimationFrame` via `IntersectionObserver` when offscreen, cap DPR at `<=1.5`, and allocate zero objects inside `animate()`.
- **Scroll hygiene**: Never trap vertical page scroll with unconditional `wheel` `e.preventDefault()` on homepage 3D sections (`TechMosaicWall3D` uses passive scroll velocity; `HallwayGallery3D` releases wheel at `t <= 0` and `t >= maxT` when `!isClosedRing`).
- **Chatbot security**: Never use `dangerouslySetInnerHTML` in `aichatwidget.tsx`. Pass Gemini keys via `x-goog-api-key` header (never URL query), validate `history` shape/length, and keep `constants/portfolio-data.json` strictly public-only.
- **Navigation scope**: Primary nav (Header, Mobile Curtain, Footer, `⌘K`) exposes 4 core pages (`Home`, `About`, `Projects`, `Contact`). `/projects` hides global Navbar & Footer via `GuestChrome`.
- **Git & deploy**: Always run `npx tsc --noEmit` and `npm run lint` (0 errors) and ask the user before committing or deploying.

## Pointers
- Current progress & known issues: [STATUS.md](STATUS.md)
- Add a new portfolio project workflow: [.agents/skills/add-project/SKILL.md](.agents/skills/add-project/SKILL.md)
- Public AI knowledge base: [constants/portfolio-data.json](constants/portfolio-data.json)
