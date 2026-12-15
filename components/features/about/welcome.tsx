"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { RevealText } from "@/components/ui/reveal-text";

const EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function Welcome() {
   const statsRef = useRef<HTMLDivElement>(null);
   const isInView = useInView(statsRef, { once: true });
   const [projectsCount, setProjectsCount] = useState(0);
   const [loaded, setLoaded] = useState(false);

   useEffect(() => {
      if (!isInView) return;
      let start = 0;
      const end = 20;
      const duration = 800;
      const stepTime = Math.max(Math.floor(duration / end), 20);
      const timer = setInterval(() => {
         start += 1;
         setProjectsCount(start);
         if (start >= end) clearInterval(timer);
      }, stepTime);
      return () => clearInterval(timer);
   }, [isInView]);

   return (
      <section className="max-w-5xl mx-auto px-6 md:px-10 pt-10 pb-14 md:pt-14 md:pb-20">
         <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-10 md:gap-16">
            <motion.div
               initial={{ opacity: 0, y: 12 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.25, ease: EASE }}
               className="md:col-span-5">
               <div className="relative w-full aspect-4/5 max-w-sm mx-auto rounded-lg border border-border bg-secondary overflow-hidden">
                  {!loaded && (
                     <div className="absolute inset-0 bg-secondary animate-pulse" />
                  )}

                  <Image
                     src="/additionals/aboutmenormal.png"
                     alt="Carl Aviso profile photo"
                     fill
                     priority
                     sizes="(max-width: 768px) 100vw, 384px"
                     className={`object-contain object-bottom dark:hidden transition-opacity duration-200 ${
                        loaded ? "opacity-100" : "opacity-0"
                     }`}
                     onLoad={() => setLoaded(true)}
                  />

                  <Image
                     src="/additionals/aboutmeabnormal.png"
                     alt="Carl Aviso profile photo"
                     fill
                     priority
                     sizes="(max-width: 768px) 100vw, 384px"
                     className={`object-contain object-bottom hidden dark:block transition-opacity duration-200 ${
                        loaded ? "opacity-100" : "opacity-0"
                     }`}
                     onLoad={() => setLoaded(true)}
                  />
               </div>
            </motion.div>

            <motion.div
               initial={{ opacity: 0, y: 12 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.25, delay: 0.08, ease: EASE }}
               className="md:col-span-7 flex flex-col items-start">
               <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground mb-3">
                  Who Am I
               </p>

               <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold leading-[1.05] tracking-tight text-foreground mb-3">
                  <RevealText>Carl Aviso</RevealText>
               </h1>

               <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground pb-4 mb-6 border-b border-border w-full">
                  Designer / Developer · Cebu City, PH
               </p>

               <p className="text-sm sm:text-base leading-relaxed text-muted-foreground max-w-xl mb-6">
                  I build{" "}
                  <strong className="text-foreground font-medium">
                     clean, performant web applications
                  </strong>{" "}
                  with a sharp eye for design. Combining technical depth with
                  product thinking to deliver work that&apos;s not just
                  functional — but genuinely great to use.
               </p>

               <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground mb-7">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>Open to opportunities</span>
               </div>

               <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
                  <a
                     href="/additionals/Resume-CarlAviso.pdf"
                     download="Resume-CarlAviso.pdf"
                     className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-md border border-foreground bg-foreground text-background px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 hover:bg-foreground/90 active:scale-[0.97]">
                     <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                     <span>Download CV</span>
                  </a>

                  <Link
                     href="/contact"
                     className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-md border border-border bg-card text-foreground px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 hover:bg-secondary active:scale-[0.97]">
                     Get in Touch
                  </Link>
               </div>

               <div
                  ref={statsRef}
                  className="grid grid-cols-2 gap-8 mt-10 pt-6 border-t border-border w-full max-w-sm">
                  <div className="border-r border-border pr-6">
                     <p className="text-2xl sm:text-3xl font-semibold tracking-tight leading-none text-foreground mb-1.5">
                        4th Year
                     </p>
                     <p className="font-mono text-[11px] tracking-wider uppercase text-muted-foreground">
                        Graduating BSIT
                     </p>
                  </div>

                  <div>
                     <p className="text-2xl sm:text-3xl font-semibold tracking-tight leading-none text-foreground tabular-nums mb-1.5">
                        {projectsCount}+
                     </p>
                     <p className="font-mono text-[11px] tracking-wider uppercase text-muted-foreground">
                        Projects
                     </p>
                  </div>
               </div>
            </motion.div>
         </div>
      </section>
   );
}
