"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";

const EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function EducationExperience() {
   return (
      <section className="border-t border-border">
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

            <motion.div
               initial={{ opacity: 0, y: 12 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               transition={{ duration: 0.25, ease: EASE }}
               className="relative border-l border-border pl-6 md:pl-8">
               <span className="absolute -left-[4.5px] top-1.5 h-2 w-2 rounded-full bg-foreground" />

               <div className="rounded-lg border border-border bg-card p-6 md:p-8">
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
                     <span className="inline-flex items-center gap-1.5 rounded border border-border bg-secondary px-3 py-1 font-mono text-xs text-foreground">
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        TESDA NC II — Creative Web Design
                     </span>
                     <span className="inline-flex items-center rounded border border-border bg-secondary px-3 py-1 font-mono text-xs text-muted-foreground">
                        4th Year · Graduating
                     </span>
                     <span className="inline-flex items-center rounded border border-border bg-secondary px-3 py-1 font-mono text-xs text-muted-foreground">
                        BSIT
                     </span>
                  </div>
               </div>
            </motion.div>
         </div>
      </section>
   );
}
