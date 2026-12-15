"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const CURTAIN_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];
const PRELOAD_ASSETS = [
   "/additionals/hero-portrait.png",
   "/projectscreenshot/christening-inv.jpg",
   "/projectscreenshot/liveness.png",
   "/projectscreenshot/attendance-app.png",
];

export function OnboardingPreloader() {
   const [visible, setVisible] = useState(false);
   const [progress, setProgress] = useState(0);

   useEffect(() => {
      if (typeof window === "undefined") return;

      const prefersReduced = window.matchMedia(
         "(prefers-reduced-motion: reduce)",
      ).matches;
      const alreadyOnboarded =
         sessionStorage.getItem("portfolio-onboarded") === "1";

      if (prefersReduced || alreadyOnboarded) {
         return;
      }

      const showId = requestAnimationFrame(() => setVisible(true));
      let loadedCount = 0;
      let finished = false;
      const total = PRELOAD_ASSETS.length;

      const markDone = () => {
         if (finished) return;
         finished = true;
         setProgress(100);
         sessionStorage.setItem("portfolio-onboarded", "1");
         window.setTimeout(() => setVisible(false), 260);
      };

      const onAssetSettled = () => {
         loadedCount += 1;
         const pct = Math.min(95, Math.round((loadedCount / total) * 85) + 10);
         setProgress((prev) => Math.max(prev, pct));
         if (loadedCount >= total) {
            window.setTimeout(markDone, 180);
         }
      };

      // Smooth baseline progress ticker so the counter feels alive
      const tickId = window.setInterval(() => {
         setProgress((prev) => (prev < 92 ? prev + 6 : prev));
      }, 90);

      // Warm up lazy-loaded 3D chunks in the background so scrolling is instant
      void import("@/components/common/hallway-gallery-3d");
      void import("@/components/common/tech-mosaic-wall-3d");

      // Preload critical hero & showcase images
      for (const src of PRELOAD_ASSETS) {
         const img = new Image();
         img.onload = onAssetSettled;
         img.onerror = onAssetSettled;
         img.src = src;
      }

      // Hard cap so onboarding never stalls on slow networks
      const safetyId = window.setTimeout(markDone, 1450);

      return () => {
         cancelAnimationFrame(showId);
         window.clearInterval(tickId);
         window.clearTimeout(safetyId);
      };
   }, []);

   return (
      <AnimatePresence>
         {visible && (
            <motion.div
               initial={{ y: "0%" }}
               exit={{ y: "-100%" }}
               transition={{ duration: 0.48, ease: CURTAIN_EASE }}
               aria-label="Loading portfolio"
               role="status"
               className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-background text-foreground px-6 select-none">
               <div className="w-full max-w-xs flex flex-col items-center gap-5">
                  <div className="flex flex-col items-center gap-1.5 text-center">
                     <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
                        Portfolio · 2026
                     </span>
                     <p className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                        John Carl Aviso
                     </p>
                  </div>

                  <div className="w-full h-[2px] bg-border overflow-hidden rounded-full">
                     <div
                        className="h-full bg-foreground transition-[width] duration-150 ease-out"
                        style={{ width: `${progress}%` }}
                     />
                  </div>

                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground tabular-nums">
                     {String(progress).padStart(2, "0")}%
                  </span>
               </div>
            </motion.div>
         )}
      </AnimatePresence>
   );
}
