"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export function EducationExperience() {
   const containerRef = useRef<HTMLElement>(null);
   const timelineRef = useRef<HTMLDivElement>(null);
   const railRef = useRef<HTMLSpanElement>(null);
   const dotRef = useRef<HTMLSpanElement>(null);
   const cardRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
         return;
      }

      const ctx = gsap.context(() => {
         if (timelineRef.current && railRef.current && dotRef.current) {
            const getRailTravel = () =>
               Math.max(0, (railRef.current?.offsetHeight ?? 0) - 14);

            const railTl = gsap.timeline({
               scrollTrigger: {
                  trigger: timelineRef.current,
                  start: "top 80%",
                  end: "bottom 55%",
                  scrub: 0.6,
                  invalidateOnRefresh: true,
               },
            });

            railTl
               .fromTo(
                  railRef.current,
                  { scaleY: 0 },
                  {
                     scaleY: 1,
                     transformOrigin: "top center",
                     ease: "none",
                  },
                  0,
               )
               .fromTo(
                  dotRef.current,
                  { y: 0 },
                  {
                     y: getRailTravel,
                     ease: "none",
                  },
                  0,
               );
         }

         if (cardRef.current) {
            const cardTl = gsap.timeline({
               scrollTrigger: {
                  trigger: cardRef.current,
                  start: "top 85%",
                  once: true,
               },
            });

            cardTl
               .fromTo(
                  cardRef.current,
                  { opacity: 0, y: 18 },
                  {
                     opacity: 1,
                     y: 0,
                     duration: 0.55,
                     ease: "power3.out",
                  },
               )
               .fromTo(
                  "[data-edu-badge]",
                  { opacity: 0, y: 10 },
                  {
                     opacity: 1,
                     y: 0,
                     duration: 0.35,
                     stagger: 0.06,
                     ease: "power3.out",
                  },
                  "-=0.25",
               );
         }
      }, containerRef);

      return () => ctx.revert();
   }, []);

   return (
      <section ref={containerRef} className="border-t border-border">
         <div className="max-w-5xl mx-auto px-6 md:px-10 py-14 md:py-16">
            <div className="flex items-center gap-4 mb-10">
               <h2 className="text-sm font-mono uppercase tracking-widest text-foreground">
                  Education
               </h2>
               <div className="flex-1 h-px bg-border" />
               <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  01
               </span>
            </div>

            <div ref={timelineRef} className="relative pl-6 md:pl-8">
               <span
                  ref={railRef}
                  aria-hidden="true"
                  className="absolute left-0 top-0 bottom-0 w-px bg-border origin-top"
               />
               <span
                  ref={dotRef}
                  aria-hidden="true"
                  className="absolute -left-[3.5px] top-1.5 h-2 w-2 rounded-full bg-foreground will-change-transform"
               />

               <div
                  ref={cardRef}
                  className="rounded-lg border border-border bg-card p-6 md:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-3">
                     <div>
                        <h3 className="text-lg font-semibold tracking-tight text-foreground">
                           Cordova Public College
                        </h3>
                        <p className="text-sm text-muted-foreground mt-0.5">
                           Bachelor of Science in Information Technology
                        </p>
                     </div>

                     <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground tabular-nums shrink-0">
                        Expected 2027
                     </span>
                  </div>

                  <p className="text-sm leading-relaxed text-muted-foreground mb-6">
                     Currently in 4th year as a graduating BSIT student.
                     Background in ICT (Junior High) and STEM (Senior High).
                     Building real-world projects throughout the program.
                  </p>

                  <div className="h-px bg-border mb-5" />

                  <div className="flex flex-wrap gap-2">
                     <span
                        data-edu-badge
                        className="inline-flex items-center gap-1.5 rounded border border-border bg-secondary px-3 py-1 font-mono text-xs text-foreground">
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        TESDA NC II — Creative Web Design
                     </span>
                     <span
                        data-edu-badge
                        className="inline-flex items-center rounded border border-border bg-secondary px-3 py-1 font-mono text-xs text-muted-foreground">
                        4th Year · Graduating
                     </span>
                     <span
                        data-edu-badge
                        className="inline-flex items-center rounded border border-border bg-secondary px-3 py-1 font-mono text-xs text-muted-foreground">
                        BSIT
                     </span>
                  </div>
               </div>
            </div>
         </div>
      </section>
   );
}
