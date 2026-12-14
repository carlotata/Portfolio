"use client";

interface HallwaySkeletonProps {
   heightClass?: string;
   className?: string;
}

export function HallwaySkeleton({
   heightClass = "h-[520px] sm:h-[600px] lg:h-[640px]",
   className = "",
}: HallwaySkeletonProps) {
   return (
      <div
         aria-hidden="true"
         className={`relative w-full ${heightClass} overflow-hidden bg-background select-none ${className}`.trim()}>
         {/* Subtle architectural corridor floor/ceiling gradient */}
         <div className="absolute inset-0 bg-gradient-to-b from-secondary/50 via-background to-secondary/40" />

         {/* Recessed ceiling downlight placeholders */}
         <div className="absolute inset-x-0 top-10 flex items-center justify-center gap-24 sm:gap-36 opacity-50">
            <span className="h-2.5 w-10 rounded-full bg-border animate-pulse motion-reduce:animate-none" />
            <span className="h-3 w-12 rounded-full bg-border animate-pulse motion-reduce:animate-none" />
            <span className="hidden sm:inline-block h-2.5 w-10 rounded-full bg-border animate-pulse motion-reduce:animate-none" />
         </div>

         {/* Perspective framed artwork placeholders along the curved wall */}
         <div className="absolute inset-0 flex items-center justify-center gap-6 sm:gap-10 px-8">
            <div className="hidden sm:block w-36 h-24 rounded-md border border-border/70 bg-secondary/50 animate-pulse motion-reduce:animate-none opacity-55" />
            <div className="w-64 sm:w-80 h-44 sm:h-52 rounded-lg border border-border bg-secondary/70 animate-pulse motion-reduce:animate-none flex flex-col justify-end p-4">
               <div className="h-2 w-20 rounded bg-border/80 mb-2" />
               <div className="h-3 w-36 rounded bg-border" />
            </div>
            <div className="hidden md:block w-36 h-24 rounded-md border border-border/70 bg-secondary/50 animate-pulse motion-reduce:animate-none opacity-55" />
         </div>

         {/* Matching Bottom Navigation HUD skeleton (zero CLS) */}
         <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5 pr-24 sm:pr-28">
            <div className="flex items-center gap-2">
               <span className="h-11 w-11 sm:h-9 sm:w-9 rounded-md border border-border bg-card/80 animate-pulse motion-reduce:animate-none" />
               <span className="h-11 w-11 sm:h-9 sm:w-9 rounded-md border border-border bg-card/80 animate-pulse motion-reduce:animate-none" />
               <span className="ml-1 h-3.5 w-12 rounded bg-border/80 animate-pulse motion-reduce:animate-none" />
            </div>
            <span className="h-8 w-20 rounded-md border border-border bg-card/80 animate-pulse motion-reduce:animate-none" />
         </div>
      </div>
   );
}
