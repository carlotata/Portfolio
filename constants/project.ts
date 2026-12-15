export interface Project {
   id: number;
   title: string;
   category: string;
   description: string;
   image: string;
   images?: string[];
   tech: string[];
   link: string;
   liveLink?: string;
}

export const projects: Project[] = [
   {
      id: 1,
      title: "Robo Sole",
      category: "UI/UX Design",
      description:
         "A futuristic e-commerce and product showcase design mock-up crafted in Figma for a client request. Explores high-contrast editorial typography, modular product cards, and clean micro-interaction flows tailored for next-generation footwear.",
      image: "/projectscreenshot/1.png",
      images: ["/projectscreenshot/1.png"],
      tech: ["Figma"],
      link: "https://www.figma.com/design/U4W0ZE9jRWKjl9HSaZPv3T/DESIGN-SAMPLES?node-id=123-30&p=f&t=SKKKzRFQffgkoAaZ-0",
   },
   {
      id: 2,
      title: "FitLife",
      category: "UI/UX Design",
      description:
         "A clean, human-centered fitness tracking UI/UX design system built in Figma. Focuses on effortless daily workout logging, progress visualization, and calm visual hierarchy so users can stay consistent without interface clutter.",
      image: "/projectscreenshot/2.png",
      images: ["/projectscreenshot/2.png"],
      tech: ["Figma"],
      link: "https://www.figma.com/design/U4W0ZE9jRWKjl9HSaZPv3T/DESIGN-SAMPLES?node-id=61-30&p=f&t=SKKKzRFQffgkoAaZ-0",
   },
   {
      id: 3,
      title: "Apex Vision",
      category: "UI/UX Design",
      description:
         "A minimalistic sports eyewear landing page and product detail concept designed in Figma. Balances crisp geometric grids, subtle depth, and focused call-to-action flows to highlight technical lens specifications.",
      image: "/projectscreenshot/3.png",
      images: ["/projectscreenshot/3.png"],
      tech: ["Figma"],
      link: "https://www.figma.com/design/U4W0ZE9jRWKjl9HSaZPv3T/DESIGN-SAMPLES?node-id=178-30&p=f&t=SKKKzRFQffgkoAaZ-0",
   },
   {
      id: 4,
      title: "1st Year Projects",
      category: "Web Application",
      description:
         "A curated archive of foundational web development projects built during my first year of BSIT. Covers semantic HTML5 structure, responsive CSS layouts, and interactive vanilla JavaScript DOM exercises.",
      image: "/projectscreenshot/5.png",
      images: ["/projectscreenshot/5.png"],
      tech: ["HTML", "CSS", "JavaScript"],
      link: "https://github.com/carlotata/1st-Year",
   },
   {
      id: 5,
      title: "2nd Year Projects",
      category: "Web Application",
      description:
         "A collection of intermediate web applications and UI experiments from my second year of BSIT, progressing into component-driven layouts, asynchronous API consumption, and richer client-side interactivity.",
      image: "/projectscreenshot/4.png",
      images: ["/projectscreenshot/4.png"],
      tech: ["HTML", "CSS", "JavaScript"],
      link: "https://github.com/carlotata/2nd-Year",
   },
   {
      id: 6,
      title: "Duck Game TikTok Live",
      category: "Interactive Game",
      description:
         "An interactive real-time duck racing game engineered for TikTok Live streams. Connects directly to live viewer events via TikTokLiveConnector so gifts, likes, and comments dynamically propel racers across the screen.",
      image: "/projectscreenshot/6.png",
      images: ["/projectscreenshot/6.png"],
      tech: ["HTML", "CSS", "JS", "TikTokLiveConnector"],
      link: "https://github.com/carlotata/DuckRaceGame-TikTokLive",
      liveLink: "https://carlotata.github.io/DuckRaceGame-TikTokLive/",
   },
   {
      id: 7,
      title: "Girls vs Boys",
      category: "Interactive Game",
      description:
         "A competitive real-time team tug-of-war game built for TikTok Live broadcasts. Viewers join sides and boost their team's momentum live through likes and gifts, complete with animated scoreboards and instant feedback.",
      image: "/projectscreenshot/7.png",
      images: ["/projectscreenshot/7.png"],
      tech: ["HTML", "CSS", "JS", "TikTokLiveConnector"],
      link: "https://github.com/carlotata/GirlsvsBoys-TikTokLive",
      liveLink: "https://carlotata.github.io/GirlsvsBoys-TikTokLive/",
   },
   {
      id: 8,
      title: "BedrockLive Plugin",
      category: "Plugin Development",
      description:
         "A custom Node.js integration plugin for BedrockLive that bridges TikTok Live viewer events with in-game triggers. Designed for low-latency event queuing, configurable command mapping, and reliable long-running stream sessions.",
      image: "/projectscreenshot/9.png",
      images: ["/projectscreenshot/9.png"],
      tech: ["JS", "Node.js", "TikTokLiveConnector"],
      link: "https://github.com/carlotata/Underwaterlive",
   },
   {
      id: 9,
      title: "Excrate",
      category: "Web Application",
      description:
         "A real-time currency exchange Progressive Web App (PWA) built with live REST API integration, offline-ready service worker caching, and full home-screen installation support for fast mobile conversions.",
      image: "/projectscreenshot/8.png",
      images: ["/projectscreenshot/8.png"],
      tech: ["HTML", "CSS", "JS", "API", "PWA"],
      link: "https://github.com/carlotata/ExcRate",
      liveLink: "https://carlotata.github.io/ExcRate/",
   },
   {
      id: 10,
      title: "Rizal — Chapter 4 Showcase",
      category: "Web Application",
      description:
         "An editorial historical showcase of José Rizal's Scholastic Triumphs at Ateneo de Manila (1872–1877), featuring structured chapter navigation, archival narrative pacing, and responsive reading typography deployed on Vercel.",
      image: "/projectscreenshot/rizal-1.png",
      images: [
         "/projectscreenshot/rizal-1.png",
         "/projectscreenshot/rizal-2.png",
      ],
      tech: ["HTML", "CSS", "JavaScript", "Vercel"],
      link: "https://github.com/carlotata/Rizal_Chapter_4",
      liveLink: "https://rizal-chapter-4.vercel.app/",
   },
   {
      id: 11,
      title: "AIssistant",
      category: "Web Application",
      description:
         "A full-stack AI Study Assistant web application featuring user authentication, conversational study guidance, and a clean distraction-free workspace built with React and TypeScript.",
      image: "/projectscreenshot/aissistant-1.png",
      images: ["/projectscreenshot/aissistant-1.png"],
      tech: ["TypeScript", "React", "AI", "Vercel"],
      link: "https://github.com/carlotata/AIssistant",
      liveLink: "https://aissistant-gold.vercel.app/",
   },
   {
      id: 12,
      title: "Business Analytics Ethics",
      category: "Web Application",
      description:
         "An interactive editorial web presentation exploring Ethical Issues in Business Analytics, data privacy frameworks, and algorithmic accountability with slide-style pacing and clear visual synthesis.",
      image: "/projectscreenshot/ethics-1.png",
      images: [
         "/projectscreenshot/ethics-1.png",
         "/projectscreenshot/ethics-2.png",
      ],
      tech: ["HTML", "CSS", "JavaScript", "Vercel"],
      link: "https://github.com/carlotata/BA-PRESENTATION",
      liveLink: "https://ethicsissue.vercel.app/",
   },
   {
      id: 13,
      title: "Attendance App",
      category: "Web Application",
      description:
         "Full-stack biometric classroom attendance management system powered by active facial liveness detection (@liveness/sdk), featuring role-based Student, Professor, and Admin portals, live session check-ins, and Google OAuth 2.0.",
      image: "/projectscreenshot/attendance-app.png",
      images: ["/projectscreenshot/attendance-app.png"],
      tech: [
         "React",
         "Vite",
         "Tailwind CSS",
         "Express",
         "PostgreSQL",
         "MediaPipe",
         "TensorFlow.js",
      ],
      link: "https://github.com/LourdenB15/attendance-app",
      liveLink: "https://attendance-app.online",
   },
   {
      id: 14,
      title: "Liveness Detection",
      category: "Web Application",
      description:
         "Browser-based active facial liveness detection SDK (@liveness/sdk) and SaaS verification platform using MediaPipe Face Mesh and TensorFlow.js (ResNet-34) with randomized blink and head-turn challenges, pgvector matching, and API key management.",
      image: "/projectscreenshot/liveness.png",
      images: ["/projectscreenshot/liveness.png"],
      tech: [
         "JavaScript",
         "MediaPipe",
         "TensorFlow.js",
         "PostgreSQL",
         "pgvector",
         "Vite",
      ],
      link: "https://github.com/carlotata/liveness",
      liveLink: "https://liveness.cloud",
   },
   {
      id: 15,
      title: "Christening Invitation",
      category: "Web Application",
      description:
         "Zero-build digital christening invitation and guest management system with token-verified personal RSVP links, 2-try response enforcement, Neon Postgres guestbook wishes, Gmail SMTP notifications, and a PIN-protected Host Dashboard with QR card export.",
      image: "/projectscreenshot/christening-inv.jpg",
      images: ["/projectscreenshot/christening-inv.jpg"],
      tech: [
         "HTML",
         "CSS",
         "JavaScript",
         "Neon Postgres",
         "Nodemailer",
         "Vercel",
      ],
      link: "https://github.com/carlotata/christening-inv",
      liveLink: "https://christening-inv.vercel.app",
   },
   {
      id: 16,
      title: "Track N' Find",
      category: "Web Application",
      description:
         "Full-stack lost-and-found management platform with real-time messaging via Socket.IO, structured item reporting and turnover workflows, role-based moderation, and Firebase storage integration.",
      image: "/projectscreenshot/5.png",
      images: ["/projectscreenshot/5.png"],
      tech: [
         "Next.js",
         "TypeScript",
         "Tailwind CSS",
         "Express",
         "Prisma",
         "PostgreSQL",
         "Socket.IO",
         "Firebase",
      ],
      link: "https://github.com/Michael3682/track-n-find",
   },
   {
      id: 17,
      title: "CPC Grading System",
      category: "Web Application",
      description:
         "Role-based academic grading and enrollment management system built with Laravel, supporting student, faculty, and subject management, grade encoding, submission workflows, and academic reporting.",
      image: "/projectscreenshot/4.png",
      images: ["/projectscreenshot/4.png"],
      tech: ["Laravel", "PHP", "Tailwind CSS", "Vite"],
      link: "https://github.com/johnpaulpatigas/grading-system",
   },
];
