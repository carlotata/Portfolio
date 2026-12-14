"use client";

import { motion, useReducedMotion } from "framer-motion";

const EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

interface RevealTextProps {
   children: React.ReactNode;
   delay?: number;
   className?: string;
}

export function RevealText({
   children,
   delay = 0,
   className = "",
}: RevealTextProps) {
   const prefersReducedMotion = useReducedMotion();

   return (
      <span className={`inline-block overflow-hidden align-bottom ${className}`.trim()}>
         <motion.span
            initial={prefersReducedMotion ? false : { y: "105%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 0.42, delay, ease: EASE }}
            className="inline-block will-change-transform">
            {children}
         </motion.span>
      </span>
   );
}
