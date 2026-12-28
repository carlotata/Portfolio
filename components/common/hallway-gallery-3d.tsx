"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import * as THREE from "three";
import {
   ArrowRight,
   ArrowUpRight,
   ChevronLeft,
   ChevronRight,
   ExternalLink,
   Figma,
   Github,
   X,
} from "lucide-react";
import type { Project } from "@/constants/project";

export interface HallwayGallery3DProps {
   projects: Project[];
   showPortal?: boolean;
   loop?: boolean;
   heightClass?: string;
   fullBleed?: boolean;
}

interface ThemePalette {
   background: string;
   fog: string;
   wall: string;
   floor: string;
   ceiling: string;
   baseboard: string;
   frame: string;
   mat: string;
   lightColor: string;
   fixtureEmissive: string;
   fixtureEmissiveIntensity: number;
   fixtureHousing: string;
   haloOpacity: number;
   ambientIntensity: number;
   hemiIntensity: number;
   pointIntensity: number;
   washOpacity: number;
   toneMappingExposure: number;
   placardBg: string;
   placardBorder: string;
   placardMuted: string;
   placardTitle: string;
   portalBg: string;
   portalAccent: string;
   portalText: string;
   portalSubtext: string;
}

const LIGHT_PALETTE: ThemePalette = {
   background: "#ECE9E2",
   fog: "#ECE9E2",
   wall: "#F3F1EC",
   floor: "#DDD9D1",
   ceiling: "#F8F7F4",
   baseboard: "#2C2B28",
   frame: "#1E1D1B",
   mat: "#FBFAF6",
   lightColor: "#FFF6E6",
   fixtureEmissive: "#FFFDF7",
   fixtureEmissiveIntensity: 1.45,
   fixtureHousing: "#C8C4BC",
   haloOpacity: 0.12,
   ambientIntensity: 1.45,
   hemiIntensity: 0.45,
   pointIntensity: 1.55,
   washOpacity: 0.3,
   toneMappingExposure: 1.08,
   placardBg: "#F8F6F1",
   placardBorder: "#D8D4CC",
   placardMuted: "#6F6B63",
   placardTitle: "#1A1917",
   portalBg: "#FAF8F4",
   portalAccent: "#1E1D1B",
   portalText: "#1A1917",
   portalSubtext: "#6F6B63",
};

const DARK_PALETTE: ThemePalette = {
   background: "#141413",
   fog: "#141413",
   wall: "#262522",
   floor: "#2B2A27",
   ceiling: "#1A1A18",
   baseboard: "#141412",
   frame: "#2E2D2A",
   mat: "#ECEAE4",
   lightColor: "#FFF5E4",
   fixtureEmissive: "#FFE8C2",
   fixtureEmissiveIntensity: 2.2,
   fixtureHousing: "#2D2C29",
   haloOpacity: 0.45,
   ambientIntensity: 0.34,
   hemiIntensity: 0.24,
   pointIntensity: 4.8,
   washOpacity: 0.32,
   toneMappingExposure: 1.18,
   placardBg: "#1C1B19",
   placardBorder: "#2E2C28",
   placardMuted: "#9B968C",
   placardTitle: "#F2EFE9",
   portalBg: "#131311",
   portalAccent: "#E8E6E1",
   portalText: "#F2EFE9",
   portalSubtext: "#9B968C",
};

// Curved corridor architectural constants (1:1 with tweakit.ai Hallway Gallery)
const DEFAULT_CORRIDOR_RADIUS = 26;
const MIN_LOOP_RADIUS = 14;
const HALLWAY_WIDTH = 4.8;
const HALF_WIDTH = HALLWAY_WIDTH / 2;
const CEILING_HEIGHT = 3.8;
const HANGING_HEIGHT = 1.65;
const ARTWORK_SPACING = 2.25;
const CAMERA_EYE_Y = 1.62;
const TWO_PI = Math.PI * 2;

function shortestAngleTarget(current: number, desiredMod: number): number {
   const currentMod = ((current % TWO_PI) + TWO_PI) % TWO_PI;
   let delta = desiredMod - currentMod;
   if (delta > Math.PI) delta -= TWO_PI;
   if (delta < -Math.PI) delta += TWO_PI;
   return current + delta;
}

function arcPoint(
   corridorRadius: number,
   radius: number,
   theta: number,
   y: number,
   target?: THREE.Vector3,
): THREE.Vector3 {
   const out = target ?? new THREE.Vector3();
   return out.set(
      -corridorRadius + radius * Math.cos(theta),
      y,
      -radius * Math.sin(theta),
   );
}

function createCurvedWallGeometry(
   corridorRadius: number,
   radius: number,
   yBottom: number,
   yTop: number,
   thetaStart: number,
   thetaEnd: number,
   segments: number,
   faceInward: boolean,
): THREE.BufferGeometry {
   const positions: number[] = [];
   const normals: number[] = [];
   const uvs: number[] = [];
   const indices: number[] = [];

   for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const theta = thetaStart + (thetaEnd - thetaStart) * u;
      const x = -corridorRadius + radius * Math.cos(theta);
      const z = -radius * Math.sin(theta);

      const nx = faceInward ? -Math.cos(theta) : Math.cos(theta);
      const nz = faceInward ? Math.sin(theta) : -Math.sin(theta);

      positions.push(x, yBottom, z);
      normals.push(nx, 0, nz);
      uvs.push(u * 8, 0);

      positions.push(x, yTop, z);
      normals.push(nx, 0, nz);
      uvs.push(u * 8, 1);
   }

   for (let i = 0; i < segments; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      if (faceInward) {
         indices.push(a, c, b, b, c, d);
      } else {
         indices.push(a, b, c, b, d, c);
      }
   }

   const geom = new THREE.BufferGeometry();
   geom.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
   );
   geom.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
   geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
   geom.setIndex(indices);
   return geom;
}

function createCurvedHorizontalGeometry(
   corridorRadius: number,
   rInner: number,
   rOuter: number,
   y: number,
   thetaStart: number,
   thetaEnd: number,
   segments: number,
   faceUp: boolean,
): THREE.BufferGeometry {
   const positions: number[] = [];
   const normals: number[] = [];
   const uvs: number[] = [];
   const indices: number[] = [];
   const ny = faceUp ? 1 : -1;

   for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const theta = thetaStart + (thetaEnd - thetaStart) * u;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      positions.push(
         -corridorRadius + rInner * cosT,
         y,
         -rInner * sinT,
      );
      normals.push(0, ny, 0);
      uvs.push(0, u * 8);

      positions.push(
         -corridorRadius + rOuter * cosT,
         y,
         -rOuter * sinT,
      );
      normals.push(0, ny, 0);
      uvs.push(1, u * 8);
   }

   for (let i = 0; i < segments; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      if (faceUp) {
         indices.push(a, b, c, b, d, c);
      } else {
         indices.push(a, c, b, b, c, d);
      }
   }

   const geom = new THREE.BufferGeometry();
   geom.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
   );
   geom.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
   geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
   geom.setIndex(indices);
   return geom;
}

function createEndCapGeometry(
   corridorRadius: number,
   rInner: number,
   rOuter: number,
   theta: number,
   faceForward: boolean,
): THREE.BufferGeometry {
   const p0 = arcPoint(corridorRadius, rInner, theta, 0);
   const p1 = arcPoint(corridorRadius, rOuter, theta, 0);
   const p2 = arcPoint(corridorRadius, rInner, theta, CEILING_HEIGHT);
   const p3 = arcPoint(corridorRadius, rOuter, theta, CEILING_HEIGHT);

   const sign = faceForward ? 1 : -1;
   const nx = -Math.sin(theta) * sign;
   const nz = -Math.cos(theta) * sign;

   const positions = [
      p0.x, p0.y, p0.z,
      p1.x, p1.y, p1.z,
      p2.x, p2.y, p2.z,
      p3.x, p3.y, p3.z,
   ];
   const normals = [
      nx, 0, nz,
      nx, 0, nz,
      nx, 0, nz,
      nx, 0, nz,
   ];
   const uvs = [0, 0, 1, 0, 0, 1, 1, 1];
   const indices = faceForward ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2];

   const geom = new THREE.BufferGeometry();
   geom.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
   );
   geom.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
   geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
   geom.setIndex(indices);
   return geom;
}

function createHospitalTileTextures(maxAnisotropy: number): {
   map: THREE.CanvasTexture;
   roughnessMap: THREE.CanvasTexture;
   bumpMap: THREE.CanvasTexture;
} {
   const size = 512;
   const tilesPerSide = 4;
   const tileSize = size / tilesPerSide;
   const groutWidth = 4;

   // Deterministic PRNG for subtle terrazzo speckle
   let seed = 1337;
   const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
   };

   // 1. Albedo canvas (neutral bright terrazzo so theme floor color tints cleanly)
   const albedoCanvas = document.createElement("canvas");
   albedoCanvas.width = size;
   albedoCanvas.height = size;
   const aCtx = albedoCanvas.getContext("2d");

   // 2. Roughness canvas (glossy tiles, matte grout)
   const roughCanvas = document.createElement("canvas");
   roughCanvas.width = size;
   roughCanvas.height = size;
   const rCtx = roughCanvas.getContext("2d");

   // 3. Bump canvas (crisp recessed grout lines + subtle surface micro-variation)
   const bumpCanvas = document.createElement("canvas");
   bumpCanvas.width = size;
   bumpCanvas.height = size;
   const bCtx = bumpCanvas.getContext("2d");

   if (aCtx && rCtx && bCtx) {
      // Base grout fill
      aCtx.fillStyle = "#B6B4AE";
      aCtx.fillRect(0, 0, size, size);

      rCtx.fillStyle = "rgb(255, 255, 255)";
      rCtx.fillRect(0, 0, size, size);

      bCtx.fillStyle = "rgb(70, 70, 70)";
      bCtx.fillRect(0, 0, size, size);

      // Draw individual tiles with subtle tone variation
      for (let ty = 0; ty < tilesPerSide; ty++) {
         for (let tx = 0; tx < tilesPerSide; tx++) {
            const x = tx * tileSize + groutWidth / 2;
            const y = ty * tileSize + groutWidth / 2;
            const w = tileSize - groutWidth;
            const h = tileSize - groutWidth;

            const shade = 236 + Math.floor((rand() - 0.5) * 10);
            aCtx.fillStyle = `rgb(${shade}, ${shade - 1}, ${shade - 3})`;
            aCtx.fillRect(x, y, w, h);

            // Subtle glossy variation per tile (lower value = glossier)
            const roughVal = 175 + Math.floor((rand() - 0.5) * 24);
            rCtx.fillStyle = `rgb(${roughVal}, ${roughVal}, ${roughVal})`;
            rCtx.fillRect(x, y, w, h);

            bCtx.fillStyle = "rgb(225, 225, 225)";
            bCtx.fillRect(x, y, w, h);

            // Subtle terrazzo mineral speckles
            for (let s = 0; s < 55; s++) {
               const sx = x + 2 + rand() * (w - 4);
               const sy = y + 2 + rand() * (h - 4);
               const sr = 0.8 + rand() * 1.9;
               const isLight = rand() > 0.45;
               aCtx.fillStyle = isLight
                  ? "rgba(255, 254, 250, 0.42)"
                  : "rgba(155, 152, 145, 0.28)";
               aCtx.beginPath();
               aCtx.arc(sx, sy, sr, 0, Math.PI * 2);
               aCtx.fill();
            }
         }
      }
   }

   const map = new THREE.CanvasTexture(albedoCanvas);
   map.colorSpace = THREE.SRGBColorSpace;
   map.wrapS = THREE.RepeatWrapping;
   map.wrapT = THREE.RepeatWrapping;
   map.anisotropy = maxAnisotropy;

   const roughnessMap = new THREE.CanvasTexture(roughCanvas);
   roughnessMap.wrapS = THREE.RepeatWrapping;
   roughnessMap.wrapT = THREE.RepeatWrapping;
   roughnessMap.anisotropy = maxAnisotropy;

   const bumpMap = new THREE.CanvasTexture(bumpCanvas);
   bumpMap.wrapS = THREE.RepeatWrapping;
   bumpMap.wrapT = THREE.RepeatWrapping;
   bumpMap.anisotropy = maxAnisotropy;

   return { map, roughnessMap, bumpMap };
}

function createPlasterMicroGrainTexture(
   maxAnisotropy: number,
): THREE.CanvasTexture {
   const size = 256;
   const canvas = document.createElement("canvas");
   canvas.width = size;
   canvas.height = size;
   const ctx = canvas.getContext("2d");

   if (ctx) {
      const imgData = ctx.createImageData(size, size);
      const data = imgData.data;
      let seed = 42071;
      for (let i = 0; i < data.length; i += 4) {
         seed = (seed * 16807) % 2147483647;
         const n = (seed - 1) / 2147483646;
         // Subtle matte plaster micro-grain centered around ~215
         const v = 198 + Math.floor(n * 34);
         data[i] = v;
         data[i + 1] = v;
         data[i + 2] = v;
         data[i + 3] = 255;
      }
      ctx.putImageData(imgData, 0, 0);
   }

   const tex = new THREE.CanvasTexture(canvas);
   tex.wrapS = THREE.RepeatWrapping;
   tex.wrapT = THREE.RepeatWrapping;
   tex.anisotropy = maxAnisotropy;
   return tex;
}

/**
 * Deterministic, organic subtle fluorescent voltage dip (never harsh/strobing).
 * Returns a multiplier in [0.72, 1.0].
 */
function computeFluorescentFlicker(timeSec: number, phaseOffset: number): number {
   const t = timeSec + phaseOffset;
   // Slow gate that only opens occasionally (~15% of the time)
   const gate =
      0.5 +
      0.5 * Math.sin(t * 0.41 + Math.sin(t * 0.17) * 1.8);
   if (gate < 0.84) return 1.0;

   const windowStrength = (gate - 0.84) / 0.16; // 0..1
   // Multi-frequency organic ballast dip
   const wave =
      Math.sin(t * 17.3) * 0.45 +
      Math.sin(t * 29.7 + 1.1) * 0.35 +
      Math.sin(t * 7.9 + 2.4) * 0.2;
   const dip = Math.max(0, -wave) * 0.28 * windowStrength;
   return Math.max(0.72, 1.0 - dip);
}

function createCeilingHaloTexture(): THREE.CanvasTexture {
   const canvas = document.createElement("canvas");
   canvas.width = 256;
   canvas.height = 256;
   const ctx = canvas.getContext("2d");
   if (ctx) {
      const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
      grad.addColorStop(0, "rgba(255, 246, 229, 0.92)");
      grad.addColorStop(0.32, "rgba(255, 242, 218, 0.44)");
      grad.addColorStop(0.68, "rgba(255, 236, 204, 0.12)");
      grad.addColorStop(1, "rgba(255, 236, 204, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
   }
   const texture = new THREE.CanvasTexture(canvas);
   texture.colorSpace = THREE.SRGBColorSpace;
   return texture;
}

function createWallWashTexture(): THREE.CanvasTexture {
   const canvas = document.createElement("canvas");
   canvas.width = 256;
   canvas.height = 256;
   const ctx = canvas.getContext("2d");
   if (ctx) {
      ctx.clearRect(0, 0, 256, 256);
      // Soft conical spotlight falloff that reaches strict 0 alpha well before canvas edges
      const grad = ctx.createRadialGradient(128, 76, 6, 128, 126, 110);
      grad.addColorStop(0, "rgba(255, 245, 222, 0.85)");
      grad.addColorStop(0.28, "rgba(255, 240, 212, 0.42)");
      grad.addColorStop(0.62, "rgba(255, 234, 198, 0.12)");
      grad.addColorStop(0.88, "rgba(255, 230, 190, 0.02)");
      grad.addColorStop(1, "rgba(255, 230, 190, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
   }
   const texture = new THREE.CanvasTexture(canvas);
   texture.colorSpace = THREE.SRGBColorSpace;
   return texture;
}

function createPortalGlowTexture(): THREE.CanvasTexture {
   const canvas = document.createElement("canvas");
   canvas.width = 256;
   canvas.height = 256;
   const ctx = canvas.getContext("2d");
   if (ctx) {
      const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
      grad.addColorStop(0, "rgba(255, 246, 224, 1)");
      grad.addColorStop(0.38, "rgba(255, 241, 214, 0.68)");
      grad.addColorStop(0.72, "rgba(245, 215, 164, 0.24)");
      grad.addColorStop(1, "rgba(245, 215, 164, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
   }
   const texture = new THREE.CanvasTexture(canvas);
   texture.colorSpace = THREE.SRGBColorSpace;
   return texture;
}

function createDropShadowTexture(): THREE.CanvasTexture {
   const canvas = document.createElement("canvas");
   canvas.width = 256;
   canvas.height = 160;
   const ctx = canvas.getContext("2d");
   if (ctx) {
      ctx.clearRect(0, 0, 256, 160);
      ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
      ctx.shadowBlur = 22;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.fillRect(28, 22, 200, 110);
   }
   const texture = new THREE.CanvasTexture(canvas);
   return texture;
}

function drawPlacardCanvas(
   canvas: HTMLCanvasElement,
   indexLabel: string,
   category: string,
   title: string,
   palette: ThemePalette,
) {
   const ctx = canvas.getContext("2d");
   if (!ctx) return;
   const w = canvas.width;
   const h = canvas.height;

   ctx.clearRect(0, 0, w, h);
   ctx.fillStyle = palette.placardBg;
   ctx.fillRect(0, 0, w, h);

   ctx.strokeStyle = palette.placardBorder;
   ctx.lineWidth = 4;
   ctx.strokeRect(2, 2, w - 4, h - 4);

   ctx.fillStyle = palette.placardMuted;
   ctx.font = "600 22px ui-monospace, SFMono-Regular, Menlo, monospace";
   ctx.textBaseline = "top";
   ctx.fillText(
      `${indexLabel} / ${category.toUpperCase()}`.slice(0, 34),
      26,
      24,
   );

   ctx.fillStyle = palette.placardTitle;
   ctx.font = "600 32px system-ui, -apple-system, sans-serif";
   const maxTitle = title.length > 26 ? `${title.slice(0, 25)}…` : title;
   ctx.fillText(maxTitle, 26, 62);
}

function drawPortalCanvas(
   canvas: HTMLCanvasElement,
   projectCount: number,
   palette: ThemePalette,
) {
   const ctx = canvas.getContext("2d");
   if (!ctx) return;
   const w = canvas.width;
   const h = canvas.height;

   ctx.fillStyle = palette.portalBg;
   ctx.fillRect(0, 0, w, h);

   // Overhead doorway glow
   const grad = ctx.createRadialGradient(w / 2, 0, 12, w / 2, h * 0.25, w * 0.7);
   grad.addColorStop(0, "rgba(255, 240, 210, 0.28)");
   grad.addColorStop(1, "rgba(255, 240, 210, 0)");
   ctx.fillStyle = grad;
   ctx.fillRect(0, 0, w, h);

   // Inner architectural arch border
   ctx.strokeStyle = palette.placardBorder;
   ctx.lineWidth = 4;
   ctx.strokeRect(32, 32, w - 64, h - 64);

   ctx.textAlign = "center";
   ctx.textBaseline = "middle";

   ctx.fillStyle = palette.portalSubtext;
   ctx.font = "600 22px ui-monospace, SFMono-Regular, Menlo, monospace";
   ctx.fillText("MAIN HALLWAY", w / 2, h * 0.36);

   ctx.fillStyle = palette.portalText;
   ctx.font = "600 44px system-ui, -apple-system, sans-serif";
   ctx.fillText("ENTER FULL", w / 2, h * 0.45);
   ctx.fillText("GALLERY →", w / 2, h * 0.52);

   ctx.fillStyle = palette.portalSubtext;
   ctx.font = "500 24px system-ui, -apple-system, sans-serif";
   ctx.fillText(`All Projects (${projectCount})`, w / 2, h * 0.61);

   // Threshold line
   ctx.strokeStyle = palette.portalAccent;
   ctx.lineWidth = 3;
   ctx.beginPath();
   ctx.moveTo(w * 0.32, h * 0.72);
   ctx.lineTo(w * 0.68, h * 0.72);
   ctx.stroke();
}

interface PlacardEntry {
   canvas: HTMLCanvasElement;
   texture: THREE.CanvasTexture;
   indexLabel: string;
   category: string;
   title: string;
}

interface FlickerFixture {
   panelMat: THREE.MeshStandardMaterial;
   light: THREE.PointLight;
   phaseOffset: number;
}

interface ThemeTargets {
   renderer: THREE.WebGLRenderer;
   scene: THREE.Scene;
   fog: THREE.FogExp2;
   wallMat: THREE.MeshStandardMaterial;
   floorMat: THREE.MeshStandardMaterial;
   ceilingMat: THREE.MeshStandardMaterial;
   baseboardMat: THREE.MeshStandardMaterial;
   frameMat: THREE.MeshStandardMaterial;
   matBoardMat: THREE.MeshStandardMaterial;
   fixtureHousingMat: THREE.MeshStandardMaterial;
   fixturePanelMats: THREE.MeshStandardMaterial[];
   haloMat: THREE.MeshBasicMaterial;
   washMat: THREE.MeshBasicMaterial;
   ambientLight: THREE.AmbientLight;
   hemiLight: THREE.HemisphereLight;
   pointLights: THREE.PointLight[];
   basePointIntensity: number;
   currentPointIntensity: number;
   baseFixtureEmissiveIntensity: number;
   currentFixtureEmissiveIntensity: number;
   targetHaloOpacity: number;
   targetToneMappingExposure: number;
   placards: PlacardEntry[];
   portalCanvas: HTMLCanvasElement | null;
   portalTexture: THREE.CanvasTexture | null;
   portalGlowMat: THREE.MeshBasicMaterial | null;
   portalLight: THREE.PointLight | null;
   projectCount: number;
}

export function HallwayGallery3D({
   projects,
   showPortal = false,
   loop = false,
   heightClass = "h-[540px] sm:h-[620px]",
   fullBleed = false,
}: HallwayGallery3DProps) {
   const router = useRouter();
   const { resolvedTheme } = useTheme();
   const isDark = resolvedTheme === "dark";

   const containerRef = useRef<HTMLDivElement | null>(null);
   const themeTargetsRef = useRef<ThemeTargets | null>(null);

   const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
   const [activeImageIdx, setActiveImageIdx] = useState(0);
   const [nearestIndex, setNearestIndex] = useState(0);
   const [isHoveringInteractable, setIsHoveringInteractable] = useState(false);
   const [isEnteringPortal, setIsEnteringPortal] = useState(false);

   // Camera & interaction refs shared with the Three.js rAF loop
   const targetTRef = useRef(0);
   const currentTRef = useRef(0);
   const selectedIndexRef = useRef<number | null>(null);
   const lastUserInteractionRef = useRef(0);
   const parallaxTargetRef = useRef({ x: 0, y: 0 });
   const parallaxCurrentRef = useRef({ x: 0, y: 0 });
   const reducedMotionRef = useRef(false);
   const portalTransitionRef = useRef<{
      active: boolean;
      startTime: number;
      navigated: boolean;
   }>({ active: false, startTime: 0, navigated: false });

   const totalItems = projects.length + (showPortal ? 1 : 0);
   const isClosedRing = loop && !showPortal;
   const corridorRadius = isClosedRing
      ? Math.max(
           MIN_LOOP_RADIUS,
           (Math.max(1, projects.length) * ARTWORK_SPACING) / TWO_PI,
        )
      : DEFAULT_CORRIDOR_RADIUS;
   const rOuter = corridorRadius + HALF_WIDTH;
   const rInner = corridorRadius - HALF_WIDTH;
   const dTheta = isClosedRing
      ? TWO_PI / Math.max(1, totalItems)
      : ARTWORK_SPACING / rOuter;
   const thetaFirstArt = 2.75 / rOuter;
   const maxT = isClosedRing ? TWO_PI : Math.max(0.01, (totalItems - 1) * dTheta);

   const selectedProject =
      selectedIndex !== null && selectedIndex < projects.length
         ? projects[selectedIndex]
         : null;

   const galleryImages = selectedProject
      ? selectedProject.images && selectedProject.images.length > 0
         ? selectedProject.images
         : [selectedProject.image]
      : [];

   const closeDetail = useCallback(() => {
      selectedIndexRef.current = null;
      setSelectedIndex(null);
      setActiveImageIdx(0);
      lastUserInteractionRef.current = performance.now();
   }, []);

   const triggerPortalEnter = useCallback(() => {
      if (portalTransitionRef.current.active) return;
      selectedIndexRef.current = null;
      setSelectedIndex(null);
      if (reducedMotionRef.current) {
         portalTransitionRef.current = {
            active: true,
            startTime: performance.now(),
            navigated: true,
         };
         router.push("/projects");
         return;
      }
      portalTransitionRef.current = {
         active: true,
         startTime: performance.now(),
         navigated: false,
      };
      setIsEnteringPortal(true);
   }, [router]);

   const stepBy = useCallback(
      (delta: number) => {
         selectedIndexRef.current = null;
         setSelectedIndex(null);
         if (isClosedRing) {
            const snapped = Math.round(targetTRef.current / dTheta);
            targetTRef.current = (snapped + delta) * dTheta;
         } else {
            const currentIdx = Math.round(targetTRef.current / dTheta);
            const nextIdx = Math.max(
               0,
               Math.min(totalItems - 1, currentIdx + delta),
            );
            targetTRef.current = nextIdx * dTheta;
         }
         lastUserInteractionRef.current = performance.now();
      },
      [isClosedRing, dTheta, totalItems],
   );

   // Track prefers-reduced-motion
   useEffect(() => {
      if (typeof window === "undefined") return;
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      reducedMotionRef.current = mq.matches;
      const handleChange = (e: MediaQueryListEvent) => {
         reducedMotionRef.current = e.matches;
      };
      mq.addEventListener("change", handleChange);
      return () => mq.removeEventListener("change", handleChange);
   }, []);

   // Build the Three.js scene
   useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;
      const geometriesToDispose: THREE.BufferGeometry[] = [];
      const materialsToDispose: THREE.Material[] = [];
      const texturesToDispose: THREE.Texture[] = [];

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(palette.background);
      const fog = new THREE.FogExp2(palette.fog, 0.036);
      scene.fog = fog;

      const width = container.clientWidth || 800;
      const height = container.clientHeight || 540;
      let currentAspect = width / height;
      const camera = new THREE.PerspectiveCamera(46, currentAspect, 0.08, 80);

      const renderer = new THREE.WebGLRenderer({
         antialias: true,
         powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = palette.toneMappingExposure;
      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      const maxAnisotropy = Math.min(
         8,
         renderer.capabilities.getMaxAnisotropy(),
      );

      // Corridor arc span (closed 360° ring when loop={true}, open arc otherwise)
      const thetaStart = isClosedRing ? 0 : -4.2 / corridorRadius;
      const lastItemTheta =
         thetaFirstArt + Math.max(0, totalItems - 1) * dTheta;
      const thetaEnd = isClosedRing ? TWO_PI : lastItemTheta + 4.8 / rOuter;
      const arcSpan = Math.max(0.01, thetaEnd - thetaStart);
      const arcLength = corridorRadius * arcSpan;
      const arcSegments = isClosedRing
         ? Math.max(128, totalItems * 16)
         : Math.max(64, totalItems * 12);

      // Procedural PBR textures (hospital terrazzo tiles + matte plaster micro-grain)
      const hospitalFloorTex = createHospitalTileTextures(maxAnisotropy);
      const floorRepeatX = 2; // 8 tiles across 4.8m width (~0.6m each)
      const floorRepeatY = Math.max(1, arcLength / 2.4) / 8; // UVs span 0..8 along arc
      hospitalFloorTex.map.repeat.set(floorRepeatX, floorRepeatY);
      hospitalFloorTex.roughnessMap.repeat.set(floorRepeatX, floorRepeatY);
      hospitalFloorTex.bumpMap.repeat.set(floorRepeatX, floorRepeatY);

      const plasterTex = createPlasterMicroGrainTexture(maxAnisotropy);
      plasterTex.repeat.set(Math.max(1, arcLength / 3.2) / 8, 1.8);

      texturesToDispose.push(
         hospitalFloorTex.map,
         hospitalFloorTex.roughnessMap,
         hospitalFloorTex.bumpMap,
         plasterTex,
      );

      // Materials
      const wallMat = new THREE.MeshStandardMaterial({
         color: palette.wall,
         roughness: 0.92,
         metalness: 0.02,
         bumpMap: plasterTex,
         bumpScale: 0.008,
         roughnessMap: plasterTex,
         side: THREE.DoubleSide,
      });
      const floorMat = new THREE.MeshStandardMaterial({
         color: palette.floor,
         map: hospitalFloorTex.map,
         roughnessMap: hospitalFloorTex.roughnessMap,
         bumpMap: hospitalFloorTex.bumpMap,
         bumpScale: 0.012,
         roughness: 0.2,
         metalness: 0.08,
      });
      const ceilingMat = new THREE.MeshStandardMaterial({
         color: palette.ceiling,
         roughness: 0.94,
         metalness: 0.0,
      });
      const baseboardMat = new THREE.MeshStandardMaterial({
         color: palette.baseboard,
         roughness: 0.55,
         metalness: 0.12,
      });
      const frameMat = new THREE.MeshStandardMaterial({
         color: palette.frame,
         roughness: 0.5,
         metalness: 0.15,
      });
      const matBoardMat = new THREE.MeshStandardMaterial({
         color: palette.mat,
         roughness: 0.9,
         metalness: 0.0,
      });
      const fixtureHousingMat = new THREE.MeshStandardMaterial({
         color: palette.fixtureHousing,
         roughness: 0.45,
         metalness: 0.35,
      });
      const steadyFixturePanelMat = new THREE.MeshStandardMaterial({
         color: palette.fixtureEmissive,
         emissive: new THREE.Color(palette.fixtureEmissive),
         emissiveIntensity: palette.fixtureEmissiveIntensity,
         roughness: 0.25,
         metalness: 0.0,
      });
      materialsToDispose.push(
         wallMat,
         floorMat,
         ceilingMat,
         baseboardMat,
         frameMat,
         matBoardMat,
         fixtureHousingMat,
         steadyFixturePanelMat,
      );

      // 1. Outer (right) curved wall (clean y = 0 to CEILING_HEIGHT span)
      const outerWallGeo = createCurvedWallGeometry(
         corridorRadius,
         rOuter,
         0,
         CEILING_HEIGHT,
         thetaStart,
         thetaEnd,
         arcSegments,
         true,
      );
      geometriesToDispose.push(outerWallGeo);
      scene.add(new THREE.Mesh(outerWallGeo, wallMat));

      // 2. Inner (left) curved wall (clean y = 0 to CEILING_HEIGHT span)
      const innerWallGeo = createCurvedWallGeometry(
         corridorRadius,
         rInner,
         0,
         CEILING_HEIGHT,
         thetaStart,
         thetaEnd,
         arcSegments,
         false,
      );
      geometriesToDispose.push(innerWallGeo);
      scene.add(new THREE.Mesh(innerWallGeo, wallMat));

      // 3. Seamless matte floor + subtle baseboard strips
      const floorGeo = createCurvedHorizontalGeometry(
         corridorRadius,
         rInner,
         rOuter,
         0,
         thetaStart,
         thetaEnd,
         arcSegments,
         true,
      );
      geometriesToDispose.push(floorGeo);
      scene.add(new THREE.Mesh(floorGeo, floorMat));

      const outerBaseboardGeo = createCurvedWallGeometry(
         corridorRadius,
         rOuter - 0.015,
         0,
         0.11,
         thetaStart,
         thetaEnd,
         arcSegments,
         true,
      );
      const innerBaseboardGeo = createCurvedWallGeometry(
         corridorRadius,
         rInner + 0.015,
         0,
         0.11,
         thetaStart,
         thetaEnd,
         arcSegments,
         false,
      );
      geometriesToDispose.push(outerBaseboardGeo, innerBaseboardGeo);
      scene.add(new THREE.Mesh(outerBaseboardGeo, baseboardMat));
      scene.add(new THREE.Mesh(innerBaseboardGeo, baseboardMat));

      // 4. Seamless matte ceiling
      const ceilingGeo = createCurvedHorizontalGeometry(
         corridorRadius,
         rInner,
         rOuter,
         CEILING_HEIGHT,
         thetaStart,
         thetaEnd,
         arcSegments,
         false,
      );
      geometriesToDispose.push(ceilingGeo);
      scene.add(new THREE.Mesh(ceilingGeo, ceilingMat));

      // 5. Start-cap & End-cap walls (open arc only; omitted on closed 360° ring)
      if (!isClosedRing) {
         const startCapGeo = createEndCapGeometry(
            corridorRadius,
            rInner,
            rOuter,
            thetaStart,
            true,
         );
         const endCapGeo = createEndCapGeometry(
            corridorRadius,
            rInner,
            rOuter,
            thetaEnd,
            false,
         );
         geometriesToDispose.push(startCapGeo, endCapGeo);
         scene.add(new THREE.Mesh(startCapGeo, wallMat));
         scene.add(new THREE.Mesh(endCapGeo, wallMat));
      }

      // Lighting & Recessed Ceiling Fluorescent Light Panels (~every 3.2m)
      const ambientLight = new THREE.AmbientLight(
         palette.lightColor,
         palette.ambientIntensity,
      );
      scene.add(ambientLight);

      const hemiLight = new THREE.HemisphereLight(
         palette.lightColor,
         palette.floor,
         palette.hemiIntensity,
      );
      scene.add(hemiLight);

      const haloTexture = createCeilingHaloTexture();
      texturesToDispose.push(haloTexture);
      const haloMat = new THREE.MeshBasicMaterial({
         map: haloTexture,
         transparent: true,
         opacity: palette.haloOpacity,
         blending: THREE.AdditiveBlending,
         depthWrite: false,
      });
      materialsToDispose.push(haloMat);

      const pointLights: THREE.PointLight[] = [];
      const fixturePanelMats: THREE.MeshStandardMaterial[] = [
         steadyFixturePanelMat,
      ];
      const flickerFixtures: FlickerFixture[] = [];

      const fixtureCount = Math.max(4, Math.round(arcLength / 3.2));
      const flickerIdxA = Math.min(
         fixtureCount - 1,
         Math.max(1, Math.floor(fixtureCount * 0.28)),
      );
      const flickerIdxB = Math.min(
         fixtureCount - 1,
         Math.max(flickerIdxA + 1, Math.floor(fixtureCount * 0.72)),
      );
      const maxPointLights = isClosedRing ? 12 : 8;
      const lightStride = Math.max(1, Math.ceil(fixtureCount / maxPointLights));

      // Circular Recessed Architectural Downlights
      const housingGeo = new THREE.CylinderGeometry(0.195, 0.195, 0.018, 32);
      const trimRingGeo = new THREE.RingGeometry(0.142, 0.195, 32);
      const panelGeo = new THREE.CircleGeometry(0.142, 32);
      const haloGeo = new THREE.CircleGeometry(0.88, 32);
      geometriesToDispose.push(housingGeo, trimRingGeo, panelGeo, haloGeo);

      for (let i = 0; i < fixtureCount; i++) {
         const theta = isClosedRing
            ? (i / fixtureCount) * TWO_PI
            : thetaStart + ((i + 0.5) / fixtureCount) * arcSpan;

         const isFlicker = i === flickerIdxA || i === flickerIdxB;
         let panelMat = steadyFixturePanelMat;
         if (isFlicker) {
            panelMat = new THREE.MeshStandardMaterial({
               color: palette.fixtureEmissive,
               emissive: new THREE.Color(palette.fixtureEmissive),
               emissiveIntensity: palette.fixtureEmissiveIntensity,
               roughness: 0.25,
               metalness: 0.0,
            });
            materialsToDispose.push(panelMat);
            fixturePanelMats.push(panelMat);
         }

         const fixtureGroup = new THREE.Group();
         const fixturePos = arcPoint(
            corridorRadius,
            corridorRadius,
            theta,
            CEILING_HEIGHT - 0.008,
         );
         fixtureGroup.position.copy(fixturePos);
         fixtureGroup.rotation.y = theta;

         const housingMesh = new THREE.Mesh(housingGeo, fixtureHousingMat);
         fixtureGroup.add(housingMesh);

         const trimRingMesh = new THREE.Mesh(trimRingGeo, fixtureHousingMat);
         trimRingMesh.rotation.x = Math.PI / 2;
         trimRingMesh.position.y = -0.01;
         fixtureGroup.add(trimRingMesh);

         const panelMesh = new THREE.Mesh(panelGeo, panelMat);
         panelMesh.rotation.x = Math.PI / 2;
         panelMesh.position.y = -0.011;
         fixtureGroup.add(panelMesh);

         // Subtle soft radial ceiling halo around each recessed downlight
         const haloMesh = new THREE.Mesh(haloGeo, haloMat);
         haloMesh.rotation.x = Math.PI / 2;
         haloMesh.position.y = -0.002;
         fixtureGroup.add(haloMesh);

         scene.add(fixtureGroup);

         const shouldAddLight = isFlicker || i % lightStride === 0;
         if (shouldAddLight) {
            const lightPos = arcPoint(
               corridorRadius,
               corridorRadius,
               theta,
               CEILING_HEIGHT - 0.16,
            );
            const pt = new THREE.PointLight(
               palette.lightColor,
               palette.pointIntensity,
               14,
               1.5,
            );
            pt.position.copy(lightPos);
            scene.add(pt);
            pointLights.push(pt);

            if (isFlicker) {
               flickerFixtures.push({
                  panelMat,
                  light: pt,
                  phaseOffset: i === flickerIdxA ? 1.7 : 11.3,
               });
            }
         }
      }

      // Shared artwork textures & geometries
      const washTexture = createWallWashTexture();
      const shadowTexture = createDropShadowTexture();
      texturesToDispose.push(washTexture, shadowTexture);

      const washMat = new THREE.MeshBasicMaterial({
         map: washTexture,
         transparent: true,
         opacity: palette.washOpacity,
         blending: THREE.AdditiveBlending,
         depthWrite: false,
      });
      const shadowMat = new THREE.MeshBasicMaterial({
         map: shadowTexture,
         transparent: true,
         opacity: 0.45,
         depthWrite: false,
      });
      materialsToDispose.push(washMat, shadowMat);

      const washGeo = new THREE.PlaneGeometry(2.55, 2.75);
      const shadowGeo = new THREE.PlaneGeometry(1.68, 1.13);
      const matGeo = new THREE.PlaneGeometry(1.44, 0.9);
      const artGeo = new THREE.PlaneGeometry(1.32, 0.78);
      const placardGeo = new THREE.PlaneGeometry(0.76, 0.19);
      const frameHGeo = new THREE.BoxGeometry(1.54, 0.055, 0.065);
      const frameVGeo = new THREE.BoxGeometry(0.055, 0.98, 0.065);
      const spotStemGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.14, 10);
      const spotHeadGeo = new THREE.CylinderGeometry(0.044, 0.056, 0.15, 16);
      spotHeadGeo.rotateX(Math.PI / 2);
      const spotLensGeo = new THREE.CircleGeometry(0.046, 16);
      geometriesToDispose.push(
         washGeo,
         shadowGeo,
         matGeo,
         artGeo,
         placardGeo,
         frameHGeo,
         frameVGeo,
         spotStemGeo,
         spotHeadGeo,
         spotLensGeo,
      );

      const textureLoader = new THREE.TextureLoader();
      const interactables: THREE.Object3D[] = [];
      const placards: PlacardEntry[] = [];

      // Mount project frames along the outer curved wall
      projects.forEach((project, idx) => {
         const theta = thetaFirstArt + idx * dTheta;
         const group = new THREE.Group();
         const pos = arcPoint(corridorRadius, rOuter - 0.025, theta, HANGING_HEIGHT);
         const inward = new THREE.Vector3(
            -Math.cos(theta),
            0,
            Math.sin(theta),
         );
         group.position.copy(pos);
         group.lookAt(pos.clone().add(inward));

         // Overhead wall-wash spotlight decal (placed forward of curved wall chord so edges never clip into a box)
         const washMesh = new THREE.Mesh(washGeo, washMat);
         washMesh.position.set(0, 0.62, 0.008);
         group.add(washMesh);

         // Soft drop shadow behind frame
         const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
         shadowMesh.position.set(0, -0.02, -0.006);
         group.add(shadowMesh);

         // 3D mitered outer frame bars
         const topBar = new THREE.Mesh(frameHGeo, frameMat);
         topBar.position.set(0, 0.4625, 0.028);
         const bottomBar = new THREE.Mesh(frameHGeo, frameMat);
         bottomBar.position.set(0, -0.4625, 0.028);
         const leftBar = new THREE.Mesh(frameVGeo, frameMat);
         leftBar.position.set(-0.7425, 0, 0.028);
         const rightBar = new THREE.Mesh(frameVGeo, frameMat);
         rightBar.position.set(0.7425, 0, 0.028);
         group.add(topBar, bottomBar, leftBar, rightBar);

         // Inner mat border
         const matMesh = new THREE.Mesh(matGeo, matBoardMat);
         matMesh.position.set(0, 0, 0.014);
         group.add(matMesh);

         // Project screenshot plane
         const artMat = new THREE.MeshStandardMaterial({
            color: "#FFFFFF",
            roughness: 0.45,
            metalness: 0.02,
         });
         materialsToDispose.push(artMat);

         textureLoader.load(project.image, (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = maxAnisotropy;
            // Clean cover-fit aspect ratio for 1.32 x 0.78 (1.692)
            const img = tex.image as HTMLImageElement | undefined;
            if (img && img.width && img.height) {
               const imgAspect = img.width / img.height;
               const planeAspect = 1.32 / 0.78;
               if (imgAspect > planeAspect) {
                  const scale = planeAspect / imgAspect;
                  tex.repeat.set(scale, 1);
                  tex.offset.set((1 - scale) / 2, 0);
               } else {
                  const scale = imgAspect / planeAspect;
                  tex.repeat.set(1, scale);
                  tex.offset.set(0, (1 - scale) / 2);
               }
            }
            artMat.map = tex;
            artMat.needsUpdate = true;
            texturesToDispose.push(tex);
         });

         const artMesh = new THREE.Mesh(artGeo, artMat);
         artMesh.position.set(0, 0, 0.022);
         artMesh.userData = { kind: "project", index: idx };
         group.add(artMesh);
         interactables.push(artMesh);

         // Wall placard below frame
         const placardCanvas = document.createElement("canvas");
         placardCanvas.width = 512;
         placardCanvas.height = 128;
         const indexLabel = String(idx + 1).padStart(2, "0");
         drawPlacardCanvas(
            placardCanvas,
            indexLabel,
            project.category,
            project.title,
            palette,
         );
         const placardTex = new THREE.CanvasTexture(placardCanvas);
         placardTex.colorSpace = THREE.SRGBColorSpace;
         placardTex.anisotropy = maxAnisotropy;
         texturesToDispose.push(placardTex);

         const placardMat = new THREE.MeshBasicMaterial({ map: placardTex });
         materialsToDispose.push(placardMat);
         const placardMesh = new THREE.Mesh(placardGeo, placardMat);
         placardMesh.position.set(0, -0.66, 0.004);
         placardMesh.userData = { kind: "project", index: idx };
         group.add(placardMesh);
         interactables.push(placardMesh);

         placards.push({
            canvas: placardCanvas,
            texture: placardTex,
            indexLabel,
            category: project.category,
            title: project.title,
         });

         // Aimed architectural ceiling track spotlight directly above & in front of this artwork
         const spotPos = arcPoint(
            corridorRadius,
            rOuter - 0.85,
            theta,
            CEILING_HEIGHT - 0.07,
         );
         const spotStem = new THREE.Mesh(spotStemGeo, fixtureHousingMat);
         spotStem.position.copy(spotPos);
         scene.add(spotStem);

         const spotHeadGroup = new THREE.Group();
         spotHeadGroup.position.set(spotPos.x, spotPos.y - 0.07, spotPos.z);
         spotHeadGroup.lookAt(pos);

         const spotBody = new THREE.Mesh(spotHeadGeo, fixtureHousingMat);
         spotHeadGroup.add(spotBody);

         const spotLens = new THREE.Mesh(spotLensGeo, steadyFixturePanelMat);
         spotLens.position.z = 0.076;
         spotHeadGroup.add(spotLens);

         scene.add(spotHeadGroup);

         scene.add(group);
      });

      // Optional Architectural Cracking Doorway Portal at end of corridor
      let portalCanvas: HTMLCanvasElement | null = null;
      let portalTexture: THREE.CanvasTexture | null = null;
      let doorPivot: THREE.Group | null = null;
      let portalGlowMat: THREE.MeshBasicMaterial | null = null;
      let portalLight: THREE.PointLight | null = null;
      let portalTheta = 0;

      if (showPortal) {
         const portalIdx = projects.length;
         portalTheta = thetaFirstArt + portalIdx * dTheta;
         const portalGroup = new THREE.Group();
         const pos = arcPoint(corridorRadius, rOuter - 0.08, portalTheta, 1.32);
         const inward = new THREE.Vector3(
            -Math.cos(portalTheta),
            0,
            Math.sin(portalTheta),
         );
         portalGroup.position.copy(pos);
         portalGroup.lookAt(pos.clone().add(inward));

         const washMesh = new THREE.Mesh(washGeo, washMat);
         washMesh.position.set(0, 1.1, -0.055);
         portalGroup.add(washMesh);

         // Deep recessed architectural doorway vestibule (0.56m deep, z = -0.02 to +0.56)
         const jambVGeo = new THREE.BoxGeometry(0.12, 2.58, 0.58);
         const jambHGeo = new THREE.BoxGeometry(1.78, 0.12, 0.58);
         const sillGeo = new THREE.BoxGeometry(1.78, 0.04, 0.58);
         const recessBackGeo = new THREE.PlaneGeometry(1.58, 2.46);
         const doorLeafGeo = new THREE.BoxGeometry(1.54, 2.42, 0.055);
         const portalPlaneGeo = new THREE.PlaneGeometry(1.52, 2.4);
         const handleGeo = new THREE.BoxGeometry(0.026, 0.28, 0.045);
         geometriesToDispose.push(
            jambVGeo,
            jambHGeo,
            sillGeo,
            recessBackGeo,
            doorLeafGeo,
            portalPlaneGeo,
            handleGeo,
         );

         const leftJamb = new THREE.Mesh(jambVGeo, frameMat);
         leftJamb.position.set(-0.83, 0, 0.27);
         const rightJamb = new THREE.Mesh(jambVGeo, frameMat);
         rightJamb.position.set(0.83, 0, 0.27);
         const topLintel = new THREE.Mesh(jambHGeo, frameMat);
         topLintel.position.set(0, 1.26, 0.27);
         const bottomSill = new THREE.Mesh(sillGeo, baseboardMat);
         bottomSill.position.set(0, -1.29, 0.27);
         portalGroup.add(leftJamb, rightJamb, topLintel, bottomSill);

         // Solid dark backing panel at the rear of the vestibule (z = -0.02, blocks outer wall cleanly)
         const recessDarkMat = new THREE.MeshBasicMaterial({
            color: "#0C0B0A",
         });
         materialsToDispose.push(recessDarkMat);
         const recessDarkMesh = new THREE.Mesh(recessBackGeo, recessDarkMat);
         recessDarkMesh.position.set(0, -0.02, -0.02);
         recessDarkMesh.userData = { kind: "portal", index: portalIdx };
         portalGroup.add(recessDarkMesh);
         interactables.push(recessDarkMesh);

         // Warm radial interior glow plane inside the vestibule at z = -0.01
         const portalGlowTexture = createPortalGlowTexture();
         texturesToDispose.push(portalGlowTexture);
         portalGlowMat = new THREE.MeshBasicMaterial({
            map: portalGlowTexture,
            color: isDark ? "#F5D7A4" : "#FFF1D6",
            transparent: true,
            opacity: 0.22,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
         });
         materialsToDispose.push(portalGlowMat);
         const recessGlowMesh = new THREE.Mesh(recessBackGeo, portalGlowMat);
         recessGlowMesh.position.set(0, -0.02, -0.01);
         recessGlowMesh.userData = { kind: "portal", index: portalIdx };
         portalGroup.add(recessGlowMesh);
         interactables.push(recessGlowMesh);

         // Soft warm architectural point light inside the vestibule at z = +0.22
         portalLight = new THREE.PointLight(
            isDark ? "#F5D7A4" : "#FFE8C2",
            0.35,
            6.5,
            1.6,
         );
         portalLight.position.set(0, 0.15, 0.22);
         portalGroup.add(portalLight);

         // Hinged 3D door leaf pivoted at z = +0.52 so it swings INWARD into the glowing chamber (+Y rotation)
         doorPivot = new THREE.Group();
         doorPivot.position.set(-0.77, -0.02, 0.52);

         const doorLeafMesh = new THREE.Mesh(doorLeafGeo, frameMat);
         doorLeafMesh.position.set(0.77, 0, 0);
         doorLeafMesh.userData = { kind: "portal", index: portalIdx };
         doorPivot.add(doorLeafMesh);
         interactables.push(doorLeafMesh);

         portalCanvas = document.createElement("canvas");
         portalCanvas.width = 512;
         portalCanvas.height = 768;
         drawPortalCanvas(portalCanvas, projects.length, palette);
         portalTexture = new THREE.CanvasTexture(portalCanvas);
         portalTexture.colorSpace = THREE.SRGBColorSpace;
         portalTexture.anisotropy = maxAnisotropy;
         texturesToDispose.push(portalTexture);

         const portalMat = new THREE.MeshBasicMaterial({ map: portalTexture });
         materialsToDispose.push(portalMat);
         const portalMesh = new THREE.Mesh(portalPlaneGeo, portalMat);
         portalMesh.position.set(0.77, 0, 0.03);
         portalMesh.userData = { kind: "portal", index: portalIdx };
         doorPivot.add(portalMesh);
         interactables.push(portalMesh);

         const handleMesh = new THREE.Mesh(handleGeo, matBoardMat);
         handleMesh.position.set(1.38, -0.06, 0.048);
         doorPivot.add(handleMesh);

         portalGroup.add(doorPivot);
         scene.add(portalGroup);
      }

      themeTargetsRef.current = {
         renderer,
         scene,
         fog,
         wallMat,
         floorMat,
         ceilingMat,
         baseboardMat,
         frameMat,
         matBoardMat,
         fixtureHousingMat,
         fixturePanelMats,
         haloMat,
         washMat,
         ambientLight,
         hemiLight,
         pointLights,
         basePointIntensity: palette.pointIntensity,
         currentPointIntensity: palette.pointIntensity,
         baseFixtureEmissiveIntensity: palette.fixtureEmissiveIntensity,
         currentFixtureEmissiveIntensity: palette.fixtureEmissiveIntensity,
         targetHaloOpacity: palette.haloOpacity,
         targetToneMappingExposure: palette.toneMappingExposure,
         placards,
         portalCanvas,
         portalTexture,
         portalGlowMat,
         portalLight,
         projectCount: projects.length,
      };

      // Raycaster & pointer interaction
      const raycaster = new THREE.Raycaster();
      const pointerNDC = new THREE.Vector2();
      let isDragging = false;
      let dragStartX = 0;
      let dragStartY = 0;
      let dragStartT = 0;
      let dragMoved = 0;
      let dragAxis: "none" | "x" | "y" = "none";

      const radiusSpeedScale = DEFAULT_CORRIDOR_RADIUS / corridorRadius;

      const wrapOrClampT = (val: number): number => {
         if (isClosedRing) {
            return val;
         }
         return Math.max(0, Math.min(maxT, val));
      };

      const updatePointerNDC = (clientX: number, clientY: number) => {
         const rect = renderer.domElement.getBoundingClientRect();
         pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
         pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      };

      const onPointerDown = (e: PointerEvent) => {
         if (portalTransitionRef.current.active) return;
         isDragging = true;
         dragStartX = e.clientX;
         dragStartY = e.clientY;
         dragStartT = targetTRef.current;
         dragMoved = 0;
         dragAxis = "none";
         lastUserInteractionRef.current = performance.now();
      };

      const onPointerMove = (e: PointerEvent) => {
         if (portalTransitionRef.current.active) return;
         const rect = renderer.domElement.getBoundingClientRect();
         const nx = (e.clientX - rect.left) / rect.width - 0.5;
         const ny = (e.clientY - rect.top) / rect.height - 0.5;
         parallaxTargetRef.current = { x: nx, y: ny };

         if (isDragging) {
            const dx = e.clientX - dragStartX;
            const dy = e.clientY - dragStartY;
            dragMoved = Math.max(dragMoved, Math.hypot(dx, dy));
            if (dragAxis === "none" && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
               dragAxis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
            }
            if (dragAxis === "x" && selectedIndexRef.current === null) {
               const sensitivity = 0.00075 * radiusSpeedScale;
               targetTRef.current = wrapOrClampT(dragStartT - dx * sensitivity);
               lastUserInteractionRef.current = performance.now();
            }
            return;
         }

         updatePointerNDC(e.clientX, e.clientY);
         raycaster.setFromCamera(pointerNDC, camera);
         const hits = raycaster.intersectObjects(interactables, false);
         setIsHoveringInteractable(hits.length > 0);
      };

      const onPointerUp = (e: PointerEvent) => {
         const wasClick = dragMoved < 6;
         isDragging = false;
         dragAxis = "none";
         if (!wasClick || portalTransitionRef.current.active) return;

         updatePointerNDC(e.clientX, e.clientY);
         raycaster.setFromCamera(pointerNDC, camera);
         const hits = raycaster.intersectObjects(interactables, false);
         if (hits.length > 0) {
            const data = hits[0].object.userData as {
               kind: "project" | "portal";
               index: number;
            };
            lastUserInteractionRef.current = performance.now();
            if (data.kind === "portal") {
               triggerPortalEnter();
            } else {
               selectedIndexRef.current = data.index;
               targetTRef.current = isClosedRing
                  ? shortestAngleTarget(currentTRef.current, data.index * dTheta)
                  : Math.max(0, Math.min(maxT, data.index * dTheta));
               setSelectedIndex(data.index);
               setActiveImageIdx(0);
            }
         }
      };

      const onPointerLeave = () => {
         isDragging = false;
         dragAxis = "none";
         parallaxTargetRef.current = { x: 0, y: 0 };
         setIsHoveringInteractable(false);
      };

      const onWheel = (e: WheelEvent) => {
         if (
            selectedIndexRef.current !== null ||
            portalTransitionRef.current.active
         )
            return;
         const dominant =
            Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
         if (Math.abs(dominant) < 2) return;
         if (!isClosedRing) {
            const atStart = targetTRef.current <= 0.001 && dominant < 0;
            const atEnd = targetTRef.current >= maxT - 0.001 && dominant > 0;
            if (atStart || atEnd) return;
         }
         e.preventDefault();
         targetTRef.current = wrapOrClampT(
            targetTRef.current + dominant * 0.00032 * radiusSpeedScale,
         );
         lastUserInteractionRef.current = performance.now();
      };

      const domEl = renderer.domElement;
      domEl.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      domEl.addEventListener("pointerleave", onPointerLeave);
      domEl.addEventListener("wheel", onWheel, { passive: false });

      // ResizeObserver
      const resizeObserver = new ResizeObserver((entries) => {
         for (const entry of entries) {
            const w = entry.contentRect.width;
            const h = entry.contentRect.height;
            if (w > 0 && h > 0) {
               currentAspect = w / h;
               camera.aspect = currentAspect;
               camera.fov = currentAspect < 0.9 ? 46 : 45;
               camera.updateProjectionMatrix();
               renderer.setSize(w, h);
            }
         }
      });
      resizeObserver.observe(container);

      // Animation loop
      let rafId: number | null = null;
      let isVisible = true;
      let lastTime = performance.now();
      let lastReportedNearest = -1;
      let mobileFactor = currentAspect < 0.9 ? 1 : 0;
      const desiredCamPos = new THREE.Vector3();
      const desiredLookAt = new THREE.Vector3();
      const tempArtPos = new THREE.Vector3();
      const tempInward = new THREE.Vector3();
      const tempViewerRight = new THREE.Vector3();
      const tempCamPos = new THREE.Vector3();
      const tempLookPos = new THREE.Vector3();
      const tempRightVec = new THREE.Vector3();
      const portalCenterPos = new THREE.Vector3();
      const portalInwardVec = new THREE.Vector3();
      const portalDesiredCamPos = new THREE.Vector3();
      const portalDesiredLookAt = new THREE.Vector3();
      const lookAheadTheta = 3.77 / corridorRadius;
      const currentCamPos = arcPoint(
         corridorRadius,
         corridorRadius + 0.85 * mobileFactor,
         0,
         CAMERA_EYE_Y,
      );
      const currentLookAt = arcPoint(
         corridorRadius,
         corridorRadius + 0.95 + 0.55 * mobileFactor,
         lookAheadTheta,
         CAMERA_EYE_Y - 0.04,
      );
      camera.position.copy(currentCamPos);
      camera.lookAt(currentLookAt);

      if (showPortal) {
         arcPoint(corridorRadius, rOuter - 0.08, portalTheta, 1.32, portalCenterPos);
         portalInwardVec.set(
            -Math.cos(portalTheta),
            0,
            Math.sin(portalTheta),
         );
      }

      const animate = (now: number) => {
         if (!isVisible) {
            rafId = null;
            return;
         }
         rafId = requestAnimationFrame(animate);
         const dt = Math.min(0.05, (now - lastTime) / 1000);
         lastTime = now;

         const isTransitioning = portalTransitionRef.current.active;

         // Gentle idle auto-stroll when not interacting, inspecting, or entering portal
         const idleMs = now - lastUserInteractionRef.current;
         if (
            !isTransitioning &&
            !reducedMotionRef.current &&
            selectedIndexRef.current === null &&
            !isDragging &&
            idleMs > 2400 &&
            totalItems > 1
         ) {
            if (!isClosedRing) {
               if (targetTRef.current < maxT) {
                  targetTRef.current = Math.min(
                     maxT,
                     targetTRef.current + dt * 0.018 * radiusSpeedScale,
                  );
               }
            } else {
               targetTRef.current += dt * 0.018 * radiusSpeedScale;
            }
         }

         // Smoothly damp spline position
         const damp = 1 - Math.exp(-8.2 * dt);
         currentTRef.current += (targetTRef.current - currentTRef.current) * damp;

         // Keep angles bounded on closed 360° ring without any visual jump (cos/sin are 2π-periodic)
         if (isClosedRing && !isDragging && Math.abs(currentTRef.current) > TWO_PI * 10) {
            const revolutions = Math.trunc(currentTRef.current / TWO_PI) * TWO_PI;
            currentTRef.current -= revolutions;
            targetTRef.current -= revolutions;
         }

         // Smoothly damp pointer parallax
         const pDamp = 1 - Math.exp(-5.0 * dt);
         const pxTarget =
            reducedMotionRef.current || isTransitioning
               ? 0
               : parallaxTargetRef.current.x;
         const pyTarget =
            reducedMotionRef.current || isTransitioning
               ? 0
               : parallaxTargetRef.current.y;
         parallaxCurrentRef.current.x +=
            (pxTarget - parallaxCurrentRef.current.x) * pDamp;
         parallaxCurrentRef.current.y +=
            (pyTarget - parallaxCurrentRef.current.y) * pDamp;

         // Compute doorway approach factor (final ~28% of corridor when showPortal is enabled)
         let doorApproach = 0;
         if (showPortal && maxT > 0 && selectedIndexRef.current === null) {
            const progress = Math.max(0, Math.min(1, currentTRef.current / maxT));
            if (progress > 0.72) {
               const raw = (progress - 0.72) / 0.28;
               doorApproach = raw * raw * (3 - 2 * raw);
            }
         }

         // Smoothly adapt framing for narrow/portrait mobile viewports (aspect < 0.9)
         const targetMobileFactor = currentAspect < 0.9 ? 1 : 0;
         mobileFactor +=
            (targetMobileFactor - mobileFactor) * (1 - Math.exp(-6.0 * dt));

         const selIdx = selectedIndexRef.current;
         if (isTransitioning && showPortal) {
            // 460ms forward camera dolly into the warm doorway light
            const elapsed = Math.min(
               1,
               Math.max(
                  0,
                  (now - portalTransitionRef.current.startTime) / 460,
               ),
            );
            const eased =
               elapsed < 0.5
                  ? 4 * elapsed * elapsed * elapsed
                  : 1 - Math.pow(-2 * elapsed + 2, 3) / 2;

            desiredCamPos
               .copy(portalCenterPos)
               .addScaledVector(portalInwardVec, 2.55 - 2.65 * eased);
            desiredCamPos.y = CAMERA_EYE_Y - 0.12 * eased;

            desiredLookAt
               .copy(portalCenterPos)
               .addScaledVector(portalInwardVec, -0.45);
            desiredLookAt.y = 1.42;

            if (doorPivot) {
               const targetDoorAngle = 0.34 + 0.58 * eased;
               doorPivot.rotation.y +=
                  (targetDoorAngle - doorPivot.rotation.y) *
                  (1 - Math.exp(-10 * dt));
            }
            if (portalGlowMat) {
               portalGlowMat.opacity = 0.65 + 0.35 * eased;
            }
            if (portalLight) {
               portalLight.intensity = 1.65 + 1.6 * eased;
            }

            if (elapsed >= 1 && !portalTransitionRef.current.navigated) {
               portalTransitionRef.current.navigated = true;
               router.push("/projects");
            }
         } else if (selIdx !== null && selIdx < projects.length) {
            // Walk-up framing: stand directly in front of selected artwork,
            // offset so the artwork sits cleanly in the left ~60% of the canvas
            const theta = thetaFirstArt + selIdx * dTheta;
            arcPoint(corridorRadius, rOuter - 0.03, theta, HANGING_HEIGHT, tempArtPos);
            tempInward.set(-Math.cos(theta), 0, Math.sin(theta));
            // Viewer's right when facing the outer wall is (sin(theta), 0, cos(theta))
            tempViewerRight.set(Math.sin(theta), 0, Math.cos(theta));

            const inspectRightOffset = 0.36 * (1 - mobileFactor);
            desiredCamPos
               .copy(tempArtPos)
               .addScaledVector(tempInward, 2.05 + 0.65 * mobileFactor)
               .addScaledVector(tempViewerRight, inspectRightOffset);
            desiredCamPos.y = HANGING_HEIGHT - 0.04;

            desiredLookAt
               .copy(tempArtPos)
               .addScaledVector(tempViewerRight, inspectRightOffset);
            desiredLookAt.y = HANGING_HEIGHT - 0.04 - 0.42 * mobileFactor;
         } else {
            // Corridor walk along the left-curving arc
            // Shifted away from inner curved wall on desktop (+0.38m) and closer to outer artwork wall on mobile (+0.85m)
            const thetaCam = currentTRef.current;
            const thetaLook = thetaCam + lookAheadTheta;

            arcPoint(
               corridorRadius,
               corridorRadius + 0.85 * mobileFactor,
               thetaCam,
               CAMERA_EYE_Y,
               tempCamPos,
            );
            arcPoint(
               corridorRadius,
               corridorRadius + 0.95 + 0.55 * mobileFactor,
               thetaLook,
               CAMERA_EYE_Y - 0.04,
               tempLookPos,
            );

            // Subtle pointer parallax yaw/pitch
            tempRightVec.set(Math.cos(thetaCam), 0, -Math.sin(thetaCam));
            tempLookPos.addScaledVector(
               tempRightVec,
               parallaxCurrentRef.current.x * 0.55,
            );
            tempLookPos.y -= parallaxCurrentRef.current.y * 0.35;

            desiredCamPos.copy(tempCamPos);
            desiredLookAt.copy(tempLookPos);

            // Auto-center onto cracking doorway in final ~12% of corridor
            if (showPortal && doorApproach > 0.001) {
               portalDesiredCamPos
                  .copy(portalCenterPos)
                  .addScaledVector(portalInwardVec, 2.55);
               portalDesiredCamPos.y = CAMERA_EYE_Y - 0.06;

               portalDesiredLookAt.copy(portalCenterPos);
               portalDesiredLookAt.y = 1.46;

               desiredCamPos.lerp(portalDesiredCamPos, doorApproach);
               desiredLookAt.lerp(portalDesiredLookAt, doorApproach);
            }
         }

         // Smoothly pivot door leaf inward into glowing chamber (+0.34 rad over progress > 0.72) and ramp warm interior light
         if (showPortal && !isTransitioning) {
            const doorLerp = 1 - Math.exp(-2.8 * dt);
            const targetAngle = reducedMotionRef.current
               ? 0
               : 0.34 * doorApproach;
            if (doorPivot) {
               doorPivot.rotation.y +=
                  (targetAngle - doorPivot.rotation.y) * doorLerp;
            }
            if (portalGlowMat) {
               const targetOpacity = 0.35 + 0.65 * doorApproach;
               portalGlowMat.opacity +=
                  (targetOpacity - portalGlowMat.opacity) * doorLerp;
            }
            if (portalLight) {
               const targetIntensity = 0.85 + 2.6 * doorApproach;
               portalLight.intensity +=
                  (targetIntensity - portalLight.intensity) * doorLerp;
            }
         }

         const camLerp = 1 - Math.exp(-(isTransitioning ? 12.0 : 5.5) * dt);
         currentCamPos.lerp(desiredCamPos, camLerp);
         currentLookAt.lerp(desiredLookAt, camLerp);

         camera.position.copy(currentCamPos);
         camera.lookAt(currentLookAt);

         // Smooth dimmable architectural light warm-up when toggling Light/Dark theme (~500ms settle)
         const lightLerpAlpha = Math.min(1, dt * 4.5);
         const tTargets = themeTargetsRef.current;
         if (tTargets) {
            tTargets.renderer.toneMappingExposure = THREE.MathUtils.lerp(
               tTargets.renderer.toneMappingExposure,
               tTargets.targetToneMappingExposure,
               lightLerpAlpha,
            );
            tTargets.haloMat.opacity = THREE.MathUtils.lerp(
               tTargets.haloMat.opacity,
               tTargets.targetHaloOpacity,
               lightLerpAlpha,
            );
            tTargets.currentFixtureEmissiveIntensity = THREE.MathUtils.lerp(
               tTargets.currentFixtureEmissiveIntensity,
               tTargets.baseFixtureEmissiveIntensity,
               lightLerpAlpha,
            );
            tTargets.currentPointIntensity = THREE.MathUtils.lerp(
               tTargets.currentPointIntensity,
               tTargets.basePointIntensity,
               lightLerpAlpha,
            );

            steadyFixturePanelMat.emissiveIntensity =
               tTargets.currentFixtureEmissiveIntensity;
            for (let p = 0; p < tTargets.pointLights.length; p++) {
               tTargets.pointLights[p].intensity =
                  tTargets.currentPointIntensity;
            }
         }

         // Subtle realistic fluorescent ballast flicker on 2 ceiling fixtures (steady when reduced motion)
         const baseIntensity =
            tTargets?.currentPointIntensity ?? palette.pointIntensity;
         const baseEmissiveIntensity =
            tTargets?.currentFixtureEmissiveIntensity ??
            palette.fixtureEmissiveIntensity;
         const timeSec = now * 0.001;
         for (let f = 0; f < flickerFixtures.length; f++) {
            const fx = flickerFixtures[f];
            const mult = reducedMotionRef.current
               ? 1.0
               : computeFluorescentFlicker(timeSec, fx.phaseOffset);
            fx.panelMat.emissiveIntensity = baseEmissiveIntensity * mult;
            fx.light.intensity = baseIntensity * mult;
         }

         // Track nearest artwork index for HUD
         const nearest = isClosedRing
            ? ((Math.round(currentTRef.current / dTheta) % totalItems) +
                 totalItems) %
              totalItems
            : Math.max(
                 0,
                 Math.min(
                    totalItems - 1,
                    Math.round(currentTRef.current / dTheta),
                 ),
              );
         if (nearest !== lastReportedNearest) {
            lastReportedNearest = nearest;
            setNearestIndex(nearest);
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
         (entries) => {
            const entry = entries[0];
            if (!entry) return;
            isVisible = entry.isIntersecting;
            if (isVisible) {
               startLoop();
            } else {
               stopLoop();
            }
         },
         { threshold: 0 },
      );
      intersectionObserver.observe(container);

      startLoop();

      return () => {
         stopLoop();
         resizeObserver.disconnect();
         intersectionObserver.disconnect();
         domEl.removeEventListener("pointerdown", onPointerDown);
         window.removeEventListener("pointermove", onPointerMove);
         window.removeEventListener("pointerup", onPointerUp);
         domEl.removeEventListener("pointerleave", onPointerLeave);
         domEl.removeEventListener("wheel", onWheel);

         geometriesToDispose.forEach((g) => g.dispose());
         materialsToDispose.forEach((m) => m.dispose());
         texturesToDispose.forEach((t) => t.dispose());
         renderer.dispose();
         themeTargetsRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [projects, showPortal, isClosedRing, corridorRadius, rInner, rOuter, dTheta, thetaFirstArt, totalItems, maxT, router, triggerPortalEnter]);

   // Smoothly update scene colors, fog, lights, and placards when theme changes
   useEffect(() => {
      const targets = themeTargetsRef.current;
      if (!targets) return;
      const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;

      targets.targetToneMappingExposure = palette.toneMappingExposure;
      targets.scene.background = new THREE.Color(palette.background);
      targets.fog.color.set(palette.fog);
      targets.wallMat.color.set(palette.wall);
      targets.floorMat.color.set(palette.floor);
      targets.ceilingMat.color.set(palette.ceiling);
      targets.baseboardMat.color.set(palette.baseboard);
      targets.frameMat.color.set(palette.frame);
      targets.matBoardMat.color.set(palette.mat);
      targets.fixtureHousingMat.color.set(palette.fixtureHousing);
      targets.baseFixtureEmissiveIntensity = palette.fixtureEmissiveIntensity;
      targets.fixturePanelMats.forEach((mat) => {
         mat.color.set(palette.fixtureEmissive);
         mat.emissive.set(palette.fixtureEmissive);
      });
      targets.targetHaloOpacity = palette.haloOpacity;
      targets.washMat.opacity = palette.washOpacity;

      targets.ambientLight.color.set(palette.lightColor);
      targets.ambientLight.intensity = palette.ambientIntensity;
      targets.hemiLight.color.set(palette.lightColor);
      targets.hemiLight.groundColor.set(palette.floor);
      targets.hemiLight.intensity = palette.hemiIntensity;
      targets.basePointIntensity = palette.pointIntensity;
      targets.pointLights.forEach((pt) => {
         pt.color.set(palette.lightColor);
      });

      targets.placards.forEach((entry) => {
         drawPlacardCanvas(
            entry.canvas,
            entry.indexLabel,
            entry.category,
            entry.title,
            palette,
         );
         entry.texture.needsUpdate = true;
      });

      if (targets.portalCanvas && targets.portalTexture) {
         drawPortalCanvas(
            targets.portalCanvas,
            targets.projectCount,
            palette,
         );
         targets.portalTexture.needsUpdate = true;
      }
      if (targets.portalGlowMat) {
         targets.portalGlowMat.color.set(isDark ? "#F5D7A4" : "#FFF1D6");
      }
      if (targets.portalLight) {
         targets.portalLight.color.set(isDark ? "#F5D7A4" : "#FFE8C2");
      }
   }, [isDark]);

   // Keyboard navigation
   const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Escape" && selectedIndex !== null) {
         e.preventDefault();
         closeDetail();
         return;
      }
      if (e.key === "ArrowRight" || e.key === "ArrowUp") {
         e.preventDefault();
         stepBy(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
         e.preventDefault();
         stepBy(-1);
      }
   };

   const isPortalNearest = showPortal && nearestIndex === projects.length;
   const nearestProject = !isPortalNearest ? projects[nearestIndex] : null;
   const isFigmaLink = selectedProject?.link.includes("figma.com") ?? false;

   return (
      <div
         role="region"
         aria-label="3D Curved Architectural Hallway Gallery"
         tabIndex={0}
         onKeyDown={handleKeyDown}
         className={`relative w-full ${heightClass} overflow-hidden ${
            fullBleed
               ? ""
               : "rounded-none sm:rounded-2xl border-y sm:border border-border"
         } bg-background select-none outline-none focus-visible:ring-2 focus-visible:ring-foreground/30`}>
         {/* WebGL Canvas Container */}
         <div
            ref={containerRef}
            className={`h-full w-full touch-pan-y ${
               isHoveringInteractable ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"
            }`}
         />

         {/* 520ms Full-Screen Radial Water-Ripple Portal Transition */}
         <div
            aria-hidden="true"
            style={{
               clipPath: isEnteringPortal
                  ? "circle(150vmax at 50% 50%)"
                  : "circle(0px at 50% 50%)",
               transitionProperty: "clip-path, opacity",
               transitionDuration: "520ms",
               transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
            }}
            className={`pointer-events-none fixed inset-0 z-[90] bg-background motion-reduce:transition-none ${
               isEnteringPortal ? "opacity-100" : "opacity-0"
            }`}
         />
         <div
            aria-hidden="true"
            style={{
               transform: isEnteringPortal ? "scale(2.8)" : "scale(0.12)",
               transitionProperty: "transform, opacity",
               transitionDuration: "520ms",
               transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
            }}
            className={`pointer-events-none fixed left-1/2 top-1/2 z-[91] h-[60vmax] w-[60vmax] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-foreground/25 motion-reduce:transition-none ${
               isEnteringPortal ? "opacity-80" : "opacity-0"
            }`}
         />

         {/* Compact Bottom Navigation HUD */}
         <div
            className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 bg-gradient-to-t from-background/85 via-background/45 to-transparent px-4 py-3.5 sm:px-5 ${
               fullBleed ? "pr-20 sm:pr-24" : ""
            }`}>
            <div className="pointer-events-auto flex items-center gap-2 shrink-0">
               <button
                  type="button"
                  onClick={() => stepBy(-1)}
                  disabled={!isClosedRing && nearestIndex === 0}
                  aria-label="Previous artwork"
                  className="inline-flex h-10 w-10 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-md border border-border bg-card/90 backdrop-blur-sm text-foreground transition-colors [@media(hover:hover)]:hover:border-foreground/40 disabled:opacity-35 disabled:pointer-events-none active:scale-[0.97] cursor-pointer">
                  <ChevronLeft className="h-4 w-4" />
               </button>
               <button
                  type="button"
                  onClick={() => stepBy(1)}
                  disabled={!isClosedRing && nearestIndex >= totalItems - 1}
                  aria-label="Next artwork"
                  className="inline-flex h-10 w-10 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-md border border-border bg-card/90 backdrop-blur-sm text-foreground transition-colors [@media(hover:hover)]:hover:border-foreground/40 disabled:opacity-35 disabled:pointer-events-none active:scale-[0.97] cursor-pointer">
                  <ChevronRight className="h-4 w-4" />
               </button>
               <span className="ml-1 font-mono text-xs text-foreground/80 tabular-nums whitespace-nowrap shrink-0">
                  {String(nearestIndex + 1).padStart(2, "0")} /{" "}
                  {String(totalItems).padStart(2, "0")}
               </span>
            </div>

            <div className="hidden md:flex items-center gap-2 min-w-0">
               <span className="truncate font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {isPortalNearest
                     ? "Enter Full Gallery"
                     : nearestProject?.title ?? ""}
               </span>
               <span className="text-border">·</span>
               <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/80">
                  Drag, scroll, or click a frame
               </span>
            </div>

            <div className="pointer-events-auto flex items-center gap-2 shrink-0">
               {isPortalNearest ? (
                  <button
                     type="button"
                     onClick={triggerPortalEnter}
                     className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-foreground/30 bg-foreground px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-background transition-opacity [@media(hover:hover)]:hover:opacity-90 active:scale-[0.97] cursor-pointer">
                     <span className="sm:hidden">Enter</span>
                     <span className="hidden sm:inline">Enter Full Gallery</span>
                     <ArrowRight className="h-3 w-3 shrink-0" />
                  </button>
               ) : (
                  nearestProject &&
                  selectedIndex === null && (
                     <button
                        type="button"
                        onClick={() => {
                           selectedIndexRef.current = nearestIndex;
                           targetTRef.current = isClosedRing
                              ? shortestAngleTarget(
                                   currentTRef.current,
                                   nearestIndex * dTheta,
                                )
                              : Math.max(
                                   0,
                                   Math.min(maxT, nearestIndex * dTheta),
                                );
                           setSelectedIndex(nearestIndex);
                           setActiveImageIdx(0);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-border bg-card/90 backdrop-blur-sm px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-foreground transition-colors hover:border-foreground/40 cursor-pointer">
                        <span>Inspect</span>
                        <ArrowUpRight className="h-3 w-3" />
                     </button>
                  )
               )}
            </div>
         </div>

         {/* Editorial Detail Panel (bottom sheet on mobile so zoomed artwork stays visible; right panel on sm+) */}
         {selectedProject && (
            <aside
               aria-label={`${selectedProject.title} details`}
               className="absolute inset-x-0 bottom-0 max-h-[46%] sm:inset-x-auto sm:inset-y-0 sm:right-0 sm:max-h-none z-30 flex w-full sm:w-[370px] flex-col rounded-t-2xl sm:rounded-none border-t sm:border-t-0 sm:border-l border-border bg-card/95 backdrop-blur-md text-card-foreground shadow-xl">
               <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
                  <div className="min-w-0">
                     <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                        {String((selectedIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                        {selectedProject.category}
                     </p>
                     <h3 className="mt-1 text-lg font-semibold tracking-tight text-foreground truncate">
                        {selectedProject.title}
                     </h3>
                  </div>
                  <button
                     type="button"
                     onClick={closeDetail}
                     aria-label="Close project details"
                     className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:text-foreground hover:border-foreground/40 cursor-pointer">
                     <X className="h-4 w-4" />
                  </button>
               </div>

               <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
                  {/* Multi-screenshot switcher */}
                  {galleryImages.length > 1 && (
                     <div className="space-y-2">
                        <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-secondary">
                           <img
                              src={galleryImages[activeImageIdx] ?? selectedProject.image}
                              alt={`${selectedProject.title} screenshot ${activeImageIdx + 1}`}
                              className="h-full w-full object-cover"
                           />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                           <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground tabular-nums">
                              View {activeImageIdx + 1} / {galleryImages.length}
                           </span>
                           <div className="flex items-center gap-1.5">
                              {galleryImages.map((imgUrl, idx) => (
                                 <button
                                    key={imgUrl}
                                    type="button"
                                    onClick={() => setActiveImageIdx(idx)}
                                    aria-label={`Show screenshot ${idx + 1}`}
                                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                       idx === activeImageIdx
                                          ? "w-5 bg-foreground"
                                          : "w-1.5 bg-foreground/25 hover:bg-foreground/45"
                                    }`}
                                 />
                              ))}
                           </div>
                        </div>
                     </div>
                  )}

                  <div>
                     <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-1.5">
                        Overview
                     </p>
                     <p className="text-sm leading-relaxed text-muted-foreground">
                        {selectedProject.description}
                     </p>
                  </div>

                  <div>
                     <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                        Tech Stack
                     </p>
                     <div className="flex flex-wrap gap-1.5">
                        {selectedProject.tech.map((tag) => (
                           <span
                              key={tag}
                              className="rounded-md border border-border bg-secondary px-2.5 py-1 font-mono text-[11px] text-foreground">
                              {tag}
                           </span>
                        ))}
                     </div>
                  </div>
               </div>

               <div className="border-t border-border px-5 pr-24 sm:pr-5 py-4 flex flex-wrap items-center gap-2.5">
                  <a
                     href={`/projects/${selectedProject.slug}`}
                     className="inline-flex w-full items-center justify-center rounded-md border border-border bg-background px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:border-foreground/40">
                     Case Study
                  </a>
                  {selectedProject.liveLink && (
                     <a
                        href={selectedProject.liveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-foreground px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-background transition-opacity hover:opacity-90">
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Live Demo</span>
                     </a>
                  )}
                  {selectedProject.link && (
                     <a
                        href={selectedProject.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-border bg-background px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:border-foreground/40">
                        {isFigmaLink ? (
                           <Figma className="h-3.5 w-3.5" />
                        ) : (
                           <Github className="h-3.5 w-3.5" />
                        )}
                        <span>{isFigmaLink ? "Figma" : "Source"}</span>
                     </a>
                  )}
               </div>
            </aside>
         )}
      </div>
   );
}
