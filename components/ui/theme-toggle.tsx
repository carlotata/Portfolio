"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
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
   );
}
