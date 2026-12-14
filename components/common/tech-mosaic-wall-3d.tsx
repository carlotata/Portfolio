"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import * as THREE from "three";

interface TechTileSpec {
   name: string;
   role: string;
   logo: string;
   invertInDark?: boolean;
}

// All technologies used across John Carl Aviso's GitHub projects (15 tiles = 5 per column x 3 columns)
const TECH_TILES: TechTileSpec[] = [
   // Column 0 (travels upward)
   {
      name: "React",
      role: "UI Library",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
   },
   {
      name: "TypeScript",
      role: "Language",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg",
   },
   {
      name: "HTML5",
      role: "Markup",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg",
   },
   {
      name: "Laravel",
      role: "Backend",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/laravel/laravel-original.svg",
   },
   {
      name: "Figma",
      role: "UI / UX",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg",
   },
   // Column 1 (center, travels downward)
   {
      name: "Next.js",
      role: "Framework",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg",
      invertInDark: true,
   },
   {
      name: "Tailwind CSS",
      role: "Styling",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg",
   },
   {
      name: "Node.js",
      role: "Runtime",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
   },
   {
      name: "PostgreSQL",
      role: "Database",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
   },
   {
      name: "Three.js",
      role: "3D / WebGL",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/threejs/threejs-original.svg",
      invertInDark: true,
   },
   // Column 2 (travels upward)
   {
      name: "JavaScript",
      role: "Language",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
   },
   {
      name: "CSS3",
      role: "Styling",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg",
   },
   {
      name: "PHP",
      role: "Backend",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/php/php-original.svg",
   },
   {
      name: "Vite",
      role: "Build Tool",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg",
   },
   {
      name: "Vercel",
      role: "Deployment",
      logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vercel/vercel-original.svg",
      invertInDark: true,
   },
];

const VERTEX_SHADER = /* glsl */ `
  uniform float uBend;
  uniform vec2 uHalfWall;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    float nx = worldPos.x / uHalfWall.x;
    float ny = worldPos.y / uHalfWall.y;
    // Concave perimeter bend: center sits deepest, outer left/right & top/bottom flare forward (+Z)
    worldPos.z += uBend * (nx * nx + 0.52 * ny * ny);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uRadius;
  varying vec2 vUv;

  float roundedRectSDF(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + vec2(r);
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 centered = vUv - vec2(0.5);
    float d = roundedRectSDF(centered, vec2(0.5), uRadius);
    float aa = max(fwidth(d), 0.0025);
    float alpha = 1.0 - smoothstep(-aa, aa, d);
    if (alpha < 0.01) discard;

    vec4 tex = texture2D(uTexture, vUv);
    gl_FragColor = vec4(tex.rgb, tex.a * alpha);
  }
`;

interface TilePalette {
   bg: string;
   bgGlow: string;
   border: string;
   title: string;
   role: string;
}

const LIGHT_TILE: TilePalette = {
   bg: "#F2EFE9",
   bgGlow: "rgba(255, 255, 255, 0.35)",
   border: "#E2DED6",
   title: "#1A1917",
   role: "#706C64",
};

const DARK_TILE: TilePalette = {
   bg: "#151513",
   bgGlow: "rgba(255, 245, 228, 0.03)",
   border: "#242320",
   title: "#F2EFE9",
   role: "#8E8A80",
};

function drawTechTileCanvas(
   canvas: HTMLCanvasElement,
   spec: TechTileSpec,
   img: HTMLImageElement | null,
   isDark: boolean,
) {
   const ctx = canvas.getContext("2d");
   if (!ctx) return;
   const size = canvas.width;
   const palette = isDark ? DARK_TILE : LIGHT_TILE;

   ctx.clearRect(0, 0, size, size);

   // Base card surface
   ctx.fillStyle = palette.bg;
   ctx.fillRect(0, 0, size, size);

   // Subtle top-center studio luminance
   const grad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.28,
      16,
      size * 0.5,
      size * 0.42,
      size * 0.62,
   );
   grad.addColorStop(0, palette.bgGlow);
   grad.addColorStop(1, "rgba(0,0,0,0)");
   ctx.fillStyle = grad;
   ctx.fillRect(0, 0, size, size);

   // Inner hairline border inset cleanly inside the rounded SDF edge
   ctx.strokeStyle = palette.border;
   ctx.lineWidth = 4;
   ctx.strokeRect(2, 2, size - 4, size - 4);

   // Devicon logo centered
   if (img && img.complete && img.naturalWidth > 0) {
      const iconSize = 188;
      const ix = (size - iconSize) / 2;
      const iy = size * 0.23;
      ctx.save();
      if (isDark && spec.invertInDark) {
         ctx.filter = "invert(1) brightness(1.08)";
      }
      ctx.drawImage(img, ix, iy, iconSize, iconSize);
      ctx.restore();
   }

   // Tech name + role label
   ctx.textAlign = "center";
   ctx.textBaseline = "middle";

   ctx.fillStyle = palette.title;
   ctx.font = "600 36px system-ui, -apple-system, sans-serif";
   ctx.fillText(spec.name, size / 2, size * 0.76);

   ctx.fillStyle = palette.role;
   ctx.font = "500 22px ui-monospace, SFMono-Regular, Menlo, monospace";
   ctx.fillText(spec.role.toUpperCase(), size / 2, size * 0.855);
}

interface TileCanvasEntry {
   canvas: HTMLCanvasElement;
   texture: THREE.CanvasTexture;
   spec: TechTileSpec;
   img: HTMLImageElement | null;
}

export interface TechMosaicWall3DProps {
   heightClass?: string;
   onPausedChange?: (paused: boolean) => void;
}

export function TechMosaicWall3D({
   heightClass = "h-[460px] sm:h-[520px]",
   onPausedChange,
}: TechMosaicWall3DProps) {
   const containerRef = useRef<HTMLDivElement | null>(null);
   const { resolvedTheme } = useTheme();
   const isDark = resolvedTheme === "dark";
   const isDarkRef = useRef(isDark);
   const tileEntriesRef = useRef<TileCanvasEntry[]>([]);

   const [isPaused, setIsPaused] = useState(false);
   const pausedRef = useRef(false);

   const togglePause = () => {
      pausedRef.current = !pausedRef.current;
      setIsPaused(pausedRef.current);
      onPausedChange?.(pausedRef.current);
   };

   // Redraw tile textures cleanly when Light/Dark theme toggles
   useEffect(() => {
      isDarkRef.current = isDark;
      for (const entry of tileEntriesRef.current) {
         drawTechTileCanvas(entry.canvas, entry.spec, entry.img, isDark);
         entry.texture.needsUpdate = true;
      }
   }, [isDark]);

   useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const prefersReduced =
         typeof window !== "undefined" &&
         window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
         pausedRef.current = true;
         const id = requestAnimationFrame(() => {
            setIsPaused(true);
            onPausedChange?.(true);
         });
         void id;
      }

      const width = container.clientWidth || 640;
      const height = container.clientHeight || 500;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 50);
      camera.position.set(0, 0, 5.2);
      camera.lookAt(0, 0, 0);

      const renderer = new THREE.WebGLRenderer({
         antialias: true,
         alpha: true,
         powerPreference: "high-performance",
      });
      const maxDpr = window.innerWidth < 768 ? 1.25 : 1.5;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.appendChild(renderer.domElement);

      const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

      // 1:1 Tweakit Curved Mosaic Wall proportions:
      // 3 columns, 1:1 square tiles, ~17% gutter, ~11.4% corner radius, concave perimeter bend
      const TILE_SIZE = 1.38;
      const STEP = TILE_SIZE * 1.17;
      const TILES_PER_COL = 5;
      const TOTAL_COL_HEIGHT = TILES_PER_COL * STEP;
      const HALF_COL_HEIGHT = TOTAL_COL_HEIGHT / 2;
      const HALF_WALL = new THREE.Vector2(STEP * 1.45, STEP * 1.65);
      const BEND_AMOUNT = 0.72;

      const sharedGeo = new THREE.PlaneGeometry(TILE_SIZE, TILE_SIZE, 10, 10);
      const materialsToDispose: THREE.Material[] = [];
      const texturesToDispose: THREE.Texture[] = [];
      const entries: TileCanvasEntry[] = [];

      interface TileMeshItem {
         mesh: THREE.Mesh;
         col: number;
         row: number;
         dir: number;
      }
      const tileItems: TileMeshItem[] = [];

      for (let col = 0; col < 3; col++) {
         const x = (col - 1) * STEP;
         // Outer columns (0, 2) travel upward (+1), center column (1) travels downward (-1)
         const dir = col === 1 ? -1 : 1;

         for (let row = 0; row < TILES_PER_COL; row++) {
            const spec = TECH_TILES[col * TILES_PER_COL + row];
            const canvas = document.createElement("canvas");
            canvas.width = 384;
            canvas.height = 384;

            const texture = new THREE.CanvasTexture(canvas);
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.anisotropy = maxAnisotropy;
            texturesToDispose.push(texture);

            const entry: TileCanvasEntry = {
               canvas,
               texture,
               spec,
               img: null,
            };
            entries.push(entry);

            // Initial text-only draw so tiles render immediately
            drawTechTileCanvas(canvas, spec, null, isDarkRef.current);
            texture.needsUpdate = true;

            // Load Devicon SVG and redraw tile cleanly
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => {
               entry.img = img;
               drawTechTileCanvas(canvas, spec, img, isDarkRef.current);
               texture.needsUpdate = true;
            };
            img.src = spec.logo;

            const mat = new THREE.ShaderMaterial({
               vertexShader: VERTEX_SHADER,
               fragmentShader: FRAGMENT_SHADER,
               transparent: true,
               uniforms: {
                  uTexture: { value: texture },
                  uRadius: { value: 0.114 },
                  uBend: { value: BEND_AMOUNT },
                  uHalfWall: { value: HALF_WALL },
               },
            });
            materialsToDispose.push(mat);

            const mesh = new THREE.Mesh(sharedGeo, mat);
            mesh.position.set(x, row * STEP - HALF_COL_HEIGHT, 0);
            scene.add(mesh);
            tileItems.push({ mesh, col, row, dir });
         }
      }
      tileEntriesRef.current = entries;

      // Unified phase state (opposing columns driven by single scalar phase)
      let phase = 0;
      let targetPhaseOffset = 0;
      let currentPhaseOffset = 0;
      const TRAVEL_SPEED = 0.42;

      // Pointer drag & click-to-toggle Play/Pause (vertical drag only, matching 1:1 spec)
      let isDragging = false;
      let dragStartY = 0;
      let dragMoved = 0;
      let dragLastY = 0;

      const onPointerDown = (e: PointerEvent) => {
         isDragging = true;
         dragStartY = e.clientY;
         dragLastY = e.clientY;
         dragMoved = 0;
      };

      const onPointerMove = (e: PointerEvent) => {
         if (!isDragging) return;
         const dy = e.clientY - dragLastY;
         dragLastY = e.clientY;
         dragMoved = Math.max(dragMoved, Math.abs(e.clientY - dragStartY));
         targetPhaseOffset -= dy * 0.0085;
      };

      const onPointerUp = () => {
         if (!isDragging) return;
         const wasClick = dragMoved < 6;
         isDragging = false;
         if (wasClick) {
            pausedRef.current = !pausedRef.current;
            setIsPaused(pausedRef.current);
            onPausedChange?.(pausedRef.current);
         }
      };

      let lastScrollY = window.scrollY;
      const onPageScroll = () => {
         const currentY = window.scrollY;
         const dy = currentY - lastScrollY;
         lastScrollY = currentY;
         if (!isVisible || pausedRef.current || prefersReduced) return;
         const clamped = Math.max(-60, Math.min(60, dy));
         targetPhaseOffset += clamped * 0.0025;
      };

      const domEl = renderer.domElement;
      domEl.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("scroll", onPageScroll, { passive: true });

      const resizeObserver = new ResizeObserver((entriesList) => {
         for (const entry of entriesList) {
            const w = entry.contentRect.width;
            const h = entry.contentRect.height;
            if (w > 0 && h > 0) {
               camera.aspect = w / h;
               camera.updateProjectionMatrix();
               renderer.setSize(w, h);
            }
         }
      });
      resizeObserver.observe(container);

      let rafId: number | null = null;
      let isVisible = true;
      let lastTime = performance.now();

      const animate = (now: number) => {
         if (!isVisible) {
            rafId = null;
            return;
         }
         rafId = requestAnimationFrame(animate);
         const dt = Math.min(0.05, (now - lastTime) / 1000);
         lastTime = now;

         if (!pausedRef.current && !isDragging) {
            phase += dt * TRAVEL_SPEED;
         }

         const damp = 1 - Math.exp(-8.5 * dt);
         currentPhaseOffset += (targetPhaseOffset - currentPhaseOffset) * damp;
         const unifiedPhase = phase + currentPhaseOffset;

         for (let i = 0; i < tileItems.length; i++) {
            const item = tileItems[i];
            const rawY = item.row * STEP + item.dir * unifiedPhase;
            // Seamless infinite vertical modulo wrap in [-HALF_COL_HEIGHT, +HALF_COL_HEIGHT)
            const wrappedY =
               ((((rawY + HALF_COL_HEIGHT) % TOTAL_COL_HEIGHT) +
                  TOTAL_COL_HEIGHT) %
                  TOTAL_COL_HEIGHT) -
               HALF_COL_HEIGHT;
            item.mesh.position.y = wrappedY;
         }

         renderer.render(scene, camera);
      };

      const startLoop = () => {
         if (rafId === null && isVisible) {
            lastTime = performance.now();
            rafId = requestAnimationFrame(animate);
         }
      };

      const stopLoop = () => {
         if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
         }
      };

      const intersectionObserver = new IntersectionObserver(
         (entriesList) => {
            isVisible = entriesList[0]?.isIntersecting ?? true;
            if (isVisible) startLoop();
            else stopLoop();
         },
         { threshold: 0.05 },
      );
      intersectionObserver.observe(container);

      startLoop();

      return () => {
         stopLoop();
         intersectionObserver.disconnect();
         resizeObserver.disconnect();
         domEl.removeEventListener("pointerdown", onPointerDown);
         window.removeEventListener("pointermove", onPointerMove);
         window.removeEventListener("pointerup", onPointerUp);
         window.removeEventListener("scroll", onPageScroll);
         sharedGeo.dispose();
         materialsToDispose.forEach((m) => m.dispose());
         texturesToDispose.forEach((t) => t.dispose());
         renderer.dispose();
         if (domEl.parentNode === container) {
            container.removeChild(domEl);
         }
         tileEntriesRef.current = [];
      };
   }, [onPausedChange]);

   const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === " " || e.key === "Enter") {
         e.preventDefault();
         togglePause();
      }
   };

   return (
      <div
         ref={containerRef}
         role="button"
         tabIndex={0}
         onKeyDown={handleKeyDown}
         aria-label={isPaused ? "Play mosaic wall" : "Pause mosaic wall"}
         className={`relative w-full ${heightClass} overflow-hidden cursor-grab active:cursor-grabbing select-none outline-none focus-visible:ring-2 focus-visible:ring-foreground/30`}
      />
   );
}
