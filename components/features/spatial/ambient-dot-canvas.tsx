"use client";

import { useEffect, useRef } from "react";

interface Ripple {
   x: number;
   y: number;
   r: number;
   maxR: number;
   a: number;
}

export function AmbientDotCanvas() {
   const canvasRef = useRef<HTMLCanvasElement | null>(null);

   useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const reducedMotion = window.matchMedia(
         "(prefers-reduced-motion: reduce)",
      ).matches;

      let w = 0;
      let h = 0;
      let dpr = 1;
      let rafId = 0;
      const SPACING = 32;
      const INFLUENCE = 160;
      const ptr = {
         tx: -9999,
         ty: -9999,
         x: -9999,
         y: -9999,
         active: false,
         s: 0,
      };
      const ripples: Ripple[] = [];

      const pushRipple = (cx: number, cy: number) => {
         if (reducedMotion) return;
         ripples.push({ x: cx, y: cy, r: 0, maxR: 360, a: 0.85 });
         if (ripples.length > 8) ripples.shift();
      };

      const draw = (now: number) => {
         ctx.clearRect(0, 0, w, h);
         const dark = document.documentElement.classList.contains("dark");
         const baseRgb = dark ? "166, 161, 151" : "23, 22, 20";
         const accentRgb = dark ? "240, 106, 58" : "217, 78, 31";
         const baseA = dark ? 0.13 : 0.1;
         const t = reducedMotion ? 0 : now * 0.00045;
         const cols = Math.ceil(w / SPACING) + 2;
         const rows = Math.ceil(h / SPACING) + 2;

         for (let i = ripples.length - 1; i >= 0; i--) {
            ripples[i].r += 6.5;
            ripples[i].a = Math.max(
               0,
               (1 - ripples[i].r / ripples[i].maxR) * 0.8,
            );
            if (ripples[i].r >= ripples[i].maxR) ripples.splice(i, 1);
         }

         for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
               let x = c * SPACING;
               let y = r * SPACING;
               let rad = 0.95;
               let a = baseA;
               let mix = 0;

               if (!reducedMotion) {
                  const wv = Math.sin(t + c * 0.28 + r * 0.24);
                  y += wv * 0.9;
                  if (ptr.s > 0.01) {
                     const dx = x - ptr.x;
                     const dy = y - ptr.y;
                     const dSq = dx * dx + dy * dy;
                     if (dSq < INFLUENCE * INFLUENCE) {
                        const d = Math.sqrt(dSq);
                        const f = 1 - d / INFLUENCE;
                        const e = f * f * ptr.s;
                        const inv = d > 0.01 ? 1 / d : 0;
                        x += dx * inv * e * 4.8;
                        y += dy * inv * e * 4.8 - e * 2.4;
                        rad = 0.95 + 1.45 * e;
                        a += 0.26 * e;
                        mix = Math.max(mix, e);
                     }
                  }
                  for (let k = 0; k < ripples.length; k++) {
                     const rp = ripples[k];
                     const dx = x - rp.x;
                     const dy = y - rp.y;
                     const band = Math.abs(
                        Math.sqrt(dx * dx + dy * dy) - rp.r,
                     );
                     if (band < 38) {
                        const wf = (1 - band / 38) * rp.a;
                        rad += 1.15 * wf;
                        a += 0.2 * wf;
                        mix = Math.max(mix, wf * 0.85);
                     }
                  }
               }

               ctx.fillStyle =
                  mix > 0.22
                     ? `rgba(${accentRgb}, ${Math.min(Math.max(a, 0.06), 0.56).toFixed(3)})`
                     : `rgba(${baseRgb}, ${Math.min(Math.max(a, 0.04), 0.45).toFixed(3)})`;
               ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
            }
         }
      };

      const resize = () => {
         w = window.innerWidth;
         h = window.innerHeight;
         dpr = Math.min(window.devicePixelRatio || 1, 1.5);
         canvas.width = Math.floor(w * dpr);
         canvas.height = Math.floor(h * dpr);
         ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
         if (reducedMotion) draw(0);
      };

      const tick = (now: number) => {
         if (ptr.active) {
            if (ptr.x < -9000) {
               ptr.x = ptr.tx;
               ptr.y = ptr.ty;
            } else {
               ptr.x += (ptr.tx - ptr.x) * 0.14;
               ptr.y += (ptr.ty - ptr.y) * 0.14;
            }
            ptr.s += (1 - ptr.s) * 0.11;
         } else {
            ptr.s += (0 - ptr.s) * 0.08;
         }
         draw(now);
         rafId = requestAnimationFrame(tick);
      };

      const onPointerMove = (e: PointerEvent) => {
         ptr.tx = e.clientX;
         ptr.ty = e.clientY;
         ptr.active = true;
      };
      const onPointerDown = (e: PointerEvent) => {
         pushRipple(e.clientX, e.clientY);
      };
      const onPointerLeave = () => {
         ptr.active = false;
      };

      resize();
      if (!reducedMotion) {
         rafId = requestAnimationFrame(tick);
      }

      window.addEventListener("resize", resize, { passive: true });
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      document.addEventListener("pointerleave", onPointerLeave);

      return () => {
         cancelAnimationFrame(rafId);
         window.removeEventListener("resize", resize);
         window.removeEventListener("pointermove", onPointerMove);
         window.removeEventListener("pointerdown", onPointerDown);
         document.removeEventListener("pointerleave", onPointerLeave);
      };
   }, []);

   return (
      <div className="ambient-bg" aria-hidden="true">
         <canvas ref={canvasRef} />
      </div>
   );
}
