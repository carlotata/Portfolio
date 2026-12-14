"use client";

import { useState, useMemo, useCallback, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import {
   Filter,
   X,
   Tag,
   ChevronDown,
   Search,
   ChevronLeft,
   ChevronRight,
   ArrowUpRight,
   GalleryHorizontalEnd,
   LayoutGrid,
} from "lucide-react";
import { projects } from "@/constants/project";
import { ProjectCard } from "./projectcard";
import { ProjectModal } from "@/components/common/modalproject";

import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuLabel,
   DropdownMenuSeparator,
   DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
   Pagination,
   PaginationContent,
   PaginationItem,
   PaginationLink,
   PaginationNext,
   PaginationPrevious,
} from "@/components/ui/pagination";

type Project = (typeof projects)[number];

const getPageNums = (current: number, total: number): (number | string)[] => {
   if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
   const left = current - 1;
   const right = current + 1;
   const result: (number | string)[] = [];
   for (let i = 1; i <= total; i++) {
      if (i === 1 || i === total || (i >= left && i <= right)) {
         result.push(i);
      } else if (result[result.length - 1] !== "...") {
         result.push("...");
      }
   }
   return result;
};

export function ProjectLayout() {
   const prefersReducedMotion = useReducedMotion();
   const [viewMode, setViewMode] = useState<"hallway" | "grid">("hallway");
   const [searchQuery, setSearchQuery] = useState("");
   const [selectedCategory, setSelectedCategory] = useState("All");
   const [currentPage, setCurrentPage] = useState(1);
   const [activeIndex, setActiveIndex] = useState(0);
   const [parallax, setParallax] = useState({ x: 0, y: 0, rotY: 0 });
   const [selectedProject, setSelectedProject] = useState<Project | null>(null);

   const dragStartXRef = useRef<number | null>(null);
   const dragTriggeredRef = useRef(false);
   const wheelLockRef = useRef(0);

   const itemsPerPage = 8;

   const categories = useMemo(() => {
      const allCategories = projects.map((p) => p.category);
      return Array.from(new Set(allCategories));
   }, []);

   const resetFilters = () => {
      setSearchQuery("");
      setSelectedCategory("All");
      setCurrentPage(1);
      setActiveIndex(0);
   };

   const filteredProjects = useMemo(() => {
      const searchLower = searchQuery.toLowerCase();
      return projects.filter((project) => {
         const matchesCategory =
            selectedCategory === "All" || project.category === selectedCategory;

         const matchesSearch =
            project.title.toLowerCase().includes(searchLower) ||
            project.tech.some((t) => t.toLowerCase().includes(searchLower)) ||
            project.description.toLowerCase().includes(searchLower);

         return matchesCategory && matchesSearch;
      });
   }, [searchQuery, selectedCategory]);

   const handleSearchChange = (value: string) => {
      setSearchQuery(value);
      setCurrentPage(1);
      setActiveIndex(0);
   };

   const handleCategoryChange = (category: string) => {
      setSelectedCategory(category);
      setCurrentPage(1);
      setActiveIndex(0);
   };

   const safeActiveIndex = Math.min(
      activeIndex,
      Math.max(0, filteredProjects.length - 1),
   );
   const activeHallwayProject = filteredProjects[safeActiveIndex] ?? null;

   const goPrev = useCallback(() => {
      setActiveIndex((prev) => Math.max(0, prev - 1));
   }, []);

   const goNext = useCallback(() => {
      setActiveIndex((prev) =>
         Math.min(Math.max(0, filteredProjects.length - 1), prev + 1),
      );
   }, [filteredProjects.length]);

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
      if (index === safeActiveIndex) {
         setSelectedProject(project);
      } else {
         setActiveIndex(index);
      }
   };

   const paginatedProjects = useMemo(() => {
      const start = (currentPage - 1) * itemsPerPage;
      return filteredProjects.slice(start, start + itemsPerPage);
   }, [filteredProjects, currentPage]);

   const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);

   return (
      <>
         <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
         />

         <section className="py-16 md:py-24 max-w-5xl mx-auto px-6 md:px-10 w-full">
            <div className="flex flex-col gap-3 mb-12 border-b border-border pb-8">
               <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                     Archive
                  </span>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                     {filteredProjects.length}{" "}
                     {filteredProjects.length === 1 ? "project" : "projects"}
                  </span>
               </div>
               <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
                  My Collection
               </h1>
               <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
                  Projects made throughout the years.
               </p>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 mb-10">
               <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <DropdownMenu>
                     <DropdownMenuTrigger asChild>
                        <Button
                           variant="outline"
                           className="h-10 px-4 rounded-lg border border-border bg-card text-foreground hover:bg-secondary transition-colors duration-200 active:scale-[0.97] flex items-center gap-2 cursor-pointer">
                           <Filter size={15} className="text-muted-foreground" />
                           <span className="text-sm font-medium capitalize">
                              {selectedCategory === "All"
                                 ? "Filter"
                                 : selectedCategory}
                           </span>
                           <ChevronDown
                              size={14}
                              className="text-muted-foreground"
                           />
                        </Button>
                     </DropdownMenuTrigger>

                     <DropdownMenuContent
                        align="start"
                        className="w-56 rounded-lg border border-border bg-card p-1.5">
                        <DropdownMenuLabel className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                           <Tag size={12} /> Categories
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                           onClick={() => handleCategoryChange("All")}
                           className="cursor-pointer justify-between">
                           <span>All</span>
                           {selectedCategory === "All" && (
                              <span className="font-mono text-xs">✓</span>
                           )}
                        </DropdownMenuItem>

                        {categories.map((cat) => (
                           <DropdownMenuItem
                              key={cat}
                              onClick={() => handleCategoryChange(cat)}
                              className="capitalize cursor-pointer justify-between">
                              <span>{cat}</span>
                              {selectedCategory === cat && (
                                 <span className="font-mono text-xs">✓</span>
                              )}
                           </DropdownMenuItem>
                        ))}
                     </DropdownMenuContent>
                  </DropdownMenu>

                  {/* View Mode Switcher Pill */}
                  <div
                     role="group"
                     aria-label="Gallery view mode"
                     className="inline-flex h-10 items-center rounded-lg border border-border bg-card p-1">
                     <button
                        type="button"
                        onClick={() => setViewMode("hallway")}
                        aria-pressed={viewMode === "hallway"}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 font-mono text-xs uppercase tracking-wider transition-[color,background-color,transform] duration-200 active:scale-[0.97] cursor-pointer ${
                           viewMode === "hallway"
                              ? "bg-foreground text-background"
                              : "text-muted-foreground hover:text-foreground"
                        }`}>
                        <GalleryHorizontalEnd className="h-3.5 w-3.5" />
                        <span>Hallway</span>
                     </button>
                     <button
                        type="button"
                        onClick={() => setViewMode("grid")}
                        aria-pressed={viewMode === "grid"}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 font-mono text-xs uppercase tracking-wider transition-[color,background-color,transform] duration-200 active:scale-[0.97] cursor-pointer ${
                           viewMode === "grid"
                              ? "bg-foreground text-background"
                              : "text-muted-foreground hover:text-foreground"
                        }`}>
                        <LayoutGrid className="h-3.5 w-3.5" />
                        <span>Grid</span>
                     </button>
                  </div>

                  {(selectedCategory !== "All" || searchQuery !== "") && (
                     <Button
                        variant="ghost"
                        size="sm"
                        onClick={resetFilters}
                        className="h-10 px-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors duration-200 active:scale-[0.97] cursor-pointer">
                        <X size={15} className="mr-1" />
                        <span className="text-xs font-mono uppercase tracking-wider">
                           Reset
                        </span>
                     </Button>
                  )}
               </div>

               <div className="relative w-full sm:w-80">
                  <Search
                     size={15}
                     className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                  />
                  <Input
                     type="text"
                     placeholder="Search title, tech, or description..."
                     value={searchQuery}
                     onChange={(e) => handleSearchChange(e.target.value)}
                     className="w-full h-10 pl-9 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus-visible:border-foreground transition-colors duration-200"
                  />
               </div>
            </div>

            {filteredProjects.length > 0 ? (
               viewMode === "hallway" ? (
                  <>
                     {/* Desktop (md+): Main Hallway Gallery */}
                     <div className="hidden md:block">
                        <div
                           role="region"
                           aria-label="Main Hallway Gallery"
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
                              {filteredProjects.map((project, index) => {
                                 const offset = index - safeActiveIndex;
                                 const absOffset = Math.abs(offset);
                                 const isActive = offset === 0;
                                 const isVisible = absOffset <= 2;

                                 if (absOffset > 3) return null;

                                 const tx =
                                    offset * 335 - Math.pow(offset, 2) * 18;
                                 const ty = absOffset * 10;
                                 const tz =
                                    -absOffset * 175 - Math.pow(offset, 2) * 28;
                                 const ry = Math.max(
                                    -46,
                                    Math.min(
                                       46,
                                       -offset * 24 - absOffset * 2.5,
                                    ),
                                 );
                                 const scale = Math.max(
                                    0.7,
                                    1 - absOffset * 0.11,
                                 );
                                 const opacity = isVisible
                                    ? Math.max(0.4, 1 - absOffset * 0.28)
                                    : 0;

                                 const frameNumber = String(index + 1).padStart(
                                    2,
                                    "0",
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
                                       aria-current={
                                          isActive ? "true" : undefined
                                       }
                                       tabIndex={isVisible ? 0 : -1}
                                       onClick={() =>
                                          handleFrameClick(index, project)
                                       }
                                       style={{
                                          transform: `translate3d(${tx}px, ${ty}px, ${tz}px) rotateY(${ry}deg) scale(${scale})`,
                                          opacity,
                                          zIndex: 30 - absOffset * 5,
                                          pointerEvents: isVisible
                                             ? "auto"
                                             : "none",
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
                                                {frameNumber} /{" "}
                                                {project.category}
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
                           </div>

                           {/* Gallery Navigation Bar */}
                           <div className="relative z-40 flex items-center justify-between gap-4 border-t border-border/80 bg-background/80 backdrop-blur-sm px-5 py-3.5">
                              <div className="flex items-center gap-2">
                                 <button
                                    type="button"
                                    onClick={goPrev}
                                    disabled={safeActiveIndex === 0}
                                    aria-label="Previous project"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-foreground transition-[color,background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-foreground/40 active:scale-[0.97] disabled:opacity-35 disabled:pointer-events-none cursor-pointer">
                                    <ChevronLeft className="h-4 w-4" />
                                 </button>
                                 <button
                                    type="button"
                                    onClick={goNext}
                                    disabled={
                                       safeActiveIndex ===
                                       filteredProjects.length - 1
                                    }
                                    aria-label="Next project"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-foreground transition-[color,background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-foreground/40 active:scale-[0.97] disabled:opacity-35 disabled:pointer-events-none cursor-pointer">
                                    <ChevronRight className="h-4 w-4" />
                                 </button>

                                 <span className="ml-2 font-mono text-xs text-muted-foreground tabular-nums">
                                    {String(safeActiveIndex + 1).padStart(
                                       2,
                                       "0",
                                    )}{" "}
                                    /{" "}
                                    {String(filteredProjects.length).padStart(
                                       2,
                                       "0",
                                    )}
                                 </span>
                              </div>

                              {/* Gallery index ticks or compact progress bar */}
                              {filteredProjects.length <= 12 ? (
                                 <div className="flex items-center gap-1.5">
                                    {filteredProjects.map((project, index) => (
                                       <button
                                          key={project.id}
                                          type="button"
                                          onClick={() => setActiveIndex(index)}
                                          aria-label={`Jump to ${project.title}`}
                                          className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer ${
                                             index === safeActiveIndex
                                                ? "w-6 bg-foreground"
                                                : "w-1.5 bg-foreground/25 hover:bg-foreground/45"
                                          }`}
                                       />
                                    ))}
                                 </div>
                              ) : (
                                 <div className="hidden sm:flex items-center gap-2 flex-1 max-w-[200px]">
                                    <div className="h-1 w-full overflow-hidden rounded-full bg-foreground/15">
                                       <div
                                          className="h-full rounded-full bg-foreground transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
                                          style={{
                                             width: `${
                                                ((safeActiveIndex + 1) /
                                                   filteredProjects.length) *
                                                100
                                             }%`,
                                          }}
                                       />
                                    </div>
                                 </div>
                              )}

                              {activeHallwayProject && (
                                 <div className="flex items-center gap-2">
                                    <div className="hidden lg:flex items-center gap-1.5">
                                       {activeHallwayProject.tech
                                          .slice(0, 3)
                                          .map((tag) => (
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
                                          setSelectedProject(
                                             activeHallwayProject,
                                          )
                                       }
                                       className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-foreground transition-[border-color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-foreground/40 active:scale-[0.97] cursor-pointer">
                                       Details
                                       <ArrowUpRight className="h-3 w-3" />
                                    </button>
                                 </div>
                              )}
                           </div>
                        </div>
                     </div>

                     {/* Mobile (<md): Horizontal snap-scroll gallery cards */}
                     <div className="flex md:hidden gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-6 px-6">
                        {filteredProjects.map((project, index) => {
                           const frameNumber = String(index + 1).padStart(
                              2,
                              "0",
                           );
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
                     </div>
                  </>
               ) : (
                  <>
                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                        {paginatedProjects.map((project) => (
                           <ProjectCard
                              key={project.id}
                              project={project}
                              onClick={() => setSelectedProject(project)}
                           />
                        ))}
                     </div>

                     {totalPages > 1 && (
                        <Pagination className="mt-12 pt-8 border-t border-border">
                           <PaginationContent>
                              <PaginationItem>
                                 <PaginationPrevious
                                    href="#"
                                    onClick={(e) => {
                                       e.preventDefault();
                                       if (currentPage > 1)
                                          setCurrentPage(currentPage - 1);
                                    }}
                                 />
                              </PaginationItem>

                              {getPageNums(currentPage, totalPages).map(
                                 (p, i) =>
                                    p === "..." ? (
                                       <PaginationItem key={`ellipsis-${i}`}>
                                          <span className="px-3 py-2 font-mono text-xs text-muted-foreground">
                                             ···
                                          </span>
                                       </PaginationItem>
                                    ) : (
                                       <PaginationItem key={p}>
                                          <PaginationLink
                                             href="#"
                                             isActive={currentPage === p}
                                             className="font-mono text-xs"
                                             onClick={(e) => {
                                                e.preventDefault();
                                                setCurrentPage(p as number);
                                             }}>
                                             {p}
                                          </PaginationLink>
                                       </PaginationItem>
                                    ),
                              )}

                              <PaginationItem>
                                 <PaginationNext
                                    href="#"
                                    onClick={(e) => {
                                       e.preventDefault();
                                       if (currentPage < totalPages)
                                          setCurrentPage(currentPage + 1);
                                    }}
                                 />
                              </PaginationItem>
                           </PaginationContent>
                        </Pagination>
                     )}
                  </>
               )
            ) : (
               <div className="text-center py-20 border border-border rounded-xl bg-card">
                  <p className="text-base font-medium text-foreground">
                     No projects found
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                     Try adjusting your search or category filter.
                  </p>
               </div>
            )}
         </section>
      </>
   );
}
