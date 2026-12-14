"use client";

import Link from "next/link";
import { ArrowUpRight, GraduationCap, MapPin } from "lucide-react";
import { HeroImage } from "@/components/features/homepage/heroimage";
import { HeroAmbientBg } from "@/components/features/homepage/hero-ambient-bg";

export default function Mainlayout() {
   const handleScrollToContact = () => {
      document.getElementById("contact")?.scrollIntoView({
         behavior: "smooth",
      });
   };

   return (
      <section className="relative isolate overflow-hidden border-b border-border bg-background text-foreground">
         <HeroAmbientBg className="absolute inset-0 pointer-events-none -z-10" />
         <div className="max-w-5xl mx-auto px-6 md:px-10 pt-28 pb-16 md:pt-36 md:pb-24">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-10 items-center">
               <div className="md:col-span-7 flex flex-col items-start">
                  <div className="inline-flex items-center gap-2 rounded-md border border-border bg-secondary px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground mb-6">
                     <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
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

                  <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                     <Link
                        href="/projects"
                        className="group inline-flex h-10 items-center justify-center gap-2 rounded-md border border-foreground bg-foreground text-background px-5 text-sm font-medium transition-[background-color,border-color,color,transform] duration-200 ease-out [@media(hover:hover)]:hover:bg-foreground/90 active:scale-[0.97]">
                        <span>View Projects</span>
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5" />
                     </Link>

                     <button
                        type="button"
                        onClick={handleScrollToContact}
                        className="group inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-card text-foreground px-5 text-sm font-medium cursor-pointer transition-[background-color,border-color,color,transform] duration-200 ease-out [@media(hover:hover)]:hover:bg-secondary [@media(hover:hover)]:hover:border-foreground/40 active:scale-[0.97]">
                        <span>Message Me</span>
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5" />
                     </button>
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
