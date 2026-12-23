"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { playArcadeSound, playKeyClick } from "@/lib/sound";

export type ArcadeGameId = "dino" | "snake" | "2048" | "tetris" | "typing";

interface ArcadeModalProps {
   game: ArcadeGameId | null;
   onClose: () => void;
}

export function DinoIcon() {
   return (
      <svg
         width="16"
         height="16"
         viewBox="0 0 16 16"
         fill="currentColor"
         aria-hidden="true"
         style={{ flexShrink: 0 }}>
         <rect x="7" y="1" width="7" height="5" />
         <rect x="9" y="2" width="1" height="1" fill="var(--bg)" />
         <rect x="11" y="6" width="3" height="1" />
         <rect x="5" y="6" width="6" height="5" />
         <rect x="3" y="7" width="4" height="4" />
         <rect x="1" y="6" width="2" height="3" />
         <rect x="11" y="8" width="2" height="1" />
         <rect x="5" y="11" width="2" height="4" />
         <rect x="9" y="11" width="2" height="3" />
      </svg>
   );
}

export function SnakeIcon() {
   return (
      <svg
         width="16"
         height="16"
         viewBox="0 0 16 16"
         fill="currentColor"
         aria-hidden="true"
         style={{ flexShrink: 0 }}>
         <rect x="2" y="10" width="3" height="3" />
         <rect x="5" y="10" width="3" height="3" />
         <rect x="8" y="10" width="3" height="3" />
         <rect x="8" y="7" width="3" height="3" />
         <rect x="8" y="4" width="3" height="3" />
         <rect x="11" y="4" width="3" height="3" />
         <rect x="3" y="3" width="3" height="3" fill="var(--accent)" />
      </svg>
   );
}

export function Grid2048Icon() {
   return (
      <svg
         width="16"
         height="16"
         viewBox="0 0 16 16"
         fill="currentColor"
         aria-hidden="true"
         style={{ flexShrink: 0 }}>
         <rect x="1" y="1" width="6" height="6" rx="1" opacity="0.35" />
         <rect x="9" y="1" width="6" height="6" rx="1" opacity="0.65" />
         <rect x="1" y="9" width="6" height="6" rx="1" opacity="0.65" />
         <rect x="9" y="9" width="6" height="6" rx="1" fill="var(--accent)" />
      </svg>
   );
}

export function TetrisIcon() {
   return (
      <svg
         width="16"
         height="16"
         viewBox="0 0 16 16"
         fill="currentColor"
         aria-hidden="true"
         style={{ flexShrink: 0 }}>
         <rect x="6" y="2" width="4" height="4" fill="var(--accent)" />
         <rect x="2" y="6" width="4" height="4" />
         <rect x="6" y="6" width="4" height="4" fill="var(--accent)" />
         <rect x="10" y="6" width="4" height="4" />
         <rect x="2" y="10" width="4" height="4" opacity="0.5" />
         <rect x="10" y="10" width="4" height="4" opacity="0.5" />
      </svg>
   );
}

export function KeyboardIcon() {
   return (
      <svg
         width="16"
         height="16"
         viewBox="0 0 16 16"
         fill="none"
         stroke="currentColor"
         strokeWidth="1.4"
         aria-hidden="true"
         style={{ flexShrink: 0 }}>
         <rect x="1.5" y="3.5" width="13" height="9" rx="1" />
         <path d="M4 6.5h1M7 6.5h2M11 6.5h1M4 9.5h8" strokeLinecap="square" />
      </svg>
   );
}

/* =========================================================================
   1:1 CHROME DINO RUNNER (Pixel-art T-Rex, Ducking, Cacti, Pterodactyls)
   ========================================================================= */
function DinoGame({ active }: { active: boolean }) {
   const canvasRef = useRef<HTMLCanvasElement | null>(null);
   const [hiScore, setHiScore] = useState(() => {
      if (typeof window === "undefined") return 0;
      try {
         return Number(localStorage.getItem("carl_dino_hi") || "0") || 0;
      } catch {
         return 0;
      }
   });
   const [status, setStatus] = useState<"idle" | "playing" | "over">("idle");

   const stateRef = useRef({
      running: false,
      over: false,
      score: 0,
      hi: 0,
      speed: 4.5,
      frame: 0,
      groundX: 0,
      dinoY: 0, // height above ground
      dinoVy: 0,
      ducking: false,
      obstacles: [] as {
         x: number;
         w: number;
         h: number;
         y: number;
         kind: "cactus-sm" | "cactus-lg" | "cactus-dbl" | "bird";
      }[],
      clouds: [
         { x: 140, y: 34 },
         { x: 380, y: 22 },
         { x: 560, y: 44 },
      ],
      nextSpawn: 45,
   });

   useEffect(() => {
      stateRef.current.hi = hiScore;
   }, [hiScore]);

   const jump = useCallback(() => {
      const s = stateRef.current;
      if (s.over) {
         // Reset
         s.over = false;
         s.running = true;
         s.score = 0;
         s.speed = 4.5;
         s.frame = 0;
         s.dinoY = 0;
         s.dinoVy = 0;
         s.ducking = false;
         s.obstacles = [];
         s.nextSpawn = 55;
         setStatus("playing");
         return;
      }
      if (!s.running) {
         s.running = true;
         setStatus("playing");
      }
      if (s.dinoY <= 0.5) {
         s.dinoVy = 11.2;
         playArcadeSound("jump");
      }
   }, []);

   useEffect(() => {
      if (!active) return;

      const onKeyDown = (e: KeyboardEvent) => {
         if (e.code === "Space" || e.code === "ArrowUp" || e.key === "w") {
            e.preventDefault();
            jump();
         } else if (e.code === "ArrowDown" || e.key === "s") {
            e.preventDefault();
            stateRef.current.ducking = true;
            if (stateRef.current.dinoY > 0) {
               stateRef.current.dinoVy = Math.min(stateRef.current.dinoVy, -6);
            }
         }
      };
      const onKeyUp = (e: KeyboardEvent) => {
         if (e.code === "ArrowDown" || e.key === "s") {
            stateRef.current.ducking = false;
         }
      };

      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("keyup", onKeyUp);
      return () => {
         window.removeEventListener("keydown", onKeyDown);
         window.removeEventListener("keyup", onKeyUp);
      };
   }, [active, jump]);

   useEffect(() => {
      if (!active) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const W = 620;
      const H = 170;
      const GROUND = 142;
      const DINO_X = 48;
      let rafId = 0;
      let lastTime = performance.now();

      const drawPixelDino = (
         x: number,
         groundY: number,
         ducking: boolean,
         legToggle: boolean,
         dead: boolean,
         ink: string,
         bg: string,
      ) => {
         ctx.fillStyle = ink;
         if (ducking && !dead) {
            // Ducking T-Rex (wide, low)
            const y = groundY - 24;
            ctx.fillRect(x, y + 6, 36, 12); // body
            ctx.fillRect(x + 32, y + 2, 18, 12); // head
            ctx.fillRect(x + 42, y + 14, 8, 2); // jaw
            ctx.fillRect(x - 6, y + 6, 6, 6); // tail
            ctx.fillStyle = bg;
            ctx.fillRect(x + 38, y + 5, 3, 3); // eye
            ctx.fillStyle = ink;
            // legs
            if (legToggle) {
               ctx.fillRect(x + 10, y + 18, 4, 6);
               ctx.fillRect(x + 22, y + 18, 4, 3);
            } else {
               ctx.fillRect(x + 10, y + 18, 4, 3);
               ctx.fillRect(x + 22, y + 18, 4, 6);
            }
            return;
         }

         const y = groundY - 40;
         // Head
         ctx.fillRect(x + 16, y, 18, 14);
         ctx.fillRect(x + 26, y + 14, 8, 2); // jaw
         // Eye
         ctx.fillStyle = bg;
         ctx.fillRect(x + 21, y + 3, 3, 3);
         if (dead) {
            ctx.fillStyle = ink;
            ctx.fillRect(x + 22, y + 4, 1, 1);
         }
         ctx.fillStyle = ink;
         // Neck & torso
         ctx.fillRect(x + 10, y + 14, 14, 14);
         ctx.fillRect(x + 6, y + 18, 14, 12);
         // Arm
         ctx.fillRect(x + 24, y + 18, 6, 3);
         ctx.fillRect(x + 28, y + 21, 2, 3);
         // Tail
         ctx.fillRect(x, y + 16, 6, 8);
         ctx.fillRect(x - 3, y + 13, 4, 6);
         // Legs
         if (dead) {
            ctx.fillRect(x + 9, y + 30, 4, 10);
            ctx.fillRect(x + 17, y + 30, 4, 10);
         } else if (legToggle) {
            ctx.fillRect(x + 9, y + 30, 4, 10);
            ctx.fillRect(x + 17, y + 30, 4, 5);
         } else {
            ctx.fillRect(x + 9, y + 30, 4, 5);
            ctx.fillRect(x + 17, y + 30, 4, 10);
         }
      };

      const drawCactus = (
         x: number,
         groundY: number,
         w: number,
         h: number,
         kind: "cactus-sm" | "cactus-lg" | "cactus-dbl",
         color: string,
      ) => {
         ctx.fillStyle = color;
         if (kind === "cactus-dbl") {
            drawCactus(x, groundY, 14, 28, "cactus-sm", color);
            drawCactus(x + 16, groundY, 16, 36, "cactus-lg", color);
            return;
         }
         const trunkW = Math.max(6, Math.floor(w * 0.42));
         const tx = x + Math.floor((w - trunkW) / 2);
         ctx.fillRect(tx, groundY - h, trunkW, h);
         // Left arm
         ctx.fillRect(x, groundY - Math.floor(h * 0.65), tx - x, 4);
         ctx.fillRect(x, groundY - Math.floor(h * 0.85), 4, Math.floor(h * 0.25));
         // Right arm
         ctx.fillRect(tx + trunkW, groundY - Math.floor(h * 0.55), x + w - (tx + trunkW), 4);
         ctx.fillRect(x + w - 4, groundY - Math.floor(h * 0.78), 4, Math.floor(h * 0.26));
      };

      const drawBird = (x: number, y: number, flap: boolean, color: string) => {
         ctx.fillStyle = color;
         ctx.fillRect(x, y + 6, 10, 4); // beak
         ctx.fillRect(x + 8, y + 4, 16, 8); // body
         ctx.fillRect(x + 24, y + 6, 6, 4); // tail
         if (flap) {
            ctx.fillRect(x + 10, y - 6, 8, 10); // wing up
         } else {
            ctx.fillRect(x + 10, y + 12, 8, 8); // wing down
         }
      };

      const loop = (now: number) => {
         const dt = Math.min((now - lastTime) / 16.6667, 2.2);
         lastTime = now;
         const s = stateRef.current;
         const dark = document.documentElement.classList.contains("dark");
         const bg = dark ? "#111110" : "#F6F5F2";
         const ink = dark ? "#F2F0EB" : "#171614";
         const muted = dark ? "#3D3B36" : "#C5C0B4";
         const accent = dark ? "#F06A3A" : "#D94E1F";

         ctx.fillStyle = bg;
         ctx.fillRect(0, 0, W, H);

         // Update physics (delta-time normalized to 60fps)
         if (s.running && !s.over) {
            s.frame += dt;
            s.score += 0.12 * dt;
            s.speed = Math.min(9.5, 4.5 + Math.floor(s.score / 120) * 0.35);
            s.groundX = (s.groundX + s.speed * dt) % 24;

            // Dino gravity
            if (s.dinoY > 0 || s.dinoVy > 0) {
               s.dinoY += s.dinoVy * dt;
               s.dinoVy -= 0.58 * dt;
               if (s.dinoY <= 0) {
                  s.dinoY = 0;
                  s.dinoVy = 0;
               }
            }

            // Clouds
            s.clouds.forEach((c) => {
               c.x -= s.speed * 0.18 * dt;
               if (c.x < -40) c.x = W + 20 + Math.random() * 80;
            });

            // Spawn obstacles
            s.nextSpawn -= dt;
            if (s.nextSpawn <= 0) {
               const r = Math.random();
               if (s.score > 220 && r < 0.28) {
                  const flyY = Math.random() > 0.5 ? GROUND - 38 : GROUND - 56;
                  s.obstacles.push({ x: W + 20, w: 30, h: 18, y: flyY, kind: "bird" });
               } else if (r < 0.55) {
                  s.obstacles.push({ x: W + 20, w: 15, h: 28, y: GROUND - 28, kind: "cactus-sm" });
               } else if (r < 0.82) {
                  s.obstacles.push({ x: W + 20, w: 18, h: 38, y: GROUND - 38, kind: "cactus-lg" });
               } else {
                  s.obstacles.push({ x: W + 20, w: 32, h: 36, y: GROUND - 36, kind: "cactus-dbl" });
               }
               s.nextSpawn = Math.max(48, Math.floor(82 - s.speed * 2.5 + Math.random() * 48));
            }

            // Move obstacles + AABB collision (forgiving 4px inset)
            const dinoH = s.ducking && s.dinoY === 0 ? 22 : 38;
            const dinoW = s.ducking && s.dinoY === 0 ? 44 : 26;
            const dinoTop = GROUND - s.dinoY - dinoH;
            const dinoLeft = DINO_X + 4;

            for (let i = s.obstacles.length - 1; i >= 0; i--) {
               const o = s.obstacles[i];
               o.x -= s.speed * dt;
               if (o.x + o.w < -20) {
                  s.obstacles.splice(i, 1);
                  continue;
               }
               if (
                  dinoLeft < o.x + o.w - 4 &&
                  dinoLeft + dinoW - 6 > o.x + 4 &&
                  dinoTop < o.y + o.h - 4 &&
                  dinoTop + dinoH - 4 > o.y + 4
               ) {
                  s.over = true;
                  playArcadeSound("gameover");
                  setStatus("over");
                  const finalScore = Math.floor(s.score);
                  if (finalScore > s.hi) {
                     s.hi = finalScore;
                     setHiScore(finalScore);
                     try {
                        localStorage.setItem("carl_dino_hi", String(finalScore));
                     } catch {
                        // Ignore
                     }
                  }
               }
            }
         }

         // Draw clouds
         ctx.fillStyle = muted;
         s.clouds.forEach((c) => {
            ctx.fillRect(c.x, c.y, 26, 6);
            ctx.fillRect(c.x + 6, c.y - 4, 14, 4);
         });

         // Draw horizon line & pebbles
         ctx.fillStyle = muted;
         ctx.fillRect(0, GROUND, W, 1);
         for (let gx = -s.groundX; gx < W; gx += 24) {
            ctx.fillRect(gx, GROUND + 5, 4, 1);
            ctx.fillRect(gx + 12, GROUND + 9, 2, 1);
         }

         // Draw obstacles
         s.obstacles.forEach((o) => {
            if (o.kind === "bird") {
               drawBird(o.x, o.y, Math.floor(s.frame / 10) % 2 === 0, accent);
            } else {
               drawCactus(o.x, GROUND, o.w, o.h, o.kind, ink);
            }
         });

         // Draw Dino
         drawPixelDino(
            DINO_X,
            GROUND - s.dinoY,
            s.ducking && s.dinoY === 0,
            Math.floor(s.frame / 6) % 2 === 0,
            s.over,
            ink,
            bg,
         );

         // Draw Score HUD
         ctx.fillStyle = muted;
         ctx.font = '11px "JetBrains Mono", monospace';
         ctx.textAlign = "right";
         const hiStr = String(Math.max(s.hi, Math.floor(s.score))).padStart(5, "0");
         const scStr = String(Math.floor(s.score)).padStart(5, "0");
         ctx.fillText(`HI ${hiStr}  ${scStr}`, W - 14, 22);

         if (!s.running && !s.over) {
            ctx.fillStyle = ink;
            ctx.textAlign = "center";
            ctx.fillText("PRESS SPACE OR TAP TO RUN", W / 2, 82);
         } else if (s.over) {
            ctx.fillStyle = accent;
            ctx.textAlign = "center";
            ctx.fillText("G A M E   O V E R  —  PRESS SPACE OR TAP", W / 2, 78);
         }

         rafId = requestAnimationFrame(loop);
      };

      rafId = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(rafId);
   }, [active]);

   const setDucking = useCallback((down: boolean) => {
      stateRef.current.ducking = down;
      if (down && stateRef.current.dinoY > 0) {
         stateRef.current.dinoVy = Math.min(stateRef.current.dinoVy, -6);
      }
   }, []);

   return (
      <div>
         <div
            style={{
               border: "1px solid var(--border)",
               borderRadius: "var(--radius)",
               overflow: "hidden",
               background: "var(--bg)",
               cursor: "pointer",
               touchAction: "none",
            }}
            onPointerDown={(e) => {
               e.preventDefault();
               jump();
            }}>
            <canvas
               ref={canvasRef}
               width={620}
               height={170}
               style={{ width: "100%", height: "auto", display: "block" }}
            />
         </div>
         <div className="arcade-touch-bar">
            <button
               type="button"
               className="arcade-ctrl-btn"
               style={{ flex: 1 }}
               onPointerDown={(e) => {
                  e.preventDefault();
                  setDucking(true);
               }}
               onPointerUp={() => setDucking(false)}
               onPointerLeave={() => setDucking(false)}
               onPointerCancel={() => setDucking(false)}>
               ↓ Duck
            </button>
            <button
               type="button"
               className="arcade-ctrl-btn accent"
               style={{ flex: 1 }}
               onPointerDown={(e) => {
                  e.preventDefault();
                  jump();
               }}>
               {status === "over"
                  ? "↺ Restart"
                  : status === "playing"
                    ? "↑ Jump"
                    : "▶ Start Run"}
            </button>
         </div>
         <div
            style={{
               display: "flex",
               justifyContent: "space-between",
               alignItems: "center",
               marginTop: 10,
               flexWrap: "wrap",
               gap: 8,
            }}>
            <span className="micro">
               Space / ↑ Jump · ↓ Duck · HI {String(hiScore).padStart(5, "0")}
            </span>
         </div>
      </div>
   );
}

/* =========================================================================
   CLASSIC SNAKE (100% Offline, Carbon + Signal Orange)
   ========================================================================= */
function SnakeGame({ active }: { active: boolean }) {
   const GRID = 16;
   const [snake, setSnake] = useState<[number, number][]>([
      [8, 8],
      [7, 8],
      [6, 8],
   ]);
   const [food, setFood] = useState<[number, number]>([12, 8]);
   const [score, setScore] = useState(0);
   const [over, setOver] = useState(false);
   const [running, setRunning] = useState(false);
   const dirRef = useRef<[number, number]>([1, 0]);
   const touchStartRef = useRef<{ x: number; y: number } | null>(null);

   const steer = useCallback((nx: number, ny: number) => {
      const [dx, dy] = dirRef.current;
      if (nx === -dx && ny === -dy) return;
      dirRef.current = [nx, ny];
      setRunning(true);
   }, []);

   const reset = useCallback(() => {
      dirRef.current = [1, 0];
      setSnake([
         [8, 8],
         [7, 8],
         [6, 8],
      ]);
      setFood([12, 8]);
      setScore(0);
      setOver(false);
      setRunning(true);
   }, []);

   useEffect(() => {
      if (!active) return;
      const onKey = (e: KeyboardEvent) => {
         if (e.key === "ArrowUp" || e.key === "w") {
            e.preventDefault();
            steer(0, -1);
         } else if (e.key === "ArrowDown" || e.key === "s") {
            e.preventDefault();
            steer(0, 1);
         } else if (e.key === "ArrowLeft" || e.key === "a") {
            e.preventDefault();
            steer(-1, 0);
         } else if (e.key === "ArrowRight" || e.key === "d") {
            e.preventDefault();
            steer(1, 0);
         }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
   }, [active, steer]);

   useEffect(() => {
      if (!active || !running || over) return;
      const id = window.setInterval(() => {
         setSnake((prev) => {
            const [hx, hy] = prev[0];
            const [dx, dy] = dirRef.current;
            const nx = hx + dx;
            const ny = hy + dy;
            if (
               nx < 0 ||
               nx >= GRID ||
               ny < 0 ||
               ny >= GRID ||
               prev.some(([sx, sy]) => sx === nx && sy === ny)
            ) {
               playArcadeSound("gameover");
               setOver(true);
               setRunning(false);
               return prev;
            }
            const next: [number, number][] = [[nx, ny], ...prev];
            if (nx === food[0] && ny === food[1]) {
               playArcadeSound("score");
               setScore((s) => s + 10);
               setFood([
                  Math.floor(Math.random() * GRID),
                  Math.floor(Math.random() * GRID),
               ]);
            } else {
               next.pop();
            }
            return next;
         });
      }, 115);
      return () => window.clearInterval(id);
   }, [active, running, over, food]);

   return (
      <div>
         <div
            onTouchStart={(e) => {
               const t = e.touches[0];
               touchStartRef.current = { x: t.clientX, y: t.clientY };
            }}
            onTouchEnd={(e) => {
               const start = touchStartRef.current;
               if (!start) return;
               const t = e.changedTouches[0];
               const dx = t.clientX - start.x;
               const dy = t.clientY - start.y;
               touchStartRef.current = null;
               if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
               if (Math.abs(dx) > Math.abs(dy)) {
                  steer(dx > 0 ? 1 : -1, 0);
               } else {
                  steer(0, dy > 0 ? 1 : -1);
               }
            }}
            style={{
               display: "grid",
               gridTemplateColumns: `repeat(${GRID}, 1fr)`,
               gap: 2,
               maxWidth: "min(272px, 100%)",
               margin: "0 auto",
               padding: 6,
               border: "1px solid var(--border)",
               borderRadius: "var(--radius)",
               background: "var(--bg)",
               touchAction: "none",
            }}>
            {Array.from({ length: GRID * GRID }).map((_, idx) => {
               const x = idx % GRID;
               const y = Math.floor(idx / GRID);
               const isHead = snake[0][0] === x && snake[0][1] === y;
               const isBody = snake.some(([sx, sy]) => sx === x && sy === y);
               const isFood = food[0] === x && food[1] === y;
               return (
                  <div
                     key={idx}
                     style={{
                        aspectRatio: "1",
                        borderRadius: 1,
                        background: isFood
                           ? "var(--accent)"
                           : isHead
                             ? "var(--ink)"
                             : isBody
                               ? "var(--ink-2)"
                               : "var(--surface-2)",
                     }}
                  />
               );
            })}
         </div>
         <div className="arcade-dpad" aria-label="Snake controls">
            <div />
            <button
               type="button"
               className="arcade-ctrl-btn"
               aria-label="Up"
               onPointerDown={(e) => {
                  e.preventDefault();
                  steer(0, -1);
               }}>
               ↑
            </button>
            <div />
            <button
               type="button"
               className="arcade-ctrl-btn"
               aria-label="Left"
               onPointerDown={(e) => {
                  e.preventDefault();
                  steer(-1, 0);
               }}>
               ←
            </button>
            <button
               type="button"
               className="arcade-ctrl-btn"
               aria-label="Down"
               onPointerDown={(e) => {
                  e.preventDefault();
                  steer(0, 1);
               }}>
               ↓
            </button>
            <button
               type="button"
               className="arcade-ctrl-btn"
               aria-label="Right"
               onPointerDown={(e) => {
                  e.preventDefault();
                  steer(1, 0);
               }}>
               →
            </button>
         </div>
         <div
            style={{
               display: "flex",
               justifyContent: "space-between",
               alignItems: "center",
               marginTop: 12,
               flexWrap: "wrap",
               gap: 8,
            }}>
            <span className="micro">
               Swipe / Arrows · Score {score} {over ? "· Game Over" : ""}
            </span>
            <button type="button" className="btn primary" onClick={reset}>
               {over ? "Play Again" : running ? "Restart" : "Start Snake"}
            </button>
         </div>
      </div>
   );
}

/* =========================================================================
   CLASSIC 2048 (100% Offline, Warm Stone + Carbon + Signal Orange)
   ========================================================================= */
function spawnTile(board: number[]): number[] {
   const empty = board
      .map((v, i) => (v === 0 ? i : -1))
      .filter((i) => i !== -1);
   if (!empty.length) return board;
   const next = [...board];
   const pick = empty[Math.floor(Math.random() * empty.length)];
   next[pick] = Math.random() < 0.9 ? 2 : 4;
   return next;
}

function slideLine(line: number[]): { next: number[]; gained: number } {
   const nums = line.filter((n) => n !== 0);
   let gained = 0;
   for (let i = 0; i < nums.length - 1; i++) {
      if (nums[i] === nums[i + 1]) {
         nums[i] *= 2;
         gained += nums[i];
         nums.splice(i + 1, 1);
      }
   }
   while (nums.length < 4) nums.push(0);
   return { next: nums, gained };
}

function Game2048({ active }: { active: boolean }) {
   const [board, setBoard] = useState<number[]>(() =>
      spawnTile(spawnTile(Array(16).fill(0))),
   );
   const [score, setScore] = useState(0);
   const touchStartRef = useRef<{ x: number; y: number } | null>(null);

   const move = useCallback((dir: "left" | "right" | "up" | "down") => {
      setBoard((prev) => {
         const next = [...prev];
         let gained = 0;
         let changed = false;

         for (let i = 0; i < 4; i++) {
            const idxs =
               dir === "left"
                  ? [i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 3]
                  : dir === "right"
                    ? [i * 4 + 3, i * 4 + 2, i * 4 + 1, i * 4]
                    : dir === "up"
                      ? [i, i + 4, i + 8, i + 12]
                      : [i + 12, i + 8, i + 4, i];
            const line = idxs.map((idx) => prev[idx]);
            const res = slideLine(line);
            gained += res.gained;
            idxs.forEach((idx, k) => {
               if (next[idx] !== res.next[k]) changed = true;
               next[idx] = res.next[k];
            });
         }

         if (!changed) return prev;
         if (gained > 0) {
            playArcadeSound("score");
            setScore((s) => s + gained);
         } else {
            playArcadeSound("move");
         }
         return spawnTile(next);
      });
   }, []);

   useEffect(() => {
      if (!active) return;
      const onKey = (e: KeyboardEvent) => {
         if (e.key === "ArrowLeft" || e.key === "a") {
            e.preventDefault();
            move("left");
         } else if (e.key === "ArrowRight" || e.key === "d") {
            e.preventDefault();
            move("right");
         } else if (e.key === "ArrowUp" || e.key === "w") {
            e.preventDefault();
            move("up");
         } else if (e.key === "ArrowDown" || e.key === "s") {
            e.preventDefault();
            move("down");
         }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
   }, [active, move]);

   const reset = () => {
      setBoard(spawnTile(spawnTile(Array(16).fill(0))));
      setScore(0);
   };

   return (
      <div>
         <div
            onTouchStart={(e) => {
               const t = e.touches[0];
               touchStartRef.current = { x: t.clientX, y: t.clientY };
            }}
            onTouchEnd={(e) => {
               const start = touchStartRef.current;
               if (!start) return;
               const t = e.changedTouches[0];
               const dx = t.clientX - start.x;
               const dy = t.clientY - start.y;
               touchStartRef.current = null;
               if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
               if (Math.abs(dx) > Math.abs(dy)) {
                  move(dx > 0 ? "right" : "left");
               } else {
                  move(dy > 0 ? "down" : "up");
               }
            }}
            style={{
               display: "grid",
               gridTemplateColumns: "repeat(4, 1fr)",
               gap: 6,
               maxWidth: "min(272px, 100%)",
               margin: "0 auto",
               padding: 8,
               border: "1px solid var(--border)",
               borderRadius: "var(--radius)",
               background: "var(--bg)",
               touchAction: "none",
            }}>
            {board.map((val, i) => {
               const hot = val >= 64;
               const darkTile = val >= 8 && val < 64;
               return (
                  <div
                     key={i}
                     className="mono"
                     style={{
                        aspectRatio: "1",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: "var(--radius)",
                        fontSize: val >= 1024 ? 14 : 18,
                        fontWeight: 600,
                        border: "1px solid var(--border)",
                        background: hot
                           ? "var(--accent)"
                           : darkTile
                             ? "var(--ink)"
                             : val > 0
                               ? "var(--surface)"
                               : "var(--surface-2)",
                        color: hot
                           ? "var(--accent-fg)"
                           : darkTile
                             ? "var(--bg)"
                             : "var(--ink)",
                     }}>
                     {val > 0 ? val : ""}
                  </div>
               );
            })}
         </div>
         <div className="arcade-touch-bar" aria-label="2048 controls">
            <button
               type="button"
               className="arcade-ctrl-btn"
               aria-label="Move Left"
               onPointerDown={(e) => {
                  e.preventDefault();
                  move("left");
               }}>
               ←
            </button>
            <button
               type="button"
               className="arcade-ctrl-btn"
               aria-label="Move Up"
               onPointerDown={(e) => {
                  e.preventDefault();
                  move("up");
               }}>
               ↑
            </button>
            <button
               type="button"
               className="arcade-ctrl-btn"
               aria-label="Move Down"
               onPointerDown={(e) => {
                  e.preventDefault();
                  move("down");
               }}>
               ↓
            </button>
            <button
               type="button"
               className="arcade-ctrl-btn"
               aria-label="Move Right"
               onPointerDown={(e) => {
                  e.preventDefault();
                  move("right");
               }}>
               →
            </button>
         </div>
         <div
            style={{
               display: "flex",
               justifyContent: "space-between",
               alignItems: "center",
               marginTop: 12,
               flexWrap: "wrap",
               gap: 8,
            }}>
            <span className="micro">Swipe / Arrows · Score {score}</span>
            <button type="button" className="btn primary" onClick={reset}>
               New Grid
            </button>
         </div>
      </div>
   );
}

/* =========================================================================
   CLASSIC TETRIS (10x20 Grid, 7 Tetrominoes, Carbon + Signal Orange)
   ========================================================================= */
const TETROMINOES: number[][][] = [
   [[1, 1, 1, 1]], // I
   [
      [1, 1],
      [1, 1],
   ], // O
   [
      [0, 1, 0],
      [1, 1, 1],
   ], // T
   [
      [0, 1, 1],
      [1, 1, 0],
   ], // S
   [
      [1, 1, 0],
      [0, 1, 1],
   ], // Z
   [
      [1, 0, 0],
      [1, 1, 1],
   ], // J
   [
      [0, 0, 1],
      [1, 1, 1],
   ], // L
];

function rotateMatrix(m: number[][]): number[][] {
   return m[0].map((_, c) => m.map((row) => row[c]).reverse());
}

function TetrisGame({ active }: { active: boolean }) {
   const COLS = 10;
   const ROWS = 18;
   const [grid, setGrid] = useState<number[][]>(() =>
      Array.from({ length: ROWS }, () => Array(COLS).fill(0)),
   );
   const [piece, setPiece] = useState<{
      shape: number[][];
      x: number;
      y: number;
      accent: boolean;
   }>(() => ({
      shape: TETROMINOES[2],
      x: 3,
      y: 0,
      accent: true,
   }));
   const [score, setScore] = useState(0);
   const [over, setOver] = useState(false);

   const collides = useCallback(
      (b: number[][], shape: number[][], px: number, py: number) => {
         for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
               if (!shape[r][c]) continue;
               const nx = px + c;
               const ny = py + r;
               if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
               if (ny >= 0 && b[ny][nx]) return true;
            }
         }
         return false;
      },
      [],
   );

   const spawnNext = useCallback(
      (b: number[][]) => {
         const idx = Math.floor(Math.random() * TETROMINOES.length);
         const shape = TETROMINOES[idx];
         const x = Math.floor((COLS - shape[0].length) / 2);
         if (collides(b, shape, x, 0)) {
            playArcadeSound("gameover");
            setOver(true);
            return;
         }
         setPiece({ shape, x, y: 0, accent: idx === 0 || idx === 2 });
      },
      [collides],
   );

   const lockAndAdvance = useCallback(
      (curGrid: number[][], curPiece: typeof piece) => {
         const nextGrid = curGrid.map((row) => [...row]);
         curPiece.shape.forEach((row, r) => {
            row.forEach((v, c) => {
               if (v && curPiece.y + r >= 0 && curPiece.y + r < ROWS) {
                  nextGrid[curPiece.y + r][curPiece.x + c] = curPiece.accent
                     ? 2
                     : 1;
               }
            });
         });

         let cleared = 0;
         const filtered = nextGrid.filter((row) => {
            const full = row.every((cell) => cell !== 0);
            if (full) cleared += 1;
            return !full;
         });
         while (filtered.length < ROWS) {
            filtered.unshift(Array(COLS).fill(0));
         }
         if (cleared > 0) {
            playArcadeSound("score");
            setScore((s) => s + cleared * 100);
         } else {
            playArcadeSound("drop");
         }
         setGrid(filtered);
         spawnNext(filtered);
      },
      [spawnNext],
   );

   const stepDown = useCallback(() => {
      if (over) return;
      if (!collides(grid, piece.shape, piece.x, piece.y + 1)) {
         setPiece((p) => ({ ...p, y: p.y + 1 }));
      } else {
         lockAndAdvance(grid, piece);
      }
   }, [over, collides, grid, piece, lockAndAdvance]);

   useEffect(() => {
      if (!active || over) return;
      const id = window.setInterval(stepDown, 440);
      return () => window.clearInterval(id);
   }, [active, over, stepDown]);

   const moveLeft = useCallback(() => {
      if (over) return;
      if (!collides(grid, piece.shape, piece.x - 1, piece.y)) {
         setPiece((p) => ({ ...p, x: p.x - 1 }));
      }
   }, [over, collides, grid, piece]);

   const moveRight = useCallback(() => {
      if (over) return;
      if (!collides(grid, piece.shape, piece.x + 1, piece.y)) {
         setPiece((p) => ({ ...p, x: p.x + 1 }));
      }
   }, [over, collides, grid, piece]);

   const rotatePiece = useCallback(() => {
      if (over) return;
      const rot = rotateMatrix(piece.shape);
      if (!collides(grid, rot, piece.x, piece.y)) {
         playArcadeSound("move");
         setPiece((p) => ({ ...p, shape: rot }));
      }
   }, [over, collides, grid, piece]);

   const hardDrop = useCallback(() => {
      if (over) return;
      let dropY = piece.y;
      while (!collides(grid, piece.shape, piece.x, dropY + 1)) {
         dropY += 1;
      }
      lockAndAdvance(grid, { ...piece, y: dropY });
   }, [over, collides, grid, piece, lockAndAdvance]);

   useEffect(() => {
      if (!active || over) return;
      const onKey = (e: KeyboardEvent) => {
         if (e.key === "ArrowLeft" || e.key === "a") {
            e.preventDefault();
            moveLeft();
         } else if (e.key === "ArrowRight" || e.key === "d") {
            e.preventDefault();
            moveRight();
         } else if (e.key === "ArrowDown" || e.key === "s") {
            e.preventDefault();
            stepDown();
         } else if (e.key === "ArrowUp" || e.key === "w") {
            e.preventDefault();
            rotatePiece();
         } else if (e.code === "Space") {
            e.preventDefault();
            hardDrop();
         }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
   }, [active, over, moveLeft, moveRight, stepDown, rotatePiece, hardDrop]);

   const reset = () => {
      const fresh = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
      setGrid(fresh);
      setScore(0);
      setOver(false);
      spawnNext(fresh);
   };

   // Compose display grid
   const display = grid.map((row) => [...row]);
   if (!over) {
      piece.shape.forEach((row, r) => {
         row.forEach((v, c) => {
            if (
               v &&
               piece.y + r >= 0 &&
               piece.y + r < ROWS &&
               piece.x + c >= 0 &&
               piece.x + c < COLS
            ) {
               display[piece.y + r][piece.x + c] = piece.accent ? 2 : 1;
            }
         });
      });
   }

   return (
      <div>
         <div
            style={{
               display: "grid",
               gridTemplateColumns: `repeat(${COLS}, 1fr)`,
               gap: 2,
               width: "min(200px, 52vw, calc(46dvh * 10 / 18))",
               margin: "0 auto",
               padding: 6,
               border: "1px solid var(--border)",
               borderRadius: "var(--radius)",
               background: "var(--bg)",
               touchAction: "none",
            }}>
            {display.flat().map((cell, idx) => (
               <div
                  key={idx}
                  style={{
                     aspectRatio: "1",
                     borderRadius: 1,
                     background:
                        cell === 2
                           ? "var(--accent)"
                           : cell === 1
                             ? "var(--ink)"
                             : "var(--surface-2)",
                  }}
               />
            ))}
         </div>
         <div className="arcade-touch-bar" aria-label="Tetris controls">
            <button
               type="button"
               className="arcade-ctrl-btn"
               aria-label="Move Left"
               onPointerDown={(e) => {
                  e.preventDefault();
                  moveLeft();
               }}>
               ←
            </button>
            <button
               type="button"
               className="arcade-ctrl-btn"
               aria-label="Move Right"
               onPointerDown={(e) => {
                  e.preventDefault();
                  moveRight();
               }}>
               →
            </button>
            <button
               type="button"
               className="arcade-ctrl-btn"
               aria-label="Rotate"
               onPointerDown={(e) => {
                  e.preventDefault();
                  rotatePiece();
               }}>
               ↻
            </button>
            <button
               type="button"
               className="arcade-ctrl-btn"
               aria-label="Soft Drop"
               onPointerDown={(e) => {
                  e.preventDefault();
                  stepDown();
               }}>
               ↓
            </button>
            <button
               type="button"
               className="arcade-ctrl-btn accent"
               aria-label="Hard Drop"
               onPointerDown={(e) => {
                  e.preventDefault();
                  hardDrop();
               }}>
               ⤓
            </button>
         </div>
         <div
            style={{
               display: "flex",
               justifyContent: "space-between",
               alignItems: "center",
               marginTop: 12,
               flexWrap: "wrap",
               gap: 8,
            }}>
            <span className="micro">
               Arrows / Space Drop · Score {score} {over ? "· Game Over" : ""}
            </span>
            <button type="button" className="btn primary" onClick={reset}>
               {over ? "Play Again" : "Restart"}
            </button>
         </div>
      </div>
   );
}

/* =========================================================================
   MECHANICAL TYPING SPEED TEST (Offline, Real PBT Thock SFX)
   ========================================================================= */
const TYPING_PROMPTS = [
   "yes i vibecode and yes it actually ships to production with clean typography and zero layout shift",
   "good software feels fast before it looks clever every pixel and every millisecond counts on real devices",
   "design systems are not about adding more components they are about removing every unnecessary decision",
   "ship small test early keep the bundle lean and never make the user wait for a spinner when static works",
];

function TypingGame({ active }: { active: boolean }) {
   const [promptIdx, setPromptIdx] = useState(0);
   const [typed, setTyped] = useState("");
   const [startedAt, setStartedAt] = useState<number | null>(null);
   const [lastKeyAt, setLastKeyAt] = useState<number | null>(null);
   const [finishedAt, setFinishedAt] = useState<number | null>(null);
   const inputRef = useRef<HTMLInputElement | null>(null);

   const target = TYPING_PROMPTS[promptIdx];

   useEffect(() => {
      if (active) {
         const t = window.setTimeout(() => inputRef.current?.focus(), 40);
         return () => window.clearTimeout(t);
      }
      return undefined;
   }, [active, promptIdx]);

   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (finishedAt) return;
      const val = e.target.value;
      if (val.length > target.length) return;

      const now = Date.now();
      if (!startedAt && val.length > 0) {
         setStartedAt(now);
      }
      setLastKeyAt(now);

      const lastIdx = val.length - 1;
      if (val.length > typed.length && lastIdx >= 0) {
         const ch = val[lastIdx];
         const isError = ch !== target[lastIdx];
         playKeyClick(isError ? "error" : ch === " " ? "space" : "key");
      } else {
         playKeyClick("key");
      }

      setTyped(val);
      if (val.length === target.length) {
         setFinishedAt(Date.now());
         playArcadeSound("score");
      }
   };

   const reset = (nextPrompt = false) => {
      if (nextPrompt) {
         setPromptIdx((i) => (i + 1) % TYPING_PROMPTS.length);
      }
      setTyped("");
      setStartedAt(null);
      setLastKeyAt(null);
      setFinishedAt(null);
      window.setTimeout(() => inputRef.current?.focus(), 20);
   };

   let correct = 0;
   for (let i = 0; i < typed.length; i++) {
      if (typed[i] === target[i]) correct += 1;
   }
   const accuracy =
      typed.length > 0 ? Math.round((correct / typed.length) * 100) : 100;
   const elapsedMin =
      startedAt && (finishedAt ?? lastKeyAt)
         ? Math.max(((finishedAt ?? lastKeyAt ?? startedAt) - startedAt) / 60000, 1 / 60)
         : 0;
   const wpm =
      startedAt && typed.length > 0 ? Math.round(correct / 5 / elapsedMin) : 0;

   return (
      <div>
         <div
            style={{
               display: "flex",
               justifyContent: "space-between",
               alignItems: "center",
               padding: "10px 14px",
               border: "1px solid var(--border)",
               borderRadius: "var(--radius)",
               background: "var(--bg)",
               marginBottom: 12,
               minHeight: 40,
            }}>
            <span className="mono" style={{ fontSize: 12 }}>
               WPM <strong>{String(wpm).padStart(3, "0")}</strong>
            </span>
            <span className="mono" style={{ fontSize: 12 }}>
               ACC <strong>{accuracy}%</strong>
            </span>
            <span className="micro">
               {finishedAt ? "DONE" : startedAt ? "TYPING" : "READY"}
            </span>
         </div>

         <div
            onClick={() => inputRef.current?.focus()}
            style={{
               padding: "14px 14px",
               border: "1px solid var(--border)",
               borderRadius: "var(--radius)",
               background: "var(--bg)",
               fontFamily: "var(--mono)",
               fontSize: 14,
               lineHeight: 1.65,
               minHeight: 88,
               cursor: "text",
               userSelect: "none",
            }}>
            {target.split("").map((ch, idx) => {
               const isTyped = idx < typed.length;
               const isRight = isTyped && typed[idx] === ch;
               const isCur = idx === typed.length && !finishedAt;
               return (
                  <span
                     key={idx}
                     style={{
                        color: !isTyped
                           ? "var(--ink-3)"
                           : isRight
                             ? "var(--ink)"
                             : "var(--accent)",
                        textDecoration:
                           isTyped && !isRight ? "underline" : "none",
                        borderLeft: isCur
                           ? "2px solid var(--accent)"
                           : "none",
                     }}>
                     {ch}
                  </span>
               );
            })}
         </div>

         <input
            ref={inputRef}
            type="text"
            className="ask-input"
            value={typed}
            onChange={handleChange}
            onKeyDown={(e) => {
               if (e.key !== "Escape") e.stopPropagation();
               if (e.key === "Tab") {
                  e.preventDefault();
                  reset(false);
               }
            }}
            placeholder="Start typing here... (Tab to restart)"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            style={{ width: "100%", marginTop: 12 }}
         />

         <div
            style={{
               display: "flex",
               justifyContent: "space-between",
               alignItems: "center",
               marginTop: 12,
               minHeight: 36,
               flexWrap: "wrap",
               gap: 8,
            }}>
            <span className="micro">Mechanical PBT SFX · 100% Offline</span>
            <div style={{ display: "flex", gap: 8 }}>
               <button
                  type="button"
                  className="btn"
                  onClick={() => reset(false)}>
                  Retry
               </button>
               <button
                  type="button"
                  className="btn primary"
                  onClick={() => reset(true)}>
                  Next Prompt →
               </button>
            </div>
         </div>
      </div>
   );
}

/* =========================================================================
   DEDICATED SINGLE-GAME MODAL SHELL (Wide, Zero Layout Shift)
   ========================================================================= */
const GAME_TITLES: Record<ArcadeGameId, string> = {
   dino: "Dino Run · Offline 1:1",
   snake: "Snake · Offline",
   "2048": "2048 · Offline",
   tetris: "Tetris · Offline",
   typing: "Type Test · Mechanical SFX",
};

export function ArcadeModal({ game, onClose }: ArcadeModalProps) {
   const open = game !== null;

   return (
      <div
         className={`modal-backdrop${open ? " open" : ""}`}
         role="dialog"
         aria-modal="true"
         aria-label={game ? GAME_TITLES[game] : "Offline Game"}
         aria-hidden={!open}
         onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
         }}>
         <div className="modal-box" style={{ maxWidth: 640 }}>
            <div className="modal-head">
               <span>{game ? GAME_TITLES[game] : ""}</span>
               <button
                  type="button"
                  className="btn ghost"
                  style={{ height: 26, padding: "0 8px" }}
                  onClick={onClose}>
                  Esc
               </button>
            </div>
            <div className="modal-body" style={{ minHeight: 280 }}>
               {game === "dino" && <DinoGame active={open} />}
               {game === "snake" && <SnakeGame active={open} />}
               {game === "2048" && <Game2048 active={open} />}
               {game === "tetris" && <TetrisGame active={open} />}
               {game === "typing" && <TypingGame active={open} />}
            </div>
         </div>
      </div>
   );
}
