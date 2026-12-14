"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import {
   useEffect,
   useRef,
   useState,
   useSyncExternalStore,
   type MouseEvent,
} from "react";

const emptySubscribe = () => () => {};

type DocumentWithViewTransition = Document & {
   startViewTransition?: (callback: () => void) => {
      ready: Promise<void>;
   };
};

interface BeeFlight {
   id: number;
   x: number;
   y: number;
}

interface ModeToggleProps {
   onToggle?: () => void;
}

export function ModeToggle({ onToggle }: ModeToggleProps) {
   const { setTheme, resolvedTheme } = useTheme();
   const [beeFlight, setBeeFlight] = useState<BeeFlight | null>(null);
   const beeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
   const mounted = useSyncExternalStore(
      emptySubscribe,
      () => true,
      () => false
   );

   useEffect(() => {
      return () => {
         if (beeTimerRef.current) {
            clearTimeout(beeTimerRef.current);
         }
      };
   }, []);

   if (!mounted) return <div className="w-9 h-9" aria-hidden="true" />;

   const isDark = resolvedTheme === "dark";

   const handleToggle = (event: MouseEvent<HTMLButtonElement>) => {
      const nextTheme = isDark ? "light" : "dark";
      const rect = event.currentTarget.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const maxRadius = Math.hypot(
         Math.max(x, window.innerWidth - x),
         Math.max(y, window.innerHeight - y)
      );

      const doc = document as DocumentWithViewTransition;
      const prefersReducedMotion = window.matchMedia(
         "(prefers-reduced-motion: reduce)"
      ).matches;

      if (!prefersReducedMotion) {
         if (beeTimerRef.current) {
            clearTimeout(beeTimerRef.current);
         }
         setBeeFlight({ id: Date.now(), x, y });
         beeTimerRef.current = setTimeout(() => {
            setBeeFlight(null);
            beeTimerRef.current = null;
         }, 450);
      }

      if (typeof doc.startViewTransition === "function" && !prefersReducedMotion) {
         const transition = doc.startViewTransition(() => {
            setTheme(nextTheme);
         });

         transition.ready.then(() => {
            document.documentElement.animate(
               {
                  clipPath: [
                     `circle(0px at ${x}px ${y}px)`,
                     `circle(${maxRadius}px at ${x}px ${y}px)`,
                  ],
               },
               {
                  duration: 420,
                  easing: "cubic-bezier(0.23, 1, 0.32, 1)",
                  pseudoElement: "::view-transition-new(root)",
               }
            );
         });
      } else {
         setTheme(nextTheme);
      }

      if (onToggle) {
         setTimeout(() => {
            onToggle();
         }, 40);
      }
   };

   return (
      <>
         <button
            type="button"
            onClick={handleToggle}
            className="relative w-9 h-9 flex items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-accent hover:cursor-pointer transition-[color,background-color,border-color,transform] duration-200 ease-out active:scale-[0.97]"
            aria-label="Toggle theme">
            <Sun
               className={`h-4 w-4 transition-[transform,opacity] duration-200 ease-out absolute ${
                  isDark
                     ? "scale-95 rotate-90 opacity-0"
                     : "scale-100 rotate-0 opacity-100"
               }`}
            />
            <Moon
               className={`h-4 w-4 transition-[transform,opacity] duration-200 ease-out absolute ${
                  isDark
                     ? "scale-100 rotate-0 opacity-100"
                     : "scale-95 -rotate-90 opacity-0"
               }`}
            />
            <span className="sr-only">Toggle theme</span>
         </button>

         {createPortal(
            <AnimatePresence>
               {beeFlight && (
                  <motion.div
                     key={beeFlight.id}
                     aria-hidden="true"
                     className="fixed top-0 left-0 pointer-events-none z-[100]"
                     initial={{
                        x: beeFlight.x - 10,
                        y: beeFlight.y - 10,
                        scale: 0.72,
                        opacity: 0,
                        rotate: -18,
                     }}
                     animate={{
                        x: [
                           beeFlight.x - 10,
                           beeFlight.x + 34,
                           beeFlight.x + 88,
                           beeFlight.x + 144,
                        ],
                        y: [
                           beeFlight.y - 10,
                           beeFlight.y - 34,
                           beeFlight.y - 18,
                           beeFlight.y - 50,
                        ],
                        scale: [0.72, 1.05, 1, 0.78],
                        opacity: [0, 1, 1, 0],
                        rotate: [-18, -32, -10, -26],
                     }}
                     exit={{ opacity: 0 }}
                     transition={{
                        duration: 0.42,
                        ease: [0.23, 1, 0.32, 1],
                        times: [0, 0.28, 0.72, 1],
                     }}>
                     <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        {/* Minimalist wings */}
                        <ellipse
                           cx="9"
                           cy="6.5"
                           rx="3.2"
                           ry="2.2"
                           transform="rotate(-24 9 6.5)"
                           fill="#FEF3C7"
                           fillOpacity="0.9"
                           stroke="#18181B"
                           strokeWidth="1"
                        />
                        <ellipse
                           cx="12.2"
                           cy="6.2"
                           rx="2.6"
                           ry="1.8"
                           transform="rotate(14 12.2 6.2)"
                           fill="#FEF3C7"
                           fillOpacity="0.85"
                           stroke="#18181B"
                           strokeWidth="1"
                        />
                        {/* Warm amber body */}
                        <ellipse
                           cx="10.2"
                           cy="11.5"
                           rx="5.4"
                           ry="3.6"
                           fill="#F59E0B"
                           stroke="#18181B"
                           strokeWidth="1.2"
                        />
                        {/* Ink stripes */}
                        <path
                           d="M8.5 8.2V14.8M11.3 8.1V14.9"
                           stroke="#18181B"
                           strokeWidth="1.35"
                           strokeLinecap="round"
                        />
                        {/* Stinger */}
                        <path
                           d="M4.8 11.5L3 12.2"
                           stroke="#18181B"
                           strokeWidth="1.2"
                           strokeLinecap="round"
                        />
                        {/* Eye */}
                        <circle cx="13.8" cy="10.8" r="0.85" fill="#18181B" />
                     </svg>
                  </motion.div>
               )}
            </AnimatePresence>,
            document.body
         )}
      </>
   );
}
