"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const VERTEX_SHADER = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPixelRatio;

  attribute vec3 aStartPos;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aDelay;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float localP = clamp((uProgress - aDelay) / max(0.001, 1.0 - aDelay), 0.0, 1.0);
    // Smooth cubic ease-out so particles stay fluid right into the crossfade
    float eased = 1.0 - pow(1.0 - localP, 3.0);

    vec3 pos = mix(aStartPos, position, eased);

    // Subtle pointer-reactive magnetic drift while morphing
    float drift = (1.0 - eased) * 0.14;
    pos.x += sin(uTime * 1.4 + position.y * 4.0) * drift + uPointer.x * 0.06 * (1.0 - eased * 0.65);
    pos.y += cos(uTime * 1.2 + position.x * 4.0) * drift + uPointer.y * 0.06 * (1.0 - eased * 0.65);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * uPixelRatio * (1.15 - 0.15 * eased);

    vColor = aColor;
    vAlpha = smoothstep(0.0, 0.25, localP);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uFadeOut;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = dot(c, c);
    if (d > 0.25) discard;
    float soft = smoothstep(0.25, 0.04, d);
    gl_FragColor = vec4(vColor, vAlpha * soft * (1.0 - uFadeOut));
  }
`;

export function HeroImage() {
   const canvasHostRef = useRef<HTMLDivElement | null>(null);
   const [revealed, setRevealed] = useState(false);

   useEffect(() => {
      const host = canvasHostRef.current;
      if (!host) return;

      const prefersReduced =
         typeof window !== "undefined" &&
         window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReduced) {
         const id = requestAnimationFrame(() => setRevealed(true));
         return () => cancelAnimationFrame(id);
      }

      // Bulletproof safety fallback: portrait is 100% guaranteed visible
      const safetyTimer = window.setTimeout(() => setRevealed(true), 2200);

      let disposed = false;
      let rafId: number | null = null;
      let isVisible = true;

      const width = host.clientWidth || 440;
      const height = host.clientHeight || 550;

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1.25, -1.25, 0.1, 10);
      camera.position.z = 3;

      const renderer = new THREE.WebGLRenderer({
         antialias: true,
         alpha: true,
         powerPreference: "high-performance",
      });
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      host.appendChild(renderer.domElement);

      const pointer = new THREE.Vector2(0, 0);
      const pointerTarget = new THREE.Vector2(0, 0);

      const onPointerMove = (e: PointerEvent) => {
         const rect = host.getBoundingClientRect();
         if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
         ) {
            pointerTarget.set(0, 0);
            return;
         }
         pointerTarget.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
         pointerTarget.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });

      let pointsGeometry: THREE.BufferGeometry | null = null;
      let pointsMaterial: THREE.ShaderMaterial | null = null;

      const img = new Image();
      img.crossOrigin = "anonymous";

      let morphStarted = false;
      const startMorph = () => {
         if (disposed || morphStarted) return;
         morphStarted = true;

         // Sample portrait onto a 96x120 grid for fast, silky GPU particle morph
         const sampleW = 96;
         const sampleH = 120;
         const offscreen = document.createElement("canvas");
         offscreen.width = sampleW;
         offscreen.height = sampleH;
         const ctx = offscreen.getContext("2d");
         if (!ctx) {
            setRevealed(true);
            return;
         }
         let pixels: Uint8ClampedArray;
         try {
            ctx.drawImage(img, 0, 0, sampleW, sampleH);
            pixels = ctx.getImageData(0, 0, sampleW, sampleH).data;
         } catch {
            setRevealed(true);
            return;
         }

         const targetPositions: number[] = [];
         const startPositions: number[] = [];
         const colors: number[] = [];
         const sizes: number[] = [];
         const delays: number[] = [];

         let seed = 90210;
         const rand = () => {
            seed = (seed * 16807) % 2147483647;
            return (seed - 1) / 2147483646;
         };

         for (let y = 0; y < sampleH; y++) {
            for (let x = 0; x < sampleW; x++) {
               const idx = (y * sampleW + x) * 4;
               const alpha = pixels[idx + 3];
               if (alpha < 40) continue;

               const nx = (x / (sampleW - 1)) * 2 - 1;
               const ny = (1 - y / (sampleH - 1)) * 2.5 - 1.25;

               targetPositions.push(nx, ny, 0);

               // Dispersed initial cloud with depth
               const angle = rand() * Math.PI * 2;
               const radius = 0.28 + rand() * 0.85;
               startPositions.push(
                  nx + Math.cos(angle) * radius,
                  ny + Math.sin(angle) * radius * 0.75 + 0.12,
                  (rand() - 0.5) * 1.4,
               );

               colors.push(
                  pixels[idx] / 255,
                  pixels[idx + 1] / 255,
                  pixels[idx + 2] / 255,
               );
               sizes.push(3.6 + rand() * 1.8);
               delays.push((y / sampleH) * 0.22 + rand() * 0.14);
            }
         }

         pointsGeometry = new THREE.BufferGeometry();
         pointsGeometry.setAttribute(
            "position",
            new THREE.Float32BufferAttribute(targetPositions, 3),
         );
         pointsGeometry.setAttribute(
            "aStartPos",
            new THREE.Float32BufferAttribute(startPositions, 3),
         );
         pointsGeometry.setAttribute(
            "aColor",
            new THREE.Float32BufferAttribute(colors, 3),
         );
         pointsGeometry.setAttribute(
            "aSize",
            new THREE.Float32BufferAttribute(sizes, 1),
         );
         pointsGeometry.setAttribute(
            "aDelay",
            new THREE.Float32BufferAttribute(delays, 1),
         );

         pointsMaterial = new THREE.ShaderMaterial({
            vertexShader: VERTEX_SHADER,
            fragmentShader: FRAGMENT_SHADER,
            transparent: true,
            depthWrite: false,
            uniforms: {
               uProgress: { value: 0 },
               uTime: { value: 0 },
               uPointer: { value: pointer },
               uPixelRatio: { value: dpr },
               uFadeOut: { value: 0 },
            },
         });

         const points = new THREE.Points(pointsGeometry, pointsMaterial);
         scene.add(points);

         const startTime = performance.now();
         const morphDurationMs = 980;
         const crossfadeStartProgress = 0.62;
         const crossfadeMs = 460;
         let markedRevealed = false;

         const animate = (now: number) => {
            if (disposed) {
               rafId = null;
               return;
            }
            if (!isVisible) {
               rafId = requestAnimationFrame(animate);
               return;
            }
            const elapsed = now - startTime;
            const progress = Math.min(1, elapsed / morphDurationMs);

            pointer.x += (pointerTarget.x - pointer.x) * 0.08;
            pointer.y += (pointerTarget.y - pointer.y) * 0.08;

            if (pointsMaterial) {
               pointsMaterial.uniforms.uProgress.value = progress;
               pointsMaterial.uniforms.uTime.value = elapsed * 0.001;

               if (progress >= crossfadeStartProgress) {
                  if (!markedRevealed) {
                     markedRevealed = true;
                     setRevealed(true);
                  }
                  const crossfadeElapsed =
                     elapsed - morphDurationMs * crossfadeStartProgress;
                  const fade = Math.min(1, Math.max(0, crossfadeElapsed / crossfadeMs));
                  // Smoothstep fade-out so particles dissolve seamlessly into the portrait
                  pointsMaterial.uniforms.uFadeOut.value =
                     fade * fade * (3 - 2 * fade);

                  if (fade >= 1) {
                     renderer.render(scene, camera);
                     rafId = null;
                     // Free WebGL context once portrait is fully revealed
                     window.removeEventListener("pointermove", onPointerMove);
                     pointsGeometry?.dispose();
                     pointsMaterial?.dispose();
                     renderer.dispose();
                     if (renderer.domElement.parentNode === host) {
                        host.removeChild(renderer.domElement);
                     }
                     return;
                  }
               }
            }

            renderer.render(scene, camera);
            rafId = requestAnimationFrame(animate);
         };

         rafId = requestAnimationFrame(animate);
      };

      img.onload = startMorph;
      img.onerror = () => setRevealed(true);
      img.src = "/additionals/hero-portrait.png";
      if (img.complete && img.naturalWidth > 0) {
         startMorph();
      }

      const observer = new IntersectionObserver(
         (entries) => {
            isVisible = entries[0]?.isIntersecting ?? true;
         },
         { threshold: 0.05 },
      );
      observer.observe(host);

      return () => {
         disposed = true;
         window.clearTimeout(safetyTimer);
         observer.disconnect();
         if (rafId !== null) cancelAnimationFrame(rafId);
         window.removeEventListener("pointermove", onPointerMove);
         pointsGeometry?.dispose();
         pointsMaterial?.dispose();
         renderer.dispose();
         if (renderer.domElement.parentNode === host) {
            host.removeChild(renderer.domElement);
         }
      };
   }, []);

   return (
      <div className="group relative w-full aspect-4/5 max-w-sm mx-auto">
         {/* Natural unclipped ambient studio light spread behind the transparent portrait */}
         <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-16 -z-10 bg-[radial-gradient(ellipse_62%_58%_at_50%_44%,rgba(26,25,23,0.06)_0%,rgba(26,25,23,0.02)_42%,transparent_72%)] dark:bg-[radial-gradient(ellipse_64%_60%_at_50%_42%,rgba(255,242,220,0.15)_0%,rgba(255,238,210,0.05)_38%,transparent_72%)]"
         />

         {/* Matching 1.5px square-dot grid masked with a soft radial feather behind the portrait */}
         <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-12 -z-10 opacity-[0.06] transition-opacity duration-200 ease-out [@media(hover:hover)]:group-hover:opacity-[0.14]"
            style={{
               backgroundImage:
                  "conic-gradient(at 1.5px 1.5px, transparent 270deg, var(--foreground) 0)",
               backgroundSize: "24px 24px",
               maskImage:
                  "radial-gradient(ellipse 68% 64% at 50% 48%, black 22%, transparent 74%)",
               WebkitMaskImage:
                  "radial-gradient(ellipse 68% 64% at 50% 48%, black 22%, transparent 74%)",
            }}
         />

         {/* Three.js GPU particle-to-portrait entrance canvas */}
         <div
            ref={canvasHostRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
         />

         {/* Crisp full-resolution transparent portrait crossfading in as particles converge */}
         <img
            src="/additionals/hero-portrait.png"
            alt="John Carl Aviso portrait"
            decoding="sync"
            fetchPriority="high"
            className={`pointer-events-none relative z-0 h-full w-full object-contain object-bottom pt-2 select-none transition-opacity duration-300 ease-out drop-shadow-[0_14px_24px_rgba(26,25,23,0.12)] dark:contrast-[1.06] dark:drop-shadow-[0_18px_32px_rgba(0,0,0,0.55)] ${
               revealed ? "opacity-100" : "opacity-0"
            }`}
         />

         {/* Soft bottom fade grounding the torso seamlessly into the page background */}
         <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16 bg-gradient-to-t from-background via-background/45 to-transparent"
         />
      </div>
   );
}
