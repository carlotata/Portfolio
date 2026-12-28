# John Carl Aviso — Personal Portfolio

> **Editorial Warm Monochrome** spatial portfolio for **John Carl Aviso**, a 4th-year graduating BSIT Frontend & UI/UX Developer from Cebu City, Philippines. Engineered with Next.js 16, React 19, TypeScript 5, and Tailwind CSS v4.

**[Live Site](https://portfoliocarlaviso.vercel.app)** · **[GitHub](https://github.com/carlotata)** · **[Contact](https://portfoliocarlaviso.vercel.app/contact)**

---

## Design Philosophy

Built around an **Editorial Warm Monochrome** system — warm off-white paper (`#F9F9F7`) and deep charcoal ink (`#111110`) in light mode, inverted to obsidian (`#0C0C0C`) and warm ivory (`#F2F2EF`) in dark mode.

- **Spatial 2D Canvas Navigation**: Five URL-synced stops arranged on a 2D coordinate grid (`0,0` → `1,0` → `1,1` → `0,1` → `0,2`) with smooth camera transitions, keyboard navigation, and a subtle interactive dot-grid background (`AmbientDotCanvas`).
- **Semantic Tokens Only**: Strict hairline borders (`--border`), restrained surface elevation (`--surface`), and zero heavy drop shadows so typography and project visuals stay in focus.
- **Tactile Motion & Sound**: Crisp ease-out transitions (`<= 250ms`), press feedback, fine-pointer hover gating, optional Web Audio UI cues (`lib/sound.ts`), and full `prefers-reduced-motion` support.

---

## Experience & Routes

| Route | Spatial Stop | Purpose |
| :--- | :--- | :--- |
| `/` | `01 · Overview (0,0)` | Editorial intro, live Cebu PHT clock, profile views counter, featured live picks, and quick actions |
| `/projects` | `02 · Work (1,0)` | **Hybrid Work showcase**: 2-column visual card grid for **7 Live projects** + compact expandable archive for **3 Open-Source GitHub repos**, with `All / Live / GitHub` filters |
| `/projects/[slug]` | `Case Study Overlay` | Deep-dive case study drawer/overlay with problem/solution breakdown, tech stack, desktop + mobile device previews, and image lightbox |
| `/about` | `03 · About (1,1)` | Biography, education, experience, and interactive **Arcade** mini-games modal (Snake, 2048, Tetris, Dino, Typing) |
| `/stack` | `04 · Stack (0,1)` | Core frontend, backend, AI/CV, and design tooling |
| `/contact` | `05 · Contact (0,2)` | Direct email composer modal (powered by Resend), one-click email copy, phone, and social links |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router, Turbopack), React 19, TypeScript 5 (strict) |
| **Styling & Typography** | Tailwind CSS v4, Editorial Warm Monochrome CSS custom properties |
| **UI & Theming** | `next-themes`, Lucide React, Web Audio API (`lib/sound.ts`) |
| **Backend & Infra** | Next.js Server Actions (`Resend` email delivery), Upstash Redis (`/api/views` & rate limiting), Vercel Analytics |

---

## Local Development

### Prerequisites

- **Node.js** v18+
- **Resend** API key (`RESEND_API_KEY`) for the contact email composer
- *(Optional)* **Upstash Redis** (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`) for persistent profile view counts and rate limiting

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
2. Add `RESEND_API_KEY` (and optional Upstash Redis keys) in **Settings → Environment Variables**.
3. Push to `main` — Vercel builds and deploys automatically.

---

## Contact

**John Carl Aviso** — Frontend & UI/UX Developer · Cebu City, PH  
`avisojohn040@gmail.com` · `+63 9693173495`

[GitHub](https://github.com/carlotata) · [Facebook](https://www.facebook.com/jc.aviso.9/) · [Instagram](https://instagram.com/jcarl_012)

---

*All design and content rights reserved © 2026 John Carl Aviso.*
