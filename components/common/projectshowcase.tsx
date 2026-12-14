"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/constants/project";

const HallwayGallery3D = dynamic(
   () =>
      import("./hallway-gallery-3d").then((mod) => ({
         default: mod.HallwayGallery3D,
      })),
   {
      ssr: false,
      loading: () => (
         <div className="h-[520px] sm:h-[600px] lg:h-[640px] w-full rounded-xl border border-border bg-background flex items-center justify-center">
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
               Loading Gallery…
            </span>
         </div>
      ),
   },
);

const CURATED_PROJECTS = projects.slice(-3).reverse();

export function ProjectShowcase() {
   return (
      <section className="border-b border-border bg-background text-foreground py-14 md:py-20">
         <div className="max-w-5xl mx-auto px-6 md:px-10">
            <div className="relative overflow-hidden rounded-xl border border-border">
               {/* Integrated editorial header floating inside the top of the 3D hallway */}
               <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-4 bg-gradient-to-b from-background/85 via-background/45 to-transparent px-5 pt-4 pb-10 sm:px-6 sm:pt-5">
                  <div>
                     <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
                        01 / Selected Work
                     </p>
                     <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground">
                        Project Showcase
                     </h2>
                  </div>

                  <Link
                     href="/projects"
                     className="group pointer-events-auto inline-flex items-center gap-1.5 rounded-md border border-border bg-card/85 backdrop-blur-sm px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-foreground transition-[background-color,border-color,color,transform] duration-200 ease-out [@media(hover:hover)]:hover:border-foreground/40 active:scale-[0.97]">
                     <span>All Projects</span>
                     <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5" />
                  </Link>
               </div>

               <HallwayGallery3D
                  projects={CURATED_PROJECTS}
                  showPortal
                  fullBleed
                  heightClass="h-[520px] sm:h-[600px] lg:h-[640px]"
               />
            </div>
         </div>
      </section>
   );
}
