"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import {
   ArrowLeft,
   Filter,
   X,
   Tag,
   ChevronDown,
   Search,
   GalleryHorizontalEnd,
   LayoutGrid,
} from "lucide-react";
import { projects } from "@/constants/project";
import { ProjectCard } from "./projectcard";
import { ProjectModal } from "@/components/common/modalproject";
import { ModeToggle } from "@/components/ui/theme-toggle";
import { RevealText } from "@/components/ui/reveal-text";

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

const HallwayGallery3D = dynamic(
   () =>
      import("@/components/common/hallway-gallery-3d").then((mod) => ({
         default: mod.HallwayGallery3D,
      })),
   {
      ssr: false,
      loading: () => <div className="h-[100dvh] w-screen bg-background" />,
   },
);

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

const ENTRANCE_EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function ProjectLayout() {
   const prefersReducedMotion = useReducedMotion();
   const [viewMode, setViewMode] = useState<"hallway" | "grid">("hallway");
   const [searchQuery, setSearchQuery] = useState("");
   const [selectedCategory, setSelectedCategory] = useState("All");
   const [currentPage, setCurrentPage] = useState(1);
   const [selectedProject, setSelectedProject] = useState<Project | null>(null);

   const itemsPerPage = 6;

   const categories = useMemo(() => {
      const allCategories = projects.map((p) => p.category);
      return Array.from(new Set(allCategories));
   }, []);

   const resetFilters = () => {
      setSearchQuery("");
      setSelectedCategory("All");
      setCurrentPage(1);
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
   };

   const handleCategoryChange = (category: string) => {
      setSelectedCategory(category);
      setCurrentPage(1);
   };

   const paginatedProjects = useMemo(() => {
      const start = (currentPage - 1) * itemsPerPage;
      return filteredProjects.slice(start, start + itemsPerPage);
   }, [filteredProjects, currentPage]);

   const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
   const activeCount =
      viewMode === "hallway" ? projects.length : filteredProjects.length;

   return (
      <>
         <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
         />

         {/* Minimal Floating Top HUD Bar */}
         <header className="fixed top-4 left-4 right-4 z-30 flex items-center justify-between gap-3 pointer-events-none">
            {/* Left: Exit + Compact Title/Count */}
            <div className="pointer-events-auto inline-flex items-center gap-2 rounded-lg border border-border bg-card/85 backdrop-blur-md p-1 shadow-sm">
               <Link
                  href="/"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:bg-secondary active:scale-[0.97]">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Exit</span>
               </Link>
               <span
                  aria-hidden="true"
                  className="hidden sm:inline-block h-4 w-px bg-border"
               />
               <div className="hidden sm:flex items-center gap-2 pr-2.5">
                  <span className="font-mono text-xs uppercase tracking-wider text-foreground">
                     Archive
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                     {activeCount}
                  </span>
               </div>
            </div>

            {/* Right: Hallway | Grid Switcher + Theme Toggle */}
            <div className="pointer-events-auto flex items-center gap-2">
               <div
                  role="group"
                  aria-label="Gallery view mode"
                  className="inline-flex h-10 items-center rounded-lg border border-border bg-card/85 backdrop-blur-md p-1 shadow-sm">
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

               <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card/85 backdrop-blur-md shadow-sm">
                  <ModeToggle />
               </div>
            </div>
         </header>

         {viewMode === "hallway" ? (
            <main className="h-[100dvh] w-screen overflow-hidden">
               <HallwayGallery3D
                  projects={projects}
                  loop
                  fullBleed
                  heightClass="h-[100dvh] w-screen"
               />
            </main>
         ) : (
            <motion.section
               initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.26, ease: ENTRANCE_EASE }}
               className="pt-20 pb-16 max-w-5xl mx-auto px-6 md:px-10 w-full">
               <div className="flex flex-col gap-3 pb-8">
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
                     <RevealText>My Collection</RevealText>
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
                     Projects made throughout the years.
                  </p>
               </div>

               <div
                  aria-hidden="true"
                  className="mb-8 h-px w-full bg-gradient-to-r from-transparent via-border to-transparent"
               />

               <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 mb-10">
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                           <Button
                              variant="outline"
                              className="h-10 px-4 rounded-lg border border-border bg-card text-foreground hover:bg-secondary transition-colors duration-200 active:scale-[0.97] flex items-center gap-2 cursor-pointer">
                              <Filter
                                 size={15}
                                 className="text-muted-foreground"
                              />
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
                                       if (currentPage > 1) {
                                          setCurrentPage(currentPage - 1);
                                          window.scrollTo({
                                             top: 0,
                                             behavior: prefersReducedMotion
                                                ? "auto"
                                                : "smooth",
                                          });
                                       }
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
                                                window.scrollTo({
                                                   top: 0,
                                                   behavior:
                                                      prefersReducedMotion
                                                         ? "auto"
                                                         : "smooth",
                                                });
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
                                       if (currentPage < totalPages) {
                                          setCurrentPage(currentPage + 1);
                                          window.scrollTo({
                                             top: 0,
                                             behavior: prefersReducedMotion
                                                ? "auto"
                                                : "smooth",
                                          });
                                       }
                                    }}
                                 />
                              </PaginationItem>
                           </PaginationContent>
                        </Pagination>
                     )}
                  </>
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
            </motion.section>
         )}
      </>
   );
}
