"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/constants/project";
import { HallwaySkeleton } from "./hallway-skeleton";

const HallwayGallery3D = dynamic(
   () =>
      import("./hallway-gallery-3d").then((mod) => ({
         default: mod.HallwayGallery3D,
      })),
   {
      ssr: false,
      loading: () => (
         <HallwaySkeleton heightClass="h-[540px] sm:h-[620px] rounded-xl border border-border" />
      ),
   },
);

const LIVE_PROJECTS = projects.filter((p) => p.group === "live");

// Fisher-Yates pick of 3 live projects; only runs on the client after mount
function pickRandomLive(count = 3) {
   const pool = [...LIVE_PROJECTS];
   for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
   }
   return pool.slice(0, count);
}

export function ProjectShowcase() {
   const sectionRef = useRef<HTMLDivElement | null>(null);
   const [shouldMountGallery, setShouldMountGallery] = useState(false);
   const [curated, setCurated] = useState<typeof projects>([]);

   useEffect(() => {
      const el = sectionRef.current;
      if (!el || shouldMountGallery) return;

      const observer = new IntersectionObserver(
         (entries) => {
            if (entries[0]?.isIntersecting) {
               setCurated(pickRandomLive());
               setShouldMountGallery(true);
               observer.disconnect();
            }
         },
         { rootMargin: "300px 0px" },
      );

      observer.observe(el);
      return () => observer.disconnect();
   }, [shouldMountGallery]);

   return (
      <section
         ref={sectionRef}
         className="relative w-full bg-background text-foreground">
         <div className="max-w-5xl mx-auto px-6 md:px-10 py-16 md:py-24">
            {/* Editorial section header aligned with the rest of the homepage */}
            <div className="flex items-end justify-between gap-4 mb-6">
               <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
                     01 / Selected Work
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                     Project Showcase
                  </h2>
               </div>

               <Link
                  href="/projects"
                  className="group inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-foreground transition-[background-color,border-color,color,transform] duration-200 ease-out [@media(hover:hover)]:hover:border-foreground/40 [@media(hover:hover)]:hover:bg-secondary active:scale-[0.97]">
                  <span>All Projects</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5" />
               </Link>
            </div>

            <div className="-mx-6 sm:mx-0">
               {shouldMountGallery ? (
                  <HallwayGallery3D
                     projects={curated}
                     showPortal
                     heightClass="h-[520px] sm:h-[620px]"
                  />
               ) : (
                  <HallwaySkeleton heightClass="h-[520px] sm:h-[620px] sm:rounded-2xl border-y sm:border border-border" />
               )}
            </div>
         </div>
      </section>
   );
}
