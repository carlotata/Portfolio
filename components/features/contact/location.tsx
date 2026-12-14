"use client";

export function Location() {
   return (
      <section className="py-12 md:py-16 max-w-5xl mx-auto px-6 md:px-10 w-full">
         <div className="flex items-center gap-3 mb-8">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-foreground">
               Location
            </span>
            <div className="flex-1 h-px bg-border" />
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
               04
            </span>
         </div>

         <div className="w-full rounded-xl overflow-hidden border border-border bg-card">
            <div className="w-full h-96 sm:h-[460px] bg-secondary">
               <iframe
                  title="Cebu City, Philippines Map"
                  width="100%"
                  height="100%"
                  className="border-0 grayscale contrast-[1.05] dark:invert dark:hue-rotate-180 dark:opacity-85"
                  loading="lazy"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=123.78%2C10.24%2C123.98%2C10.38&layer=mapnik&marker=10.3157%2C123.8854"
               />
            </div>
            <div className="px-5 py-3 border-t border-border flex items-center justify-between">
               <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  Cebu City, Philippines
               </span>
               <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  UTC+8
               </span>
            </div>
         </div>
      </section>
   );
}
