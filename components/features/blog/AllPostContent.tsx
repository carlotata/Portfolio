"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { BLOG_POSTS } from "@/constants/blog";
import { Badge } from "@/components/ui/badge";
import {
   ArrowLeft,
   Search,
   SlidersHorizontal,
   Calendar,
   Tag,
   X,
   ChevronDown,
} from "lucide-react";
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

const POSTS_PER_PAGE = 8;

const getPageNums = (current: number, total: number): (number | string)[] => {
   if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
   const left = current - 1,
      right = current + 1;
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

export function AllPostsContent() {
   const [searchQuery, setSearchQuery] = useState("");
   const [selectedYear, setSelectedYear] = useState("All");
   const [selectedCategory, setSelectedCategory] = useState("All");
   const [currentPage, setCurrentPage] = useState(1);

   const handleYearChange = (year: string) => {
      setSelectedYear(year);
      setCurrentPage(1);
   };

   const handleCategoryChange = (category: string) => {
      setSelectedCategory(category);
      setCurrentPage(1);
   };

   const handleSearchChange = (value: string) => {
      setSearchQuery(value);
      setCurrentPage(1);
   };

   const { years, categories } = useMemo(() => {
      const y = [
         ...new Set(
            BLOG_POSTS.map((p) => new Date(p.date).getFullYear().toString()),
         ),
      ];
      const c = [...new Set(BLOG_POSTS.flatMap((p) => p.category))];
      return {
         years: y.sort((a, b) => b.localeCompare(a)),
         categories: c.sort(),
      };
   }, []);

   const filteredPosts = useMemo(() => {
      return [...BLOG_POSTS]
         .sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
         )
         .filter((post) => {
            const postYear = new Date(post.date).getFullYear().toString();
            const lowerQuery = searchQuery.toLowerCase();

            const matchesSearch =
               post.title.toLowerCase().includes(lowerQuery) ||
               post.excerpt.toLowerCase().includes(lowerQuery) ||
               post.category.some((cat) =>
                  cat.toLowerCase().includes(lowerQuery),
               );

            const matchesYear =
               selectedYear === "All" || postYear === selectedYear;
            const matchesCategory =
               selectedCategory === "All" ||
               post.category.includes(selectedCategory);

            return matchesSearch && matchesYear && matchesCategory;
         });
   }, [searchQuery, selectedYear, selectedCategory]);

   const totalPages = Math.ceil(filteredPosts.length / POSTS_PER_PAGE);
   const paginatedPosts = useMemo(() => {
      const start = (currentPage - 1) * POSTS_PER_PAGE;
      return filteredPosts.slice(start, start + POSTS_PER_PAGE);
   }, [filteredPosts, currentPage]);

   const resetFilters = () => {
      setSearchQuery("");
      setSelectedYear("All");
      setSelectedCategory("All");
      setCurrentPage(1);
   };

   return (
      <div className="max-w-5xl mx-auto px-6 md:px-10 py-16 md:py-24">
         <Link
            href="/blog"
            className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-foreground mb-10 transition-colors duration-150 active:scale-[0.97] group">
            <ArrowLeft
               size={14}
               className="transition-transform duration-150 group-hover:-translate-x-0.5"
            />
            Back to Blog Hub
         </Link>

         <header className="space-y-3 mb-10 border-b border-border pb-8">
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
               Complete Index · {filteredPosts.length}{" "}
               {filteredPosts.length === 1 ? "Entry" : "Entries"}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground">
               All Posts Archive
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
               A complete collection of technical logs and academic journeys.
            </p>
         </header>

         <div className="flex flex-row justify-between items-center gap-3 mb-10">
            <div className="flex items-center gap-2 shrink-0">
               <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                     <Button
                        variant="outline"
                        className="cursor-pointer h-10 px-3.5 rounded-lg border border-border bg-card flex gap-2 transition-colors duration-150 active:scale-[0.97]">
                        <SlidersHorizontal size={15} />
                        <span className="font-medium text-sm">Filter</span>
                        <ChevronDown
                           size={14}
                           className="text-muted-foreground hidden sm:block"
                        />
                     </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                     align="start"
                     className="w-60 rounded-xl border border-border p-1.5">
                     <DropdownMenuLabel className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        <Calendar size={12} /> Years
                     </DropdownMenuLabel>
                     <DropdownMenuItem
                        onClick={() => handleYearChange("All")}
                        className="rounded-lg text-sm">
                        All Years {selectedYear === "All" && "✓"}
                     </DropdownMenuItem>
                     {years.map((year) => (
                        <DropdownMenuItem
                           key={year}
                           onClick={() => handleYearChange(year)}
                           className="rounded-lg font-mono text-xs">
                           {year} {selectedYear === year && "✓"}
                        </DropdownMenuItem>
                     ))}
                     <DropdownMenuSeparator />
                     <DropdownMenuLabel className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        <Tag size={12} /> Categories
                     </DropdownMenuLabel>
                     <DropdownMenuItem
                        onClick={() => handleCategoryChange("All")}
                        className="rounded-lg text-sm">
                        All Categories {selectedCategory === "All" && "✓"}
                     </DropdownMenuItem>
                     {categories.map((cat) => (
                        <DropdownMenuItem
                           key={cat}
                           onClick={() => handleCategoryChange(cat)}
                           className="capitalize rounded-lg text-sm">
                           {cat} {selectedCategory === cat && "✓"}
                        </DropdownMenuItem>
                     ))}
                  </DropdownMenuContent>
               </DropdownMenu>

               {(selectedYear !== "All" || selectedCategory !== "All") && (
                  <Button
                     variant="ghost"
                     onClick={resetFilters}
                     className="text-muted-foreground hover:text-foreground h-10 px-2.5 sm:px-3.5 transition-colors duration-150 active:scale-[0.97]">
                     <X size={14} className="sm:mr-1.5" />
                     <span className="hidden sm:inline text-sm">Clear</span>
                  </Button>
               )}
            </div>

            <Input
               type="text"
               placeholder="Search posts..."
               value={searchQuery}
               onChange={(e) => handleSearchChange(e.target.value)}
               className="flex-1 md:w-80 md:flex-none h-10 rounded-lg border border-border bg-card focus-visible:ring-1 focus-visible:ring-foreground/20 focus-visible:border-foreground/40 text-sm"
            />
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paginatedPosts.length > 0 ? (
               paginatedPosts.map((post) => (
                  <Link
                     key={post.id}
                     href={`/blog/${post.slug}`}
                     className="group block active:scale-[0.99] transition-transform duration-150">
                     <article className="h-full p-6 border border-border bg-card hover:border-foreground/30 transition-colors duration-200 rounded-xl flex flex-col justify-between">
                        <div>
                           <div className="flex items-center justify-between gap-2 mb-3">
                              <time className="font-mono text-xs text-muted-foreground">
                                 {post.date}
                              </time>
                           </div>
                           <h3 className="text-lg font-medium tracking-tight text-foreground group-hover:text-muted-foreground transition-colors duration-150 mb-2 leading-snug">
                              {post.title}
                           </h3>
                           <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed mb-5">
                              {post.excerpt}
                           </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-auto pt-3 border-t border-border">
                           {post.category.map((cat) => (
                              <Badge
                                 key={cat}
                                 variant="secondary"
                                 className="font-mono text-[11px] font-normal capitalize">
                                 {cat}
                              </Badge>
                           ))}
                        </div>
                     </article>
                  </Link>
               ))
            ) : (
               <div className="col-span-full py-20 text-center border border-dashed border-border rounded-xl bg-card">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-secondary mb-4 text-muted-foreground">
                     <Search size={20} />
                  </div>
                  <h3 className="text-lg font-medium mb-1 text-foreground">
                     No matches found
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6">
                     Try adjusting your search or filters.
                  </p>
                  <Button
                     onClick={resetFilters}
                     className="rounded-full px-6 transition-transform duration-150 active:scale-[0.97]">
                     Reset All
                  </Button>
               </div>
            )}
         </div>

         {totalPages > 0 && (
            <Pagination className="mt-12 pt-4">
               <PaginationContent>
                  <PaginationItem>
                     <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                           e.preventDefault();
                           if (currentPage > 1) setCurrentPage(currentPage - 1);
                        }}
                     />
                  </PaginationItem>

                  {getPageNums(currentPage, totalPages).map((p, i) =>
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
      </div>
   );
}
