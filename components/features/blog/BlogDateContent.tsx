"use client";

import Link from "next/link";
import { BlogPost, BLOG_POSTS } from "@/constants/blog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Clock, ArrowRight } from "lucide-react";

interface BlogDateContentProps {
   segments: string[];
   filteredPosts: BlogPost[];
   year?: string;
   month?: string;
}

export function BlogDateContent({
   segments,
   filteredPosts,
   year,
   month,
}: BlogDateContentProps) {
   const availableYears = Array.from(
      new Set(BLOG_POSTS.map((post) => post.date.split("-")[0])),
   ).sort((a, b) => Number(b) - Number(a));

   const availableMonths = year
      ? Array.from(
           new Set(
              BLOG_POSTS.filter((p) => p.date.startsWith(year)).map(
                 (p) => p.date.split("-")[1],
              ),
           ),
        ).sort()
      : [];

   const getMonthName = (m: string) => {
      return new Date(2000, parseInt(m) - 1).toLocaleString("default", {
         month: "long",
      });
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

         <header className="flex flex-col gap-3 mb-12 border-b border-border pb-8">
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
               Chronological Archive
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight capitalize text-foreground">
               {year
                  ? month
                     ? `${getMonthName(month)} ${year}`
                     : `Year ${year}`
                  : "Time Archive"}
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
               Technical logs, projects, and insights specifically from{" "}
               <span className="font-mono text-sm font-medium text-foreground underline decoration-border underline-offset-4">
                  {segments.length > 0 ? segments.join(" / ") : "all dates"}
               </span>
               .
            </p>
         </header>

         <section className="mb-12 space-y-6">
            <div className="space-y-3">
               <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground uppercase tracking-widest">
                  <Clock size={13} />
                  <span>Select Year</span>
               </div>
               <div className="flex flex-wrap gap-2">
                  {availableYears.map((y) => {
                     const active = year === y;
                     return (
                        <Link key={y} href={`/blog/date/${y}`} scroll={false}>
                           <Button
                              variant={active ? "default" : "outline"}
                              size="sm"
                              className="cursor-pointer rounded-full font-mono text-xs transition-colors duration-150 active:scale-[0.97]">
                              {y}
                           </Button>
                        </Link>
                     );
                  })}
               </div>
            </div>

            {year && (
               <div className="space-y-3">
                  <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground uppercase tracking-widest">
                     <ArrowRight size={13} />
                     <span>Filter by Month</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                     {availableMonths.map((m) => {
                        const active = month === m;
                        return (
                           <Link
                              key={m}
                              href={`/blog/date/${year}/${m}`}
                              scroll={false}>
                              <Button
                                 variant={active ? "default" : "outline"}
                                 size="sm"
                                 className="cursor-pointer rounded-full font-mono text-xs capitalize transition-colors duration-150 active:scale-[0.97]">
                                 {getMonthName(m)}
                              </Button>
                           </Link>
                        );
                     })}
                     <Link href={`/blog/date/${year}`} scroll={false}>
                        <Button
                           variant="ghost"
                           size="sm"
                           className="cursor-pointer font-mono text-xs text-muted-foreground hover:text-foreground rounded-full transition-colors duration-150 active:scale-[0.97]">
                           Clear Month
                        </Button>
                     </Link>
                  </div>
               </div>
            )}
         </section>

         <div className="grid gap-4 md:grid-cols-2">
            {filteredPosts.length > 0 ? (
               filteredPosts.map((post) => (
                  <Link
                     key={post.id}
                     href={`/blog/${post.slug}`}
                     className="group block transition-transform duration-150 active:scale-[0.99]">
                     <article className="h-full p-6 border border-border bg-card group-hover:border-foreground/30 transition-colors duration-200 rounded-xl flex flex-col justify-between">
                        <div>
                           <div className="flex justify-between items-start mb-3">
                              <time className="font-mono text-xs text-muted-foreground">
                                 {post.date}
                              </time>
                           </div>

                           <h3 className="text-lg font-medium tracking-tight text-foreground group-hover:text-muted-foreground transition-colors duration-150 mb-2 leading-snug">
                              {post.title}
                           </h3>

                           <p className="text-sm text-muted-foreground line-clamp-2 mb-5 leading-relaxed">
                              {post.excerpt}
                           </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-3 border-t border-border">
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
                     <Calendar size={20} />
                  </div>
                  <h3 className="text-lg font-medium mb-1 text-foreground">
                     No matches found
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6">
                     We couldn&apos;t find any posts for this date selection.
                  </p>
                  <Link href="/blog/date" scroll={false}>
                     <Button className="rounded-full px-6 transition-transform duration-150 active:scale-[0.97]">
                        Reset Filters
                     </Button>
                  </Link>
               </div>
            )}
         </div>
      </div>
   );
}
