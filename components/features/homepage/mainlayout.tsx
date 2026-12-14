"use client";

import Link from "next/link";
import {
   motion,
   useMotionValue,
   useReducedMotion,
   useSpring,
   useTransform,
} from "framer-motion";
import { ArrowUpRight, GraduationCap, MapPin } from "lucide-react";
import { HeroImage } from "@/components/features/homepage/heroimage";
import { HeroAmbientBg } from "@/components/features/homepage/hero-ambient-bg";

const EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];
const SPRING_CONFIG = { stiffness: 120, damping: 16, mass: 0.6 };

export default function Mainlayout() {
   const prefersReducedMotion = useReducedMotion();

   const rawX = useMotionValue(0);
   const rawY = useMotionValue(0);
   const smoothX = useSpring(rawX, SPRING_CONFIG);
   const smoothY = useSpring(rawY, SPRING_CONFIG);

   // Noticeable layered antigravity depth transforms (GPU-only translate, zero React re-renders)
   const badgeX = useTransform(smoothX, [-1, 1], [-12, 12]);
   const badgeY = useTransform(smoothY, [-1, 1], [-10, 10]);

   const titleX = useTransform(smoothX, [-1, 1], [-9, 9]);
   const titleY = useTransform(smoothY, [-1, 1], [-7, 7]);

   const bodyX = useTransform(smoothX, [-1, 1], [-6, 6]);
   const bodyY = useTransform(smoothY, [-1, 1], [-5, 5]);

   const ctaX = useTransform(smoothX, [-1, 1], [-14, 14]);
   const ctaY = useTransform(smoothY, [-1, 1], [-10, 10]);

   const portraitX = useTransform(smoothX, [-1, 1], [22, -22]);
   const portraitY = useTransform(smoothY, [-1, 1], [18, -18]);

   const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
      if (prefersReducedMotion || e.pointerType !== "mouse") return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      rawX.set(nx);
      rawY.set(ny);
   };

   const handlePointerLeave = () => {
      rawX.set(0);
      rawY.set(0);
   };

   const handleScrollToContact = () => {
      document.getElementById("contact")?.scrollIntoView({
         behavior: "smooth",
      });
   };

   return (
      <section
         onPointerMove={handlePointerMove}
         onPointerLeave={handlePointerLeave}
         className="relative isolate overflow-hidden border-b border-border bg-background text-foreground">
         <HeroAmbientBg className="absolute inset-0 pointer-events-none -z-10" />
         <div className="max-w-5xl mx-auto px-6 md:px-10 pt-28 pb-16 md:pt-36 md:pb-24">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-10 items-center">
               <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="md:col-span-7 flex flex-col items-start">
                  <motion.div
                     style={
                        prefersReducedMotion
                           ? undefined
                           : { x: badgeX, y: badgeY }
                     }
                     className="inline-flex items-center gap-2 rounded-md border border-border bg-secondary px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground mb-6">
                     <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                     <span>Designer &amp; Developer · Open to Work</span>
                  </motion.div>

                  <motion.h1
                     style={
                        prefersReducedMotion
                           ? undefined
                           : { x: titleX, y: titleY }
                     }
                     className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-foreground leading-[1.05] mb-5">
                     John Carl Aviso
                  </motion.h1>

                  <motion.p
                     style={
                        prefersReducedMotion
                           ? undefined
                           : { x: bodyX, y: bodyY }
                     }
                     className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-xl mb-6">
                     A 4th-year graduating BSIT student from Cordova Public
                     College building clean, performant web applications with a
                     sharp eye for design.
                  </motion.p>

                  <motion.div
                     style={
                        prefersReducedMotion
                           ? undefined
                           : { x: badgeX, y: badgeY }
                     }
                     className="flex flex-wrap items-center gap-2 mb-8">
                     <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
                        <GraduationCap className="h-3.5 w-3.5" />
                        BSIT Student
                     </span>
                     <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        Cebu, PH
                     </span>
                  </motion.div>

                  <motion.div
                     style={
                        prefersReducedMotion
                           ? undefined
                           : { x: ctaX, y: ctaY }
                     }
                     className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                     <Link
                        href="/projects"
                        className="group inline-flex items-center justify-center gap-2 rounded-md border border-foreground bg-foreground text-background px-5 py-2.5 text-sm font-medium transition-[background-color,transform] duration-200 ease-out [@media(hover:hover)]:hover:bg-foreground/90 active:scale-[0.97]">
                        <span>View Projects</span>
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5" />
                     </Link>

                     <button
                        type="button"
                        onClick={handleScrollToContact}
                        className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-card text-foreground px-5 py-2.5 text-sm font-medium cursor-pointer transition-[background-color,border-color,transform] duration-200 ease-out [@media(hover:hover)]:hover:bg-secondary [@media(hover:hover)]:hover:border-foreground/40 active:scale-[0.97]">
                        Message Me
                     </button>
                  </motion.div>
               </motion.div>

               <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: 0.08, ease: EASE }}
                  style={
                     prefersReducedMotion
                        ? undefined
                        : { x: portraitX, y: portraitY }
                  }
                  className="md:col-span-5">
                  <HeroImage />
               </motion.div>
            </div>
         </div>
      </section>
   );
}
