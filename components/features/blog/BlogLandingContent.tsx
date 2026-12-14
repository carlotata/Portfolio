"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BlogPost, BLOG_POSTS } from "@/constants/blog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowUpRight, History } from "lucide-react";

export function BlogLandingContent() {
   const [lastReadPost, setLastReadPost] = useState<BlogPost | null>(null);
   const [isMounted, setIsMounted] = useState(false);

   const featuredPost = BLOG_POSTS[0] || null;

   const [randomPosts, setRandomPosts] = useState<BlogPost[]>([]);

   useEffect(() => {
      const frame = requestAnimationFrame(() => {
         setIsMounted(true);
         const savedSlug = localStorage.getItem("last-read-post-slug");
         if (savedSlug) {
            const post = BLOG_POSTS.find((p) => p.slug === savedSlug);
            if (post) setLastReadPost(post);
         }
         const shuffled = [...BLOG_POSTS].sort(() => 0.5 - Math.random());
         setRandomPosts(shuffled.slice(0, 3));
      });
      return () => cancelAnimationFrame(frame);
   }, []);

   const displayPost = lastReadPost || featuredPost;
   const isHistory = !!lastReadPost;

   const allCategories = Array.from(
      new Set(BLOG_POSTS.flatMap((post) => post.category)),
   );
   const dynamicCategory = allCategories[0] || "tech";
   const allYears = Array.from(
      new Set(
         BLOG_POSTS.map((post) => {
            const match = post.date.match(/\d{4}/);
            return match ? match[0] : new Date().getFullYear().toString();
         }),
      ),
   ).sort((a, b) => Number(b) - Number(a));
   const latestYear = allYears[0] || "2025";

   return (
      <div className="max-w-5xl mx-auto px-6 md:px-10 py-16 md:py-24">
         <header className="flex flex-col gap-3 mb-14 border-b border-border pb-10">
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
               Journal &amp; Technical Notes
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground">
               My Blog Journey
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
               Documentation of my growth, mistakes, and technical milestones.
            </p>
         </header>

         <section className="mb-16">
            <div className="flex items-center justify-between mb-6">
               <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  Continue the Story
               </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
               <article className="border border-border bg-card rounded-xl p-6 flex flex-col justify-between transition-colors duration-200 hover:border-foreground/30 group">
                  <div>
                     <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-foreground bg-secondary px-2.5 py-1 rounded-md">
                           {isHistory ? <History size={12} /> : null}
                           {isHistory
                              ? "Resume Reading"
                              : "Fresh Off The Press"}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                           {isHistory ? "memory" : "current"}
                        </span>
                     </div>
                     <h3 className="text-lg font-medium tracking-tight text-foreground line-clamp-2 mb-2">
                        {!isMounted ? "Loading..." : displayPost?.title}
                     </h3>
                     <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                        {isHistory
                           ? "Pick up exactly where you left off in your last session."
                           : "The latest chapter in my ongoing technical evolution."}
                     </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-border">
                     {isMounted && displayPost && (
                        <Link
                           href={`/blog/${displayPost.slug}`}
                           className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-muted-foreground transition-colors duration-150 active:scale-[0.97]">
                           {isHistory ? "Return to story" : "See what's new"}
                           <ArrowUpRight
                              size={14}
                              className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                           />
                        </Link>
                     )}
                  </div>
               </article>

               <article className="border border-border bg-card rounded-xl p-6 flex flex-col justify-between transition-colors duration-200 hover:border-foreground/30 group">
                  <div>
                     <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="inline-flex items-center font-mono text-[11px] uppercase tracking-wider text-foreground bg-secondary px-2.5 py-1 rounded-md">
                           Focused Thread
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                           topic
                        </span>
                     </div>
                     <h3 className="text-lg font-medium tracking-tight text-foreground capitalize mb-2">
                        {dynamicCategory} Archives
                     </h3>
                     <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                        A curated collection of deep dives into{" "}
                        {dynamicCategory}.
                     </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-border">
                     <Link
                        href={`/blog/category/${dynamicCategory}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-muted-foreground transition-colors duration-150 active:scale-[0.97]">
                        Explore this thread
                        <ArrowUpRight
                           size={14}
                           className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                     </Link>
                  </div>
               </article>

               <article className="border border-border bg-card rounded-xl p-6 flex flex-col justify-between transition-colors duration-200 hover:border-foreground/30 group">
                  <div>
                     <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="inline-flex items-center font-mono text-[11px] uppercase tracking-wider text-foreground bg-secondary px-2.5 py-1 rounded-md">
                           Historical Record
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                           legacy
                        </span>
                     </div>
                     <h3 className="text-lg font-medium tracking-tight text-foreground mb-2">
                        Year {latestYear} Chronicle
                     </h3>
                     <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                        Reflecting on the milestones and breakthroughs of{" "}
                        {latestYear}.
                     </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-border">
                     <Link
                        href={`/blog/date/${latestYear}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-muted-foreground transition-colors duration-150 active:scale-[0.97]">
                        View the timeline
                        <ArrowUpRight
                           size={14}
                           className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                     </Link>
                  </div>
               </article>
            </div>
         </section>

         <section className="space-y-6">
            <div className="flex items-center justify-between">
               <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  Wander Through the Posts
               </h2>
               <span className="font-mono text-xs text-muted-foreground hidden sm:block">
                  A few hand-picked memories
               </span>
            </div>

            <div className="border-t border-border divide-y divide-border">
               {isMounted ? (
                  randomPosts.map((post) => (
                     <Link
                        key={post.id}
                        href={`/blog/${post.slug}`}
                        className="block group py-6 transition-colors duration-150 active:scale-[0.99]">
                        <article className="flex flex-col gap-2.5">
                           <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4">
                              <h3 className="text-lg sm:text-xl font-medium tracking-tight text-foreground group-hover:text-muted-foreground transition-colors duration-150">
                                 {post.title}
                              </h3>
                              <time className="font-mono text-xs text-muted-foreground whitespace-nowrap shrink-0">
                                 {post.date}
                              </time>
                           </div>
                           <p className="text-sm sm:text-base text-muted-foreground line-clamp-2 leading-relaxed max-w-3xl">
                              {post.excerpt}
                           </p>
                           <div className="flex flex-wrap gap-1.5 pt-1">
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
                  <div className="py-6">
                     <div className="h-28 bg-secondary/50 animate-pulse rounded-xl border border-border" />
                  </div>
               )}
            </div>

            <div className="flex justify-center pt-6">
               <Link href="/blog/posts">
                  <Button
                     size="lg"
                     className="cursor-pointer group rounded-full px-7 transition-transform duration-150 active:scale-[0.97]">
                     See the Full Journey
                     <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
                  </Button>
               </Link>
            </div>
         </section>
      </div>
   );
}
