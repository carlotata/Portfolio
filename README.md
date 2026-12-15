# 🗂️ John Carl Aviso — Personal Portfolio

Personal portfolio for **John Carl Aviso** (4th-year graduating BSIT Frontend & UI/UX Developer), designed in an **Editorial Warm Monochrome** aesthetic and built with Next.js 16, Three.js, Framer Motion, and Gemini AI.

🔗 **Live site:** [portfoliocarlaviso.vercel.app](https://portfoliocarlaviso.vercel.app)

---

## 📄 Pages

| Route | Description |
|---|---|
| `/` | Editorial hero with GPU particle portrait, 3D Curved Hallway Project Showcase, 3D Tech Mosaic Wall, and quick-contact section |
| `/about` | Bio, education & experience, interactive GitHub contributions graph, tech stack, and downloadable CV |
| `/projects` | Full-bleed 3D Curved Hallway Gallery & paginated Grid archive of 17 projects with extended descriptions and screenshot modals |
| `/contact` | Direct message form with curated subject choices, SHA-256 Proof-of-Work CAPTCHA, quick-contact links, and full-color Cebu City map |
| `/blog` | Blog archive with category and date filtering |

---

## ✨ Key Features

- **Editorial Warm Monochrome Design System**: Semantic light/dark tokens (`next-themes`) with View Transitions circular ripple (scroll-position locked) and `prefers-reduced-motion` support.
- **Interactive 3D WebGL Experiences**:
  - GPU particle-to-portrait morphing entrance (`HeroImage`, lazy-loaded).
  - 3D Curved Hallway Gallery (`HallwayGallery3D`) with boundary-aware scroll release on Home and 360° infinite loop on `/projects`.
  - 3D Curved Tech Stack Mosaic Wall (`TechMosaicWall3D`) with passive scroll-velocity momentum.
- **Session Onboarding Preloader**: Minimalist monochrome curtain that preloads critical hero/showcase assets and warms up lazy 3D chunks in the background.
- **AI Portfolio Assistant (`/api/chat`)**:
  - Powered by **Gemini 2.5 Flash Lite** SSE streaming (`thinkingBudget: 0`, ~1s TTFT) with zero-latency in-memory mini-RAG context selection.
  - Hardened against prompt injection & XSS payloads, with burst cooldowns and Upstash Redis / in-memory rate limiting.
- **Hardened Contact Form**:
  - Curated **Project / Subject** choice grid, sequential one-by-one inline validation with auto-focus, and input persistence on error.
  - Cryptographic **SHA-256 Proof-of-Work** "I'm not a robot" verification (server-verified), hidden honeypot, Origin/Host verification, HTML/script injection blocking, and IP rate limiting (3 messages / 10 min + 30s cooldown).
- **Mobile-Native Polish**: Smooth burger-to-X editorial curtain, full-width mobile contact forms, responsive buttons, and `⌘K` global command palette.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript 5 |
| Styling | Tailwind CSS v4, `tw-animate-css`, Geist Sans & Geist Mono |
| 3D & Motion | Three.js, Framer Motion, GSAP |
| UI & Theming | Radix UI, shadcn/ui, Lucide React, `next-themes` |
| AI & Rate Limiting | Google Gemini API (SSE Streaming), Upstash Redis (`@upstash/ratelimit`) |
| Email | Resend |
| Tooling | ESLint 9, PostCSS, Vercel Analytics |

---

## 📦 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- A [Resend](https://resend.com) API key (`RESEND_API_KEY`) for contact form delivery
- One or more [Google Gemini API](https://aistudio.google.com/) keys (`GEMINI_API_KEY1`, `GEMINI_API_KEY2`, …) for the AI assistant
- *(Optional)* [Upstash Redis](https://upstash.com/) credentials (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`) for distributed rate limiting

### Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

- `npm run dev` — Start local dev server
- `npm run build` — Production build + TypeScript check
- `npm run start` — Serve production build
- `npm run lint` — Run ESLint
- `npx tsc --noEmit` — Standalone TypeScript typecheck

---

## 🚀 Deployment

Deployed on [Vercel](https://vercel.com):

1. Push to `main` on GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Configure environment variables in **Project Settings → Environment Variables**:
   - `RESEND_API_KEY`
   - `GEMINI_API_KEY1`, `GEMINI_API_KEY2`
   - *(Optional)* `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
4. Deploy — Vercel builds and serves the app automatically.

---

## 📬 Contact

**John Carl Aviso**
Designer & Developer — Cebu City, PH
📧 avisojohn040@gmail.com
📱 +63 976 264 2154

- [GitHub](https://github.com/carlotata)
- [Facebook](https://www.facebook.com/jc.aviso.9/)
- [Instagram](https://instagram.com/jcarl_012)

---

## 📄 License

This project does not include an open-source license. All design and content rights are reserved by the author.
