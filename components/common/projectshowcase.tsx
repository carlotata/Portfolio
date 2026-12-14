"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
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
         <div className="h-[560px] sm:h-[680px] lg:h-[740px] w-full bg-background flex items-center justify-center">
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
               Loading Gallery…
            </span>
         </div>
      ),
   },
);

const EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];
const CURATED_PROJECTS = projects.slice(-3).reverse();

export function ProjectShowcase() {
   const prefersReducedMotion = useReducedMotion();

   return (
      <section className="border-b border-border bg-background text-foreground py-16 md:py-24">
         <div className="max-w-5xl mx-auto px-6 md:px-10">
            <motion.div
               initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               transition={{ duration: 0.25, ease: EASE }}
               className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
               <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground mb-2">
                     01 / Selected Work
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                     Project Showcase
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1.5">
                     Walk the curated 3D hallway gallery — drag, scroll, or
                     click any framed work to inspect.
                  </p>
               </div>

               <Link
                  href="/projects"
                  className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors duration-200">
                  <span>All Projects</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
               </Link>
            </motion.div>
         </div>

         <div className="max-w-7xl mx-auto sm:px-6 md:px-10">
            <div className="relative overflow-hidden">
               <HallwayGallery3D
                  projects={CURATED_PROJECTS}
                  showPortal
                  fullBleed
                  heightClass="h-[560px] sm:h-[680px] lg:h-[740px]"
               />
               {/* Feathered left/right edge fade blending seamlessly into page background */}
               <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-28 bg-gradient-to-r from-background via-background/50 to-transparent"
               />
               <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-28 bg-gradient-to-l from-background via-background/50 to-transparent"
               />
            </div>
         </div>
      </section>
   );
}
