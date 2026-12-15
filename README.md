# John Carl Aviso — Personal Portfolio

> **Editorial Warm Monochrome** portfolio for **John Carl Aviso**, a 4th-year graduating BSIT Frontend & UI/UX Developer from Cebu City, Philippines. Engineered with Next.js 16, Three.js WebGL, Framer Motion, and a streaming Gemini AI assistant.

**[Live Site](https://portfoliocarlaviso.vercel.app)** · **[GitHub](https://github.com/carlotata)** · **[Contact](https://portfoliocarlaviso.vercel.app/contact)**

---

## Design Philosophy

Built around an **Editorial Warm Monochrome** system — warm off-white paper (`#F9F9F7`) and deep charcoal ink (`#111110`) in light mode, inverted to obsidian (`#0C0C0C`) and warm ivory (`#F2F2EF`) in dark mode.

- **Semantic Tokens Only**: Strict hairline borders (`#E4E3DE` / `#232321`), zero heavy drop shadows, and restrained contrast so typography and interactive 3D work take center stage.
- **Tactile Motion Discipline**: Crisp `cubic-bezier(0.23, 1, 0.32, 1)` ease-out transitions (`<= 250ms`), subtle `active:scale-[0.97]` press feedback, fine-pointer hover gating, and full `prefers-reduced-motion` support.
- **60fps WebGL Discipline**: Every Three.js canvas is lazy-loaded (`next/dynamic`, `ssr: false`), pauses `requestAnimationFrame` offscreen via `IntersectionObserver`, caps DPR at `<= 1.5`, and never traps vertical page scroll.

---

## Experience & Pages

| Route | Purpose |
| :--- | :--- |
| `/` | Editorial hero with GPU particle-to-portrait morph, 3D Curved Hallway Project Showcase, 3D Tech Stack Mosaic Wall, and quick-contact section |
| `/about` | Biography, education & experience timeline, live GitHub contributions graph, tech stack, and downloadable CV |
| `/projects` | Full-bleed 3D Curved Hallway Gallery (360° infinite loop) and paginated Grid archive of 17 projects with extended descriptions and screenshot modals |
| `/contact` | Direct message form with curated subject pills, sequential validation, SHA-256 Proof-of-Work CAPTCHA, quick-contact links, and Cebu City map |
| `/blog` | Editorial blog archive with category and date filtering |

---

## Architecture & Security Highlights

```mermaid
flowchart LR
   U["Visitor Browser"] -->|"SSE Stream /api/chat"| C["Mini-RAG + Injection Guard"]
   C -->|"thinkingBudget: 0 (~1s TTFT)"| G["Gemini 2.5 Flash Lite"]
   U -->|"Server Action sendEmail()"| S["SHA-256 PoW + Honeypot + Rate Limit"]
   S -->|"Sanitized Plain Text"| R["Resend Email Delivery"]
```

- **Session Onboarding Preloader**: Minimalist monochrome curtain that preloads critical hero/showcase assets and warms up lazy 3D chunks once per session.
- **AI Portfolio Assistant (`/api/chat`)**:
  - Streams responses via **Gemini 2.5 Flash Lite** (`thinkingConfig: { thinkingBudget: 0 }`) with zero-latency in-memory mini-RAG context selection.
  - Hardened against prompt injection and XSS payloads, with 2.5s burst cooldowns and Upstash Redis / in-memory rate limiting (`10 req/min`).
- **Hardened Contact Pipeline**:
  - Curated **Project / Subject** choice grid, one-by-one inline validation with auto-focus, and input preservation on validation error.
  - Cryptographic **SHA-256 Proof-of-Work** "I'm not a robot" verification (server-verified), hidden honeypot, Origin/Host verification, HTML/script injection blocking, and IP rate limiting (`3 messages / 10 min` + `30s` cooldown).
- **Mobile-Native Craft**: Scroll-locked View Transitions theme ripple, smooth burger-to-X editorial curtain, full-width mobile contact forms, and `⌘K` global command palette.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router, Turbopack), React 19, TypeScript 5 (strict) |
| **Styling & Type** | Tailwind CSS v4, `tw-animate-css`, Geist Sans & Geist Mono |
| **3D & Motion** | Three.js, Framer Motion, GSAP |
| **UI & Theming** | Radix UI, shadcn/ui, Lucide React, `next-themes` |
| **AI & Infra** | Google Gemini API (SSE Streaming), Upstash Redis (`@upstash/ratelimit`), Resend, Vercel Analytics |

---

## Local Development

### Prerequisites

- **Node.js** v18+
- **Resend** API key (`RESEND_API_KEY`)
- **Google Gemini** API key(s) (`GEMINI_API_KEY1`, `GEMINI_API_KEY2`)
- *(Optional)* **Upstash Redis** (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`) for distributed rate limiting

### Run Locally

```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

### Verification Commands

```bash
npx tsc --noEmit   # TypeScript strict check
npm run lint       # ESLint 9 flat config
npm run build      # Production build
```

---

## Deployment

Hosted on **Vercel** at [portfoliocarlaviso.vercel.app](https://portfoliocarlaviso.vercel.app).

1. Import the repository at [vercel.com/new](https://vercel.com/new).
2. Add `RESEND_API_KEY`, `GEMINI_API_KEY1`, `GEMINI_API_KEY2` (and optional Upstash keys) in **Settings → Environment Variables**.
3. Push to `main` — Vercel builds and deploys automatically.

---

## Contact

**John Carl Aviso** — Designer & Developer · Cebu City, PH  
`avisojohn040@gmail.com` · `+63 976 264 2154`

[GitHub](https://github.com/carlotata) · [Facebook](https://www.facebook.com/jc.aviso.9/) · [Instagram](https://instagram.com/jcarl_012)

---

*All design and content rights reserved © 2026 John Carl Aviso.*
