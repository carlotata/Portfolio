"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const TECH_CORE = [
   {
      name: "HTML",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg",
   },
   {
      name: "CSS",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg",
   },
   {
      name: "JavaScript",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg",
   },
   {
      name: "PHP",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/php/php-original.svg",
   },
   {
      name: "TypeScript",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg",
   },
   {
      name: "React",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg",
   },
   {
      name: "Next.js",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg",
      invert: true,
   },
   {
      name: "Tailwind",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg",
   },
   {
      name: "C#",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/csharp/csharp-original.svg",
   },
];

const TECH_TOOLS = [
   {
      name: "Node.js",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg",
   },
   {
      name: "Git",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg",
   },
   {
      name: "GitHub",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg",
      invert: true,
   },
   {
      name: "Figma",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg",
   },
   {
      name: "PostgreSQL",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg",
   },
   {
      name: "VS Code",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg",
   },
];

function TechItem({
   name,
   logo,
   invert,
}: {
   name: string;
   logo: string;
   invert?: boolean;
}) {
   return (
      <div
         data-tech-item
         className="flex items-center gap-3 rounded-md border border-border bg-card px-3.5 py-3 transition-colors duration-200 hover:border-foreground/40">
         <div className="flex h-7 w-7 shrink-0 items-center justify-center">
            <Image
               src={logo}
               alt={name}
               width={24}
               height={24}
               className={`h-6 w-6 object-contain ${invert ? "dark:invert" : ""}`}
               unoptimized
            />
         </div>
         <span className="font-mono text-xs text-foreground truncate">
            {name}
         </span>
      </div>
   );
}

export function TechStack() {
   const containerRef = useRef<HTMLElement>(null);

   useEffect(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
         return;
      }

      const ctx = gsap.context(() => {
         const groups = gsap.utils.toArray<HTMLElement>("[data-tech-group]");

         groups.forEach((group) => {
            const line = group.querySelector("[data-tech-line]");
            const items = group.querySelectorAll("[data-tech-item]");

            const tl = gsap.timeline({
               scrollTrigger: {
                  trigger: group,
                  start: "top 85%",
                  once: true,
               },
            });

            if (line) {
               tl.fromTo(
                  line,
                  { scaleX: 0 },
                  {
                     scaleX: 1,
                     transformOrigin: "left center",
                     duration: 0.45,
                     ease: "power3.out",
                  },
                  0,
               );
            }

            if (items.length > 0) {
               tl.fromTo(
                  items,
                  { opacity: 0, y: 12 },
                  {
                     opacity: 1,
                     y: 0,
                     stagger: 0.04,
                     duration: 0.35,
                     ease: "power3.out",
                  },
                  0.1,
               );
            }
         });
      }, containerRef);

      return () => ctx.revert();
   }, []);

   return (
      <section ref={containerRef} className="border-t border-border">
         <div className="max-w-5xl mx-auto px-6 md:px-10 py-14 md:py-16">
            <div className="flex items-center gap-4 mb-10">
               <h2 className="text-sm font-mono uppercase tracking-widest text-foreground">
                  Tech Stack
               </h2>
               <div className="flex-1 h-px bg-border" />
               <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  02
               </span>
            </div>

            <div data-tech-group className="mb-10">
               <div className="flex items-center gap-4 mb-4">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground shrink-0">
                     Languages &amp; Frameworks
                  </p>
                  <div
                     data-tech-line
                     aria-hidden="true"
                     className="flex-1 h-px bg-border origin-left"
                  />
               </div>
               <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {TECH_CORE.map((t) => (
                     <TechItem
                        key={t.name}
                        name={t.name}
                        logo={t.logo}
                        invert={t.invert}
                     />
                  ))}
               </div>
            </div>

            <div data-tech-group>
               <div className="flex items-center gap-4 mb-4">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground shrink-0">
                     Tools &amp; Platforms
                  </p>
                  <div
                     data-tech-line
                     aria-hidden="true"
                     className="flex-1 h-px bg-border origin-left"
                  />
               </div>
               <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {TECH_TOOLS.map((t) => (
                     <TechItem
                        key={t.name}
                        name={t.name}
                        logo={t.logo}
                        invert={t.invert}
                     />
                  ))}
               </div>
            </div>
         </div>
      </section>
   );
}
