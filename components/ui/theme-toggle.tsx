"use client";

import { useTheme } from "next-themes";
import { flushSync } from "react-dom";
import {
   useEffect,
   useRef,
   useSyncExternalStore,
   type MouseEvent,
} from "react";

const emptySubscribe = () => () => {};

type DocumentWithViewTransition = Document & {
   startViewTransition?: (callback: () => void) => {
      ready: Promise<void>;
   };
};

interface ModeToggleProps {
   onToggle?: () => void;
}

export function ModeToggle({ onToggle }: ModeToggleProps) {
   const { setTheme, resolvedTheme } = useTheme();
   const rippleTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
   const mounted = useSyncExternalStore(
      emptySubscribe,
      () => true,
      () => false
   );

   useEffect(() => {
      return () => {
         rippleTimersRef.current.forEach((timer) => clearTimeout(timer));
         rippleTimersRef.current = [];
      };
   }, []);

   if (!mounted) return <div className="h-8 w-8" aria-hidden="true" />;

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
         rippleTimersRef.current.forEach((timer) => clearTimeout(timer));
         rippleTimersRef.current = [];

         const dispatchWaterRipple = () => {
            window.dispatchEvent(
               new CustomEvent("bee-ripple", { detail: { x, y } })
            );
         };

         // Dispatch 2 concentric water ripples from the toggle button center
         dispatchWaterRipple();
         rippleTimersRef.current = [
            setTimeout(() => {
               dispatchWaterRipple();
            }, 110),
         ];
      }

      const savedScrollY = window.scrollY;

      if (typeof doc.startViewTransition === "function" && !prefersReducedMotion) {
         const transition = doc.startViewTransition(() => {
            flushSync(() => {
               setTheme(nextTheme);
            });
         });

         transition.ready.then(() => {
            if (Math.abs(window.scrollY - savedScrollY) > 2) {
               window.scrollTo({ top: savedScrollY, behavior: "instant" as ScrollBehavior });
            }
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
      <button
         type="button"
         onClick={handleToggle}
         className="relative inline-flex h-8 w-8 items-center justify-center text-muted-foreground transition-[color,transform] duration-150 ease-out [@media(hover:hover)]:hover:text-foreground active:scale-[0.94] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 rounded-sm"
         aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
         title={isDark ? "Switch to light mode" : "Switch to dark mode"}>
         {/* Custom editorial Sun */}
         <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={`absolute transition-[transform,opacity] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
               isDark
                  ? "scale-90 rotate-90 opacity-0"
                  : "scale-100 rotate-0 opacity-100"
            }`}>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2.5v2.2M12 19.3v2.2M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2.5 12h2.2M19.3 12h2.2M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56" />
         </svg>

         {/* Custom editorial Crescent Moon */}
         <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={`absolute transition-[transform,opacity] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
               isDark
                  ? "scale-100 rotate-0 opacity-100"
                  : "scale-90 -rotate-90 opacity-0"
            }`}>
            <path d="M20.2 14.4A8.5 8.5 0 0 1 9.6 3.8a8.5 8.5 0 1 0 10.6 10.6Z" />
         </svg>

         <span className="sr-only">Toggle theme</span>
      </button>
   );
}
