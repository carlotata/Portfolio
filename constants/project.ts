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
         "A futuristic design mock-up using Figma by a client request.",
      image: "/projectscreenshot/1.png",
      tech: ["Figma"],
      link: "https://www.figma.com/design/U4W0ZE9jRWKjl9HSaZPv3T/DESIGN-SAMPLES?node-id=123-30&p=f&t=SKKKzRFQffgkoAaZ-0",
   },
   {
      id: 2,
      title: "FitLife",
      category: "UI/UX Design",
      description: "A simple Fitness UI/UX Design.",
      image: "/projectscreenshot/2.png",
      tech: ["Figma"],
      link: "https://www.figma.com/design/U4W0ZE9jRWKjl9HSaZPv3T/DESIGN-SAMPLES?node-id=61-30&p=f&t=SKKKzRFQffgkoAaZ-0",
   },
   {
      id: 3,
      title: "Apex Vision",
      category: "UI/UX Design",
      description: "A minimalistic Sports Glass UI/UX Design.",
      image: "/projectscreenshot/3.png",
      tech: ["Figma"],
      link: "https://www.figma.com/design/U4W0ZE9jRWKjl9HSaZPv3T/DESIGN-SAMPLES?node-id=178-30&p=f&t=SKKKzRFQffgkoAaZ-0",
   },
   {
      id: 4,
      title: "1st Year Projects",
      category: "Web Application",
      description: "A compilation of my 1st Year Projects.",
      image: "/projectscreenshot/5.png",
      tech: ["HTML", "CSS", "JavaScript"],
      link: "https://github.com/carlotata/1st-Year",
   },
   {
      id: 5,
      title: "2nd Year Projects",
      category: "Web Application",
      description: "A compilation of my 2nd Year Projects.",
      image: "/projectscreenshot/4.png",
      tech: ["HTML", "CSS", "JavaScript"],
      link: "https://github.com/carlotata/2nd-Year",
   },
   {
      id: 6,
      title: "Duck Game TikTok Live",
      category: "Interactive Game",
      description:
         "An interactive duck-themed game for TikTok Live streams, powered by real-time viewer interaction.",
      image: "/projectscreenshot/6.png",
      tech: ["HTML", "CSS", "JS", "TikTokLiveConnector"],
      link: "https://github.com/carlotata/DuckRaceGame-TikTokLive",
      liveLink: "https://carlotata.github.io/DuckRaceGame-TikTokLive/",
   },
   {
      id: 7,
      title: "Girls vs Boys",
      category: "Interactive Game",
      description:
         "A competitive Girls vs Boys where viewers participate via TikTok Live.",
      image: "/projectscreenshot/7.png",
      tech: ["HTML", "CSS", "JS", "TikTokLiveConnector"],
      link: "https://github.com/carlotata/GirlsvsBoys-TikTokLive",
      liveLink: "https://carlotata.github.io/GirlsvsBoys-TikTokLive/",
   },
   {
      id: 8,
      title: "BedrockLive Plugin",
      category: "Plugin Development",
      description:
         "A custom-made plugin for BedrockLive integration, enabling advanced live-stream features.",
      image: "/projectscreenshot/9.png",
      tech: ["JS", "Node.js", "TikTokLiveConnector"],
      link: "https://github.com/carlotata/Underwaterlive",
   },
   {
      id: 9,
      title: "Excrate",
      category: "Web Application",
      description:
         "An API practice project featuring a Progressive Web App (PWA) with full installation support.",
      image: "/projectscreenshot/8.png",
      tech: ["HTML", "CSS", "JS", "API", "PWA"],
      link: "https://github.com/carlotata/ExcRate",
      liveLink: "https://carlotata.github.io/ExcRate/",
   },
   {
      id: 10,
      title: "Rizal — Chapter 4 Showcase",
      category: "Web Application",
      description:
         "An editorial historical showcase of José Rizal's Scholastic Triumphs at Ateneo de Manila (1872–1877) with chapter navigation and archival narrative sections.",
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
         "A full-stack AI Study Assistant web application with user authentication and an interactive study companion interface.",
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
         "An interactive web presentation exploring Ethical Issues in Business Analytics, data privacy, and algorithmic responsibility.",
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
         "Full-stack biometric classroom attendance management system powered by active facial liveness detection (@liveness/sdk), with role-based Student, Professor, and Admin portals, live session check-ins, and Google OAuth 2.0.",
      image: "/projectscreenshot/attendance-app.png",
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
         "Full-stack lost-and-found management platform with real-time messaging via Socket.IO, item reporting and turnover workflows, role-based moderation, and Firebase integration.",
      image: "/projectscreenshot/5.png",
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
      tech: ["Laravel", "PHP", "Tailwind CSS", "Vite"],
      link: "https://github.com/johnpaulpatigas/grading-system",
   },
];
