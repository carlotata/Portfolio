export function HeroImage() {
   return (
      <div className="relative w-full aspect-4/5 max-w-sm mx-auto">
         {/* Natural unclipped ambient studio light spread behind the transparent portrait */}
         <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-16 -z-10 bg-[radial-gradient(ellipse_62%_58%_at_50%_44%,rgba(26,25,23,0.06)_0%,rgba(26,25,23,0.02)_42%,transparent_72%)] dark:bg-[radial-gradient(ellipse_64%_60%_at_50%_42%,rgba(255,242,220,0.15)_0%,rgba(255,238,210,0.05)_38%,transparent_72%)]"
         />

         {/* Immediate full-resolution transparent portrait (zero opacity-0 flash, zero hover movement) */}
         <img
            src="/additionals/hero-portrait.png"
            alt="John Carl Aviso portrait"
            className="pointer-events-none relative z-0 h-full w-full object-contain object-bottom pt-2 select-none drop-shadow-[0_14px_24px_rgba(26,25,23,0.12)] dark:brightness-[0.95] dark:contrast-[1.05] dark:drop-shadow-[0_18px_32px_rgba(0,0,0,0.55)]"
         />

         {/* Soft bottom fade grounding the torso seamlessly into the page background */}
         <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16 bg-gradient-to-t from-background via-background/45 to-transparent"
         />
      </div>
   );
}
