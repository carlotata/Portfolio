"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { projects } from "@/constants/project";
import { ProjectModal } from "./modalproject";

type Project = (typeof projects)[number];

const EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];
const CURATED_PROJECTS = projects.slice(-6).reverse();

export function ProjectShowcase() {
   const router = useRouter();
   const prefersReducedMotion = useReducedMotion();
   const [selectedProject, setSelectedProject] = useState<Project | null>(null);
   const [activeIndex, setActiveIndex] = useState(0);
   const [parallax, setParallax] = useState({ x: 0, y: 0, rotY: 0 });

   const dragStartXRef = useRef<number | null>(null);
   const dragTriggeredRef = useRef(false);
   const wheelLockRef = useRef(0);

   const portalIndex = CURATED_PROJECTS.length;
   const total = CURATED_PROJECTS.length + 1;
   const isPortalActive = activeIndex === portalIndex;
   const activeProject = isPortalActive ? null : CURATED_PROJECTS[activeIndex];

   const goPrev = useCallback(() => {
      setActiveIndex((prev) => Math.max(0, prev - 1));
   }, []);

   const goNext = useCallback(() => {
      setActiveIndex((prev) => Math.min(total - 1, prev + 1));
   }, [total]);

   const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowLeft") {
         e.preventDefault();
         goPrev();
      } else if (e.key === "ArrowRight") {
         e.preventDefault();
         goNext();
      }
   };

   const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      if (absX < 12 || absX <= absY) return;

      const now = Date.now();
      if (now - wheelLockRef.current < 280) return;
      wheelLockRef.current = now;

      if (e.deltaX > 0) {
         goNext();
      } else {
         goPrev();
      }
   };

   const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      dragStartXRef.current = e.clientX;
      dragTriggeredRef.current = false;
   };

   const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (dragStartXRef.current !== null && !dragTriggeredRef.current) {
         const delta = e.clientX - dragStartXRef.current;
         if (Math.abs(delta) > 48) {
            dragTriggeredRef.current = true;
            if (delta < 0) {
               goNext();
            } else {
               goPrev();
            }
         }
      }

      if (prefersReducedMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      setParallax({
         x: nx * -14,
         y: ny * -8,
         rotY: nx * 3.5,
      });
   };

   const handlePointerUp = () => {
      dragStartXRef.current = null;
   };

   const handlePointerLeave = () => {
      dragStartXRef.current = null;
      if (!prefersReducedMotion) {
         setParallax({ x: 0, y: 0, rotY: 0 });
      }
   };

   const handleFrameClick = (index: number, project: Project) => {
      if (dragTriggeredRef.current) {
         dragTriggeredRef.current = false;
         return;
      }
      if (index === activeIndex) {
         setSelectedProject(project);
      } else {
         setActiveIndex(index);
      }
   };

   const handlePortalClick = () => {
      if (dragTriggeredRef.current) {
         dragTriggeredRef.current = false;
         return;
      }
      if (isPortalActive) {
         router.push("/projects");
      } else {
         setActiveIndex(portalIndex);
      }
   };

   return (
      <>
         <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
         />

         <section className="border-b border-border bg-background text-foreground">
            <div className="max-w-5xl mx-auto px-6 md:px-10 py-16 md:py-24">
               <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div>
                     <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground mb-2">
                        01 / Selected Work
                     </p>
                     <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                        Project Showcase
                     </h2>
                     <p className="text-sm text-muted-foreground mt-1.5">
                        Walk the curated gallery of recent builds — click any
                        centered frame to inspect.
                     </p>
                  </div>

                  <Link
                     href="/projects"
                     className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors duration-200">
                     <span>All Projects</span>
                     <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
               </motion.div>

               {/* Desktop (md+): Curved Editorial Hallway Gallery */}
               <div className="hidden md:block">
                  <div
                     role="region"
                     aria-label="Curved Editorial Hallway Gallery"
                     tabIndex={0}
                     onKeyDown={handleKeyDown}
                     onWheel={handleWheel}
                     onPointerDown={handlePointerDown}
                     onPointerMove={handlePointerMove}
                     onPointerUp={handlePointerUp}
                     onPointerLeave={handlePointerLeave}
                     className="relative overflow-hidden rounded-2xl border border-border bg-secondary/40 select-none outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
                     style={{ perspective: "1100px" }}>
                     {/* Overhead warm gallery wall-wash spotlights */}
                     <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-56"
                        style={{
                           background:
                              "radial-gradient(42% 85% at 50% 0%, hsl(var(--foreground) / 0.08) 0%, transparent 72%), radial-gradient(28% 70% at 18% 0%, hsl(var(--foreground) / 0.05) 0%, transparent 70%), radial-gradient(28% 70% at 82% 0%, hsl(var(--foreground) / 0.05) 0%, transparent 70%)",
                        }}
                     />

                     {/* Subtle gallery floor-wall horizon line & floor wash */}
                     <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 border-t border-border/70 bg-gradient-to-b from-background/55 to-secondary/70"
                     />

                     {/* 3D Curved Hallway Stage */}
                     <div
                        className="relative h-[440px] w-full flex items-center justify-center"
                        style={{
                           transformStyle: "preserve-3d",
                           transform: prefersReducedMotion
                              ? undefined
                              : `translate3d(${parallax.x}px, ${parallax.y}px, 0) rotateY(${parallax.rotY}deg)`,
                           transition: prefersReducedMotion
                              ? undefined
                              : "transform 420ms cubic-bezier(0.23, 1, 0.32, 1)",
                        }}>
                        {CURATED_PROJECTS.map((project, index) => {
                           const offset = index - activeIndex;
                           const absOffset = Math.abs(offset);
                           const isActive = offset === 0;
                           const isVisible = absOffset <= 2;

                           // Left-curving 3D corridor arc
                           const tx = offset * 335 - Math.pow(offset, 2) * 18;
                           const ty = absOffset * 10;
                           const tz = -absOffset * 175 - Math.pow(offset, 2) * 28;
                           const ry = Math.max(
                              -46,
                              Math.min(46, -offset * 24 - absOffset * 2.5)
                           );
                           const scale = Math.max(0.7, 1 - absOffset * 0.11);
                           const opacity = isVisible
                              ? Math.max(0.4, 1 - absOffset * 0.28)
                              : 0;

                           const frameNumber = String(index + 1).padStart(
                              2,
                              "0"
                           );

                           return (
                              <button
                                 key={project.id}
                                 type="button"
                                 aria-label={
                                    isActive
                                       ? `Inspect ${project.title}`
                                       : `Walk to ${project.title}`
                                 }
                                 aria-current={isActive ? "true" : undefined}
                                 tabIndex={isVisible ? 0 : -1}
                                 onClick={() => handleFrameClick(index, project)}
                                 style={{
                                    transform: `translate3d(${tx}px, ${ty}px, ${tz}px) rotateY(${ry}deg) scale(${scale})`,
                                    opacity,
                                    zIndex: 30 - absOffset * 5,
                                    pointerEvents: isVisible ? "auto" : "none",
                                    transition: prefersReducedMotion
                                       ? "opacity 150ms linear"
                                       : "transform 520ms cubic-bezier(0.23, 1, 0.32, 1), opacity 380ms cubic-bezier(0.23, 1, 0.32, 1), border-color 200ms cubic-bezier(0.23, 1, 0.32, 1)",
                                 }}
                                 className={`group absolute w-[410px] text-left cursor-pointer focus-visible:outline-none ${
                                    isActive ? "active:scale-[0.97]" : ""
                                 }`}>
                                 {/* Museum-grade mat frame */}
                                 <div
                                    className={`rounded-lg border bg-card p-2.5 shadow-sm transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                                       isActive
                                          ? "border-foreground/30 shadow-md group-hover:border-foreground/50"
                                          : "border-foreground/20 group-hover:border-foreground/35"
                                    }`}>
                                    <div className="relative aspect-video w-full overflow-hidden rounded-[4px] border border-border bg-secondary">
                                       <img
                                          src={project.image}
                                          alt={project.title}
                                          draggable={false}
                                          className="h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03]"
                                       />
                                    </div>
                                 </div>

                                 {/* Low-contrast gallery wall placard */}
                                 <div className="mt-3.5 px-1 flex items-baseline justify-between gap-3">
                                    <div className="min-w-0">
                                       <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                          {frameNumber} / {project.category}
                                       </p>
                                       <h3 className="text-sm font-semibold tracking-tight text-foreground truncate mt-0.5">
                                          {project.title}
                                       </h3>
                                    </div>
                                    {isActive && (
                                       <span className="shrink-0 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground group-hover:text-foreground transition-colors duration-200">
                                          Inspect
                                          <ArrowUpRight className="h-3 w-3" />
                                       </span>
                                    )}
                                 </div>
                              </button>
                           );
                        })}

                        {/* Architectural Doorway / Portal Frame at the end of the hallway */}
                        {(() => {
                           const offset = portalIndex - activeIndex;
                           const absOffset = Math.abs(offset);
                           const isActive = offset === 0;
                           const isVisible = absOffset <= 2;

                           const tx = offset * 335 - Math.pow(offset, 2) * 18;
                           const ty = absOffset * 10;
                           const tz = -absOffset * 175 - Math.pow(offset, 2) * 28;
                           const ry = Math.max(
                              -46,
                              Math.min(46, -offset * 24 - absOffset * 2.5)
                           );
                           const scale = Math.max(0.7, 1 - absOffset * 0.11);
                           const opacity = isVisible
                              ? Math.max(0.4, 1 - absOffset * 0.28)
                              : 0;
                           const portalNumber = String(portalIndex + 1).padStart(
                              2,
                              "0"
                           );

                           return (
                              <button
                                 key="hallway-portal"
                                 type="button"
                                 aria-label={
                                    isActive
                                       ? "Enter Full Gallery"
                                       : "Walk to Full Gallery Doorway"
                                 }
                                 aria-current={isActive ? "true" : undefined}
                                 tabIndex={isVisible ? 0 : -1}
                                 onClick={handlePortalClick}
                                 style={{
                                    transform: `translate3d(${tx}px, ${ty}px, ${tz}px) rotateY(${ry}deg) scale(${scale})`,
                                    opacity,
                                    zIndex: 30 - absOffset * 5,
                                    pointerEvents: isVisible ? "auto" : "none",
                                    transition: prefersReducedMotion
                                       ? "opacity 150ms linear"
                                       : "transform 520ms cubic-bezier(0.23, 1, 0.32, 1), opacity 380ms cubic-bezier(0.23, 1, 0.32, 1), border-color 200ms cubic-bezier(0.23, 1, 0.32, 1)",
                                 }}
                                 className={`group absolute w-[410px] text-left cursor-pointer focus-visible:outline-none ${
                                    isActive ? "active:scale-[0.97]" : ""
                                 }`}>
                                 {/* Lit Gallery Archway Frame */}
                                 <div
                                    className={`rounded-t-[196px] rounded-b-lg border bg-card p-3 pb-2.5 shadow-sm transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                                       isActive
                                          ? "border-foreground/35 shadow-md group-hover:border-foreground/55"
                                          : "border-foreground/20 group-hover:border-foreground/35"
                                    }`}>
                                    <div className="relative aspect-video w-full overflow-hidden rounded-t-[180px] rounded-b-[4px] border border-border bg-background flex flex-col items-center justify-center px-8 text-center">
                                       {/* Overhead archway light wash */}
                                       <div
                                          aria-hidden="true"
                                          className="pointer-events-none absolute inset-0"
                                          style={{
                                             background:
                                                "radial-gradient(65% 75% at 50% 0%, hsl(var(--foreground) / 0.11) 0%, transparent 72%)",
                                          }}
                                       />
                                       {/* Recessed inner jamb moulding */}
                                       <div
                                          aria-hidden="true"
                                          className="pointer-events-none absolute inset-2.5 rounded-t-[168px] rounded-b-[2px] border border-border/80"
                                       />
                                       {/* Architectural threshold line */}
                                       <div
                                          aria-hidden="true"
                                          className="pointer-events-none absolute inset-x-0 bottom-0 h-6 border-t border-border/70 bg-secondary/60"
                                       />

                                       <div className="relative z-10 flex flex-col items-center">
                                          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                                             Main Hallway
                                          </span>
                                          <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-foreground">
                                             Enter Full Gallery
                                          </h3>
                                          <p className="mt-1 text-xs text-muted-foreground max-w-[240px] leading-relaxed">
                                             Explore all {projects.length} works
                                             in the main hallway
                                          </p>
                                          <span className="mt-3.5 inline-flex items-center gap-1.5 rounded-md border border-foreground/25 bg-card px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-foreground transition-[border-color,background-color] duration-200 group-hover:border-foreground/50 group-hover:bg-secondary">
                                             <span>Enter Full Gallery</span>
                                             <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                                          </span>
                                       </div>
                                    </div>
                                 </div>

                                 {/* Low-contrast wall placard */}
                                 <div className="mt-3.5 px-1 flex items-baseline justify-between gap-3">
                                    <div className="min-w-0">
                                       <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                          {portalNumber} / Archive
                                       </p>
                                       <h3 className="text-sm font-semibold tracking-tight text-foreground truncate mt-0.5">
                                          Full Collection ({projects.length})
                                       </h3>
                                    </div>
                                    {isActive && (
                                       <span className="shrink-0 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground group-hover:text-foreground transition-colors duration-200">
                                          Enter
                                          <ArrowRight className="h-3 w-3" />
                                       </span>
                                    )}
                                 </div>
                              </button>
                           );
                        })()}
                     </div>

                     {/* Gallery Navigation Bar */}
                     <div className="relative z-40 flex items-center justify-between gap-4 border-t border-border/80 bg-background/80 backdrop-blur-sm px-5 py-3.5">
                        <div className="flex items-center gap-2">
                           <button
                              type="button"
                              onClick={goPrev}
                              disabled={activeIndex === 0}
                              aria-label="Previous project"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-foreground transition-[color,background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-foreground/40 active:scale-[0.97] disabled:opacity-35 disabled:pointer-events-none cursor-pointer">
                              <ChevronLeft className="h-4 w-4" />
                           </button>
                           <button
                              type="button"
                              onClick={goNext}
                              disabled={activeIndex === total - 1}
                              aria-label="Next project"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-foreground transition-[color,background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-foreground/40 active:scale-[0.97] disabled:opacity-35 disabled:pointer-events-none cursor-pointer">
                              <ChevronRight className="h-4 w-4" />
                           </button>

                           <span className="ml-2 font-mono text-xs text-muted-foreground tabular-nums">
                              {String(activeIndex + 1).padStart(2, "0")} /{" "}
                              {String(total).padStart(2, "0")}
                           </span>
                        </div>

                        {/* Gallery index ticks */}
                        <div className="flex items-center gap-1.5">
                           {CURATED_PROJECTS.map((project, index) => (
                              <button
                                 key={project.id}
                                 type="button"
                                 onClick={() => setActiveIndex(index)}
                                 aria-label={`Jump to ${project.title}`}
                                 className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer ${
                                    index === activeIndex
                                       ? "w-6 bg-foreground"
                                       : "w-1.5 bg-foreground/25 hover:bg-foreground/45"
                                 }`}
                              />
                           ))}
                           <button
                              type="button"
                              onClick={() => setActiveIndex(portalIndex)}
                              aria-label="Jump to Full Gallery Doorway"
                              className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer ${
                                 isPortalActive
                                    ? "w-6 bg-foreground"
                                    : "w-2.5 bg-foreground/30 hover:bg-foreground/50"
                              }`}
                           />
                        </div>

                        <div className="flex items-center gap-2">
                           {activeProject ? (
                              <>
                                 <div className="hidden lg:flex items-center gap-1.5">
                                    {activeProject.tech.slice(0, 3).map((tag) => (
                                       <span
                                          key={tag}
                                          className="rounded border border-border bg-secondary px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                                          {tag}
                                       </span>
                                    ))}
                                 </div>
                                 <button
                                    type="button"
                                    onClick={() =>
                                       setSelectedProject(activeProject)
                                    }
                                    className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-foreground transition-[border-color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-foreground/40 active:scale-[0.97] cursor-pointer">
                                    Details
                                    <ArrowUpRight className="h-3 w-3" />
                                 </button>
                              </>
                           ) : (
                              <Link
                                 href="/projects"
                                 className="inline-flex items-center gap-1.5 rounded-md border border-foreground/30 bg-foreground text-background px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:opacity-90 active:scale-[0.97]">
                                 Enter Full Gallery
                                 <ArrowRight className="h-3 w-3" />
                              </Link>
                           )}
                        </div>
                     </div>
                  </div>
               </div>

               {/* Mobile (<md): Horizontal snap-scroll gallery cards */}
               <div className="flex md:hidden gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-6 px-6">
                  {CURATED_PROJECTS.map((project, index) => {
                     const frameNumber = String(index + 1).padStart(2, "0");
                     return (
                        <button
                           key={project.id}
                           type="button"
                           onClick={() => setSelectedProject(project)}
                           className="group snap-center shrink-0 w-[82vw] max-w-[320px] text-left cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]">
                           <div className="rounded-lg border border-foreground/20 bg-card p-2.5 shadow-sm">
                              <div className="relative aspect-video w-full overflow-hidden rounded-[4px] border border-border bg-secondary">
                                 <img
                                    src={project.image}
                                    alt={project.title}
                                    className="h-full w-full object-cover"
                                 />
                              </div>
                           </div>

                           <div className="mt-3 px-1">
                              <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                 {frameNumber} / {project.category}
                              </p>
                              <h3 className="text-sm font-semibold tracking-tight text-foreground mt-0.5">
                                 {project.title}
                              </h3>
                              <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                                 {project.description}
                              </p>
                           </div>
                        </button>
                     );
                  })}

                  {/* Mobile Architectural Doorway / Portal */}
                  <Link
                     href="/projects"
                     className="group snap-center shrink-0 w-[82vw] max-w-[320px] text-left transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]">
                     <div className="rounded-t-[140px] rounded-b-lg border border-foreground/25 bg-card p-2.5 shadow-sm">
                        <div className="relative aspect-video w-full overflow-hidden rounded-t-[130px] rounded-b-[4px] border border-border bg-background flex flex-col items-center justify-center px-5 text-center">
                           <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0"
                              style={{
                                 background:
                                    "radial-gradient(65% 75% at 50% 0%, hsl(var(--foreground) / 0.1) 0%, transparent 72%)",
                              }}
                           />
                           <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-2 rounded-t-[120px] rounded-b-[2px] border border-border/80"
                           />
                           <span className="relative z-10 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                              Main Hallway
                           </span>
                           <span className="relative z-10 mt-1 text-base font-semibold tracking-tight text-foreground">
                              Enter Full Gallery
                           </span>
                           <span className="relative z-10 mt-2 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-foreground">
                              <span>{projects.length} Works</span>
                              <ArrowRight className="h-3 w-3" />
                           </span>
                        </div>
                     </div>

                     <div className="mt-3 px-1">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                           {String(portalIndex + 1).padStart(2, "0")} / Archive
                        </p>
                        <h3 className="text-sm font-semibold tracking-tight text-foreground mt-0.5">
                           Full Collection
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                           Explore all {projects.length} works in the main
                           hallway.
                        </p>
                     </div>
                  </Link>
               </div>
            </div>
         </section>
      </>
   );
}
