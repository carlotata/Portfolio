export interface RepoMeta {
   arch: string;
   db: string;
   type: string;
}

export interface Project {
   id: number;
   slug: string;
   num: string;
   group: "live" | "github";
   badge: "Live" | "Repo";
   title: string;
   tagline: string;
   category: string;
   description: string;
   problem: string;
   solution: string;
   image: string;
   images?: string[];
   tech: string[];
   link: string;
   liveLink?: string;
   domain?: string;
   repoMeta?: RepoMeta;
}

export const PORTFOLIO_EMAIL = "avisojohn040@gmail.com";
export const PORTFOLIO_PHONE = "+63 9693173495";
export const PORTFOLIO_GITHUB = "https://github.com/carlotata";

export const STACK: string[] = [
   "TypeScript",
   "JavaScript",
   "React 19",
   "Next.js",
   "Vue 3",
   "Tailwind CSS",
   "Vite",
   "Node.js",
   "Express",
   "PostgreSQL",
   "Neon",
   "Figma",
   "MediaPipe",
   "TensorFlow.js",
   "Git & GitHub",
];

export const projects: Project[] = [
   {
      id: 1,
      slug: "tomo",
      num: "01",
      group: "live",
      badge: "Live",
      title: "Tomo — Cook From What You Have",
      tagline:
         "Kitchen-first Android & web meal discovery app that turns pantry ingredients into recipes.",
      category: "Mobile & Web App (Android / PWA)",
      description:
         "Offline-capable kitchen app built for Android and web: type what is in your fridge, get instant recipe matches, step-by-step cooking mode, and local pantry storage backed by IndexedDB (Dexie).",
      problem:
         "Home cooks waste ingredients and time scrolling through ad-heavy recipe blogs that require specialty items they do not have.",
      solution:
         "Built a React 19 + Vite + Capacitor Android app (also installable as a PWA) with Tailwind CSS v4, Dexie offline storage, and distraction-free cooking steps.",
      image: "/portfolio/tomo_1.png",
      images: ["/portfolio/tomo_1.png", "/portfolio/tomo_2.png"],
      tech: ["React 19", "Vite", "Capacitor", "Android", "Tailwind CSS", "Dexie", "PWA"],
      domain: "tomokitchen.vercel.app",
      liveLink: "https://tomokitchen.vercel.app/",
      link: "https://github.com/carlotata/TOMO",
   },
   {
      id: 2,
      slug: "liveness",
      num: "02",
      group: "live",
      badge: "Live",
      title: "Liveness Cloud",
      tagline:
         "Browser-native facial liveness & anti-spoofing verification SDK.",
      category: "Biometric SDK & Web Platform",
      description:
         "Client-side computer vision platform that detects real human presence directly in the browser using MediaPipe and TensorFlow.js, paired with a clean developer landing page and verification API.",
      problem:
         "Traditional identity verification sends raw video streams to heavy backend servers, adding latency, privacy risk, and cloud cost.",
      solution:
         "Engineered an on-device MediaPipe + TensorFlow.js liveness pipeline with a PostgreSQL + pgvector verification layer and minimal developer SDK.",
      image: "/portfolio/liveness_1.png",
      images: ["/portfolio/liveness_1.png", "/portfolio/liveness_2.png"],
      tech: [
         "JavaScript",
         "MediaPipe",
         "TensorFlow.js",
         "PostgreSQL",
         "pgvector",
         "Vite",
      ],
      domain: "liveness.cloud",
      liveLink: "https://www.liveness.cloud/",
      link: "https://github.com/carlotata/liveness",
   },
   {
      id: 3,
      slug: "aissistant",
      num: "03",
      group: "live",
      badge: "Live",
      title: "AIssistant",
      tagline:
         "Study from your own PDFs and slides with grounded answers and quizzes.",
      category: "Full-Stack AI Web App",
      description:
         "Reading-first AI study workspace where students upload class materials, ask questions grounded in their files, and track mastery topic by topic.",
      problem:
         "Generic chatbots hallucinate outside class notes, leaving students unsure whether they actually mastered exam topics.",
      solution:
         "Shipped a Next.js App Router frontend with TanStack Query, Zod, and a calm editorial UI that converts uploaded PDFs/PPTX into grounded Q&A and mastery quizzes.",
      image: "/portfolio/aissistant_1.png",
      images: ["/portfolio/aissistant_1.png", "/portfolio/aissistant_2.png"],
      tech: [
         "Next.js",
         "Tailwind CSS",
         "TanStack Query",
         "React Hook Form",
         "Zod",
      ],
      domain: "aissistant-gold.vercel.app",
      liveLink: "https://aissistant-gold.vercel.app/",
      link: "https://github.com/carlotata/AIssistant",
   },
   {
      id: 4,
      slug: "attendance",
      num: "04",
      group: "live",
      badge: "Live",
      title: "Attendance Live",
      tagline:
         "Smart classroom attendance verified in seconds via liveness.cloud.",
      category: "Full-Stack Web Platform",
      description:
         "Replaces slow roll calls with anti-spoofing facial check-ins, real-time turnout tracking, Google OAuth 2.0, and Student/Professor/Admin portals.",
      problem:
         "Manual classroom roll calls waste lecture time and allow proxy sign-ins.",
      solution:
         "Integrated @liveness/sdk into a role-based React + Express + PostgreSQL platform with live turnout monitoring and instant biometric verification.",
      image: "/portfolio/attendance_1.png",
      images: ["/portfolio/attendance_1.png", "/portfolio/attendance_2.png"],
      tech: [
         "React",
         "Vite",
         "Tailwind CSS",
         "Express",
         "PostgreSQL",
         "@liveness/sdk",
      ],
      domain: "attendance-app.online",
      liveLink: "https://www.attendance-app.online/",
      link: "https://github.com/LourdenB15/attendance-app",
   },
   {
      id: 5,
      slug: "worktrack",
      num: "05",
      group: "live",
      badge: "Live",
      title: "WorkTrack",
      tagline:
         "Internal attendance, Daily Time Records (DTR) & GitHub activity hub.",
      category: "Internal Operations Web App",
      description:
         "Organization-wide attendance oversight, DTR correction workflows, employee management, analytics, and optional Slack notifications backed by Supabase and Upstash Redis.",
      problem:
         "Small remote teams scatter attendance logs, DTR corrections, and developer activity across disconnected spreadsheets.",
      solution:
         "Built a unified Next.js 16 + TypeScript operations portal with Supabase SSR/DB, Upstash rate limiting, Zod validation, and role-scoped DTR tracking.",
      image: "/portfolio/worktrack_1.png",
      images: ["/portfolio/worktrack_1.png", "/portfolio/worktrack_2.png"],
      tech: ["Next.js", "TypeScript", "Supabase", "Upstash Redis", "Zod", "Tailwind CSS"],
      domain: "movietelle-worktrack.vercel.app",
      liveLink: "https://movietelle-worktrack.vercel.app",
      link: "https://github.com/carlotata/worktrack",
   },
   {
      id: 6,
      slug: "kip",
      num: "06",
      group: "live",
      badge: "Live",
      title: "KIP — Knowledgeable Intelligent Pathfinder",
      tagline: "100% offline Android pathfinder with maps, routing, and on-device AI.",
      category: "Mobile & Web App",
      description:
         "Offline-first pathfinder with worldwide downloadable map areas (1–500 km), current-location routing, turn-by-turn navigation, an auto-running GPS trip timer with GPX export, and an on-device GGUF AI guide. No accounts, no cloud servers.",
      problem:
         "Travelers lose navigation and trip tracking when signal drops, and most map apps depend on accounts and cloud services.",
      solution:
         "Built a TypeScript monorepo (Expo mobile app + web) using MapLibre vector maps, local routing, and llama.rn for a private on-device AI guide.",
      image: "/portfolio/kip_1.png",
      images: ["/portfolio/kip_1.png", "/portfolio/kip_2.png"],
      tech: ["TypeScript", "React Native", "MapLibre", "llama.rn", "pnpm"],
      domain: "kipways.vercel.app",
      liveLink: "https://kipways.vercel.app",
      link: "https://github.com/carlotata/KIP",
   },
   {
      id: 7,
      slug: "movietelle",
      num: "07",
      group: "github",
      badge: "Repo",
      title: "Movietelle",
      tagline:
         "Short-term rental booking, digital self check-in & staff ops platform.",
      category: "Full-Stack Monorepo",
      description:
         "Full-stack monorepo combining a public Next.js booking frontend with an Express + TypeScript API backed by Neon Postgres, Auth, and object storage.",
      problem:
         "Short-term rental hosts juggle booking inquiries, manual guest check-in verification, and staff coordination across separate tools.",
      solution:
         "Architected a multi-workspace TypeScript platform unifying public bookings, digital guest self check-in flows, and staff operations on Neon.",
      image: "/portfolio/hero_portrait.webp",
      tech: [
         "Next.js",
         "TypeScript",
         "Express",
         "Neon Postgres",
         "Object Storage",
      ],
      link: "https://github.com/carlotata/movietelle-dev",
      repoMeta: {
         arch: "Next.js + Express",
         db: "Neon Postgres",
         type: "Full-Stack Monorepo",
      },
   },
   {
      id: 8,
      slug: "cinevault",
      num: "08",
      group: "github",
      badge: "Repo",
      title: "CineVault",
      tagline:
         "Movie discovery, personal watchlist & tracking web app in Vue 3.",
      category: "Consumer Web App",
      description:
         "Responsive cinema discovery application powered by Vue 3.5, Vite 8, and TMDB API v3 for searching titles, inspecting cast/details, and managing watchlists.",
      problem:
         "Built to master Vue 3 Composition API and reactive state architecture outside the React ecosystem.",
      solution:
         "Shipped a fast Vue 3 + Vite + TMDB v3 frontend with real-time search, curated discovery shelves, and persistent personal watchlist tracking.",
      image: "/portfolio/hero_portrait.webp",
      tech: ["Vue 3", "Vite 8", "TMDB API v3", "JavaScript"],
      link: "https://github.com/carlotata/cinevault",
      repoMeta: {
         arch: "Vue 3 SPA",
         db: "TMDB API v3",
         type: "Consumer Web App",
      },
   },
   {
      id: 9,
      slug: "tiktok-for-live",
      num: "09",
      group: "github",
      badge: "Repo",
      title: "TikTok For Live",
      tagline:
         "Interactive TikTok Live game suite bridging real-time viewer events to web overlays.",
      category: "Interactive Live Games",
      description:
         "Collection of three interactive TikTok Live games (DuckRace, Girls vs Boys, and Underwater Live) that turn real-time viewer likes, comments, and gifts into live-stream experiences.",
      problem:
         "Connecting high-frequency live-stream viewer events to browser overlays without dropping bursts or freezing the UI.",
      solution:
         "Built a typed real-time event bridge in TypeScript engineered for low-latency stream triggers and interactive audience overlays.",
      image: "/portfolio/hero_portrait.webp",
      tech: ["TypeScript", "Node.js", "Real-Time Events", "WebSockets"],
      link: "https://github.com/carlotata/tiktok-for-live",
      repoMeta: {
         arch: "Event-Driven TS",
         db: "Real-Time Stream",
         type: "Interactive Toolkit",
      },
   },
];
