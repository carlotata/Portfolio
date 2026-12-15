"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowUpRight, GraduationCap, MapPin } from "lucide-react";
import { HeroAmbientBg } from "@/components/features/homepage/hero-ambient-bg";

const HeroImage = dynamic(
   () =>
      import("@/components/features/homepage/heroimage").then((mod) => ({
         default: mod.HeroImage,
      })),
   {
      ssr: false,
      loading: () => (
         <div className="relative w-full aspect-4/5 max-w-sm mx-auto" />
      ),
   },
);

export default function Mainlayout() {
   return (
      <section className="relative isolate overflow-hidden bg-background text-foreground min-h-[calc(100dvh-4rem)] flex items-center">
         <HeroAmbientBg className="absolute inset-0 pointer-events-none -z-10" />
         <div className="max-w-5xl mx-auto px-6 md:px-10 py-10 md:py-14 w-full">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-10 items-center">
               <div className="md:col-span-7 flex flex-col items-start">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground mb-4">
                     <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                     <span>Designer &amp; Developer · Open to Work</span>
                  </div>

                  <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-foreground leading-[1.05] mb-5">
                     John Carl Aviso
                  </h1>

                  <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-xl mb-6">
                     A 4th-year graduating BSIT student from Cordova Public
                     College building clean, performant web applications with a
                     sharp eye for design.
                  </p>

                  <div className="flex flex-wrap items-center gap-2 mb-8">
                     <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
                        <GraduationCap className="h-3.5 w-3.5" />
                        BSIT Student
                     </span>
                     <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        Cebu, PH
                     </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
                     <Link
                        href="/projects"
                        className="group inline-flex h-10 flex-1 sm:flex-none sm:min-w-[164px] items-center justify-center gap-1.5 sm:gap-2 rounded-md border border-foreground bg-foreground text-background px-3.5 sm:px-5 text-xs sm:text-sm font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 ease-out [@media(hover:hover)]:hover:bg-foreground/90 active:scale-[0.97]">
                        <span>View Projects</span>
                        <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5" />
                     </Link>

                     <Link
                        href="/contact"
                        className="group inline-flex h-10 flex-1 sm:flex-none sm:min-w-[164px] items-center justify-center gap-1.5 sm:gap-2 rounded-md border border-border bg-card text-foreground px-3.5 sm:px-5 text-xs sm:text-sm font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 ease-out [@media(hover:hover)]:hover:bg-secondary [@media(hover:hover)]:hover:border-foreground/40 active:scale-[0.97]">
                        <span>Message Me</span>
                        <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5" />
                     </Link>
                  </div>
               </div>

               <div className="md:col-span-5">
                  <HeroImage />
               </div>
            </div>
         </div>
      </section>
   );
}
