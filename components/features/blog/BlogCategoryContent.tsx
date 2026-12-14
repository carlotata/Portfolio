"use client";

import Link from "next/link";
import { BlogPost, BLOG_POSTS } from "@/constants/blog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Layers, Hash } from "lucide-react";

interface BlogCategoryContentProps {
   activeCategories: string[];
   filteredPosts: BlogPost[];
   mainCategory: string;
}

export function BlogCategoryContent({
   filteredPosts,
   mainCategory,
}: BlogCategoryContentProps) {
   const allUniqueCategories = Array.from(
      new Set(BLOG_POSTS.flatMap((post) => post.category)),
   ).sort();

   const slugify = (text: string) => text.toLowerCase().replace(/\s+/g, "-");

   const isMatch = (catName: string) =>
      slugify(catName) === slugify(mainCategory);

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
               Topic Archive
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight capitalize text-foreground">
               {mainCategory.replace(/-/g, " ")}
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
               Technical logs, projects, and insights specifically related to{" "}
               <span className="font-medium text-foreground underline decoration-border underline-offset-4">
                  {mainCategory.replace(/-/g, " ")}
               </span>
               .
            </p>
         </header>

         <section className="mb-12 space-y-3">
            <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground uppercase tracking-widest">
               <Hash size={13} />
               <span>Filter by Tech Stack</span>
            </div>
            <div className="flex flex-wrap gap-2">
               {allUniqueCategories.map((cat) => {
                  const active = isMatch(cat);
                  return (
                     <Link key={cat} href={`/blog/category/${slugify(cat)}`}>
                        <Button
                           variant={active ? "default" : "outline"}
                           size="sm"
                           className="cursor-pointer rounded-full font-mono text-xs capitalize transition-colors duration-150 active:scale-[0.97]">
                           {cat}
                        </Button>
                     </Link>
                  );
               })}
            </div>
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
                                 variant={isMatch(cat) ? "default" : "secondary"}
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
                     <Layers size={20} />
                  </div>
                  <h3 className="text-lg font-medium mb-1 text-foreground">
                     No matches found
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6">
                     We couldn&apos;t find any posts for &ldquo;
                     {mainCategory.replace(/-/g, " ")}&rdquo;.
                  </p>
                  <Link href="/blog/posts">
                     <Button className="rounded-full px-6 transition-transform duration-150 active:scale-[0.97]">
                        Browse All Posts
                     </Button>
                  </Link>
               </div>
            )}
         </div>
      </div>
   );
}
