"use client";

import { useState } from "react";

export function HeroImage() {
   const [isToggled, setIsToggled] = useState(false);

   return (
      <button
         type="button"
         onClick={() => setIsToggled((prev) => !prev)}
         aria-label={
            isToggled ? "Show stylized portrait" : "Show real portrait"
         }
         className="group relative block w-full aspect-4/5 max-w-sm mx-auto overflow-hidden rounded-lg border border-border bg-secondary cursor-pointer transition-transform duration-200 active:scale-[0.97] text-left">
         <img
            src="/additionals/3d.png"
            alt="John Carl Aviso stylized portrait"
            className={`absolute inset-0 h-full w-full object-contain object-bottom transition-opacity duration-200 ease-out ${
               isToggled ? "opacity-0" : "opacity-100 group-hover:opacity-0"
            }`}
         />

         <img
            src="/additionals/profilenormal.png"
            alt="John Carl Aviso portrait"
            className={`absolute inset-0 h-full w-full object-contain object-bottom transition-opacity duration-200 ease-out dark:hidden ${
               isToggled ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
         />

         <img
            src="/additionals/profileabnormal.png"
            alt="John Carl Aviso portrait"
            className={`absolute inset-0 h-full w-full object-contain object-bottom transition-opacity duration-200 ease-out hidden dark:block ${
               isToggled ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
         />

         <span className="pointer-events-none absolute bottom-3 right-3 rounded border border-border bg-background/90 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {isToggled ? "Real" : "Click to toggle"}
         </span>
      </button>
   );
}
