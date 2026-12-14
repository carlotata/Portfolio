"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

interface HeroAmbientBgProps {
   className?: string;
}

export function HeroAmbientBg({
   className = "absolute inset-0 pointer-events-none -z-10",
}: HeroAmbientBgProps) {
   const canvasRef = useRef<HTMLCanvasElement>(null);
   const { resolvedTheme } = useTheme();
   const themeRef = useRef<string | undefined>(resolvedTheme);

   useEffect(() => {
      themeRef.current = resolvedTheme;
   }, [resolvedTheme]);

   useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const reducedMotionQuery = window.matchMedia(
         "(prefers-reduced-motion: reduce)"
      );
      let prefersReducedMotion = reducedMotionQuery.matches;

      let width = 0;
      let height = 0;
      let dpr = 1;
      let rafId: number | null = null;

      // Spring-smoothed pointer coordinates in canvas CSS pixels
      const pointer = {
         targetX: -9999,
         targetY: -9999,
         x: -9999,
         y: -9999,
         active: false,
         strength: 0,
      };

      const SPACING = 28;
      const BASE_RADIUS = 1.05;
      const MAX_LIFT_RADIUS = 2.35;
      const INFLUENCE_RADIUS = 160;

      const getInkRgb = () =>
         themeRef.current === "dark" ? "242, 242, 239" : "17, 17, 16";

      const drawFrame = (timeMs: number, staticMode: boolean) => {
         if (width === 0 || height === 0) return;

         ctx.clearRect(0, 0, width, height);

         const rgb = getInkRgb();
         const isDark = themeRef.current === "dark";
         const baseAlpha = isDark ? 0.14 : 0.12;
         const boostAlpha = isDark ? 0.34 : 0.28;

         const t = staticMode ? 0 : timeMs * 0.00055;
         const cols = Math.ceil(width / SPACING) + 2;
         const rows = Math.ceil(height / SPACING) + 2;
         const offsetX = ((width % SPACING) * 0.5) - SPACING * 0.5;
         const offsetY = ((height % SPACING) * 0.5) - SPACING * 0.5;

         for (let row = 0; row < rows; row++) {
            const baseY = offsetY + row * SPACING;
            for (let col = 0; col < cols; col++) {
               const baseX = offsetX + col * SPACING;

               let x = baseX;
               let y = baseY;
               let radius = BASE_RADIUS;
               let alpha = baseAlpha;

               if (!staticMode) {
                  // Gentle ambient editorial drift
                  const wave = Math.sin(t + col * 0.35 + row * 0.25);
                  const driftX = Math.cos(t * 0.8 + row * 0.3) * 1.1;
                  const driftY = wave * 1.1;
                  x += driftX;
                  y += driftY;
                  alpha += wave * 0.025;

                  // Cursor proximity lift & glow
                  if (pointer.strength > 0.005) {
                     const dx = x - pointer.x;
                     const dy = y - pointer.y;
                     const distSq = dx * dx + dy * dy;
                     const maxDistSq = INFLUENCE_RADIUS * INFLUENCE_RADIUS;

                     if (distSq < maxDistSq) {
                        const dist = Math.sqrt(distSq);
                        const falloff = 1 - dist / INFLUENCE_RADIUS;
                        const eased = falloff * falloff * pointer.strength;

                        // Subtle upward editorial lift + radial push
                        const push = eased * 4.5;
                        const invDist = dist > 0.001 ? 1 / dist : 0;
                        x += dx * invDist * push;
                        y += dy * invDist * push - eased * 3.0;

                        radius =
                           BASE_RADIUS +
                           (MAX_LIFT_RADIUS - BASE_RADIUS) * eased;
                        alpha += boostAlpha * eased;
                     }
                  }
               }

               ctx.beginPath();
               ctx.arc(x, y, radius, 0, Math.PI * 2);
               ctx.fillStyle = `rgba(${rgb}, ${Math.min(Math.max(alpha, 0.04), 0.65).toFixed(3)})`;
               ctx.fill();
            }
         }
      };

      const resize = () => {
         const rect = canvas.getBoundingClientRect();
         width = Math.max(0, Math.floor(rect.width));
         height = Math.max(0, Math.floor(rect.height));
         dpr = Math.min(window.devicePixelRatio || 1, 2);

         canvas.width = Math.floor(width * dpr);
         canvas.height = Math.floor(height * dpr);
         ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

         if (prefersReducedMotion) {
            drawFrame(0, true);
         }
      };

      const tick = (now: number) => {
         // Spring-like exponential smoothing for pointer position & presence
         const lerp = 0.12;
         if (pointer.active) {
            if (pointer.x < -9000) {
               pointer.x = pointer.targetX;
               pointer.y = pointer.targetY;
            } else {
               pointer.x += (pointer.targetX - pointer.x) * lerp;
               pointer.y += (pointer.targetY - pointer.y) * lerp;
            }
            pointer.strength += (1 - pointer.strength) * 0.1;
         } else {
            pointer.strength += (0 - pointer.strength) * 0.08;
         }

         drawFrame(now, false);
         rafId = window.requestAnimationFrame(tick);
      };

      const startLoop = () => {
         if (rafId !== null) window.cancelAnimationFrame(rafId);
         if (prefersReducedMotion) {
            rafId = null;
            drawFrame(0, true);
         } else {
            rafId = window.requestAnimationFrame(tick);
         }
      };

      const handlePointerMove = (e: PointerEvent) => {
         const rect = canvas.getBoundingClientRect();
         const relX = e.clientX - rect.left;
         const relY = e.clientY - rect.top;

         const inside =
            relX >= -40 &&
            relX <= rect.width + 40 &&
            relY >= -40 &&
            relY <= rect.height + 40;

         if (inside) {
            pointer.targetX = relX;
            pointer.targetY = relY;
            pointer.active = true;
         } else {
            pointer.active = false;
         }
      };

      const handlePointerLeave = () => {
         pointer.active = false;
      };

      const handleMotionChange = (e: MediaQueryListEvent) => {
         prefersReducedMotion = e.matches;
         startLoop();
      };

      resize();
      startLoop();

      const resizeObserver = new ResizeObserver(() => resize());
      resizeObserver.observe(canvas);

      window.addEventListener("pointermove", handlePointerMove, {
         passive: true,
      });
      document.addEventListener("pointerleave", handlePointerLeave);
      reducedMotionQuery.addEventListener("change", handleMotionChange);

      return () => {
         if (rafId !== null) window.cancelAnimationFrame(rafId);
         resizeObserver.disconnect();
         window.removeEventListener("pointermove", handlePointerMove);
         document.removeEventListener("pointerleave", handlePointerLeave);
         reducedMotionQuery.removeEventListener("change", handleMotionChange);
      };
   }, [resolvedTheme]);

   return (
      <div
         aria-hidden="true"
         className={className}
         style={{
            maskImage:
               "radial-gradient(ellipse 80% 75% at 50% 45%, black 35%, transparent 100%)",
            WebkitMaskImage:
               "radial-gradient(ellipse 80% 75% at 50% 45%, black 35%, transparent 100%)",
         }}>
         <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
   );
}
