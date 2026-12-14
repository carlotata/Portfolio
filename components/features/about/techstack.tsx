"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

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
      <div className="flex items-center gap-3 rounded-md border border-border bg-card px-3.5 py-3 transition-colors duration-200 hover:border-foreground/40">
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
   return (
      <section className="border-t border-border">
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

            <motion.div
               initial={{ opacity: 0, y: 12 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               transition={{ duration: 0.25, ease: EASE }}>
               <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground mb-4">
                  Languages &amp; Frameworks
               </p>
               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-10">
                  {TECH_CORE.map((t) => (
                     <TechItem
                        key={t.name}
                        name={t.name}
                        logo={t.logo}
                        invert={t.invert}
                     />
                  ))}
               </div>

               <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground mb-4">
                  Tools &amp; Platforms
               </p>
               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {TECH_TOOLS.map((t) => (
                     <TechItem
                        key={t.name}
                        name={t.name}
                        logo={t.logo}
                        invert={t.invert}
                     />
                  ))}
               </div>
            </motion.div>
         </div>
      </section>
   );
}
