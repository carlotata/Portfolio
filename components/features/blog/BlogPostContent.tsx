"use client";

import Link from "next/link";
import { BlogPost } from "@/constants/blog";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";

interface BlogPostContentProps {
   post: BlogPost;
}

export function BlogPostContent({ post }: BlogPostContentProps) {
   const [progress, setProgress] = useState(0);

   useEffect(() => {
      localStorage.setItem("last-read-post-slug", post.slug);
   }, [post.slug]);

   useEffect(() => {
      let rafId = 0;

      const updateProgress = () => {
         const scrollTop = window.scrollY;
         const docHeight =
            document.documentElement.scrollHeight - window.innerHeight;
         const next =
            docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
         setProgress(next);
      };

      const onScroll = () => {
         cancelAnimationFrame(rafId);
         rafId = requestAnimationFrame(updateProgress);
      };

      updateProgress();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      return () => {
         cancelAnimationFrame(rafId);
         window.removeEventListener("scroll", onScroll);
         window.removeEventListener("resize", onScroll);
      };
   }, []);

   return (
      <>
         <div
            aria-hidden="true"
            className="fixed top-0 left-0 right-0 h-[2px] bg-foreground origin-left z-50 pointer-events-none"
            style={{ transform: `scaleX(${progress})` }}
         />
         <article className="max-w-3xl mx-auto px-6 md:px-10 py-16 md:py-24">
         <Link
            href="/blog/posts"
            className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-foreground mb-10 transition-colors duration-150 active:scale-[0.97] group">
            <ArrowLeft
               size={14}
               className="transition-transform duration-150 group-hover:-translate-x-0.5"
            />
            Back to Blog
         </Link>

         <header className="space-y-4 mb-10 pb-8 border-b border-border">
            <div className="flex flex-wrap gap-1.5">
               {post.category.map((cat) => (
                  <Badge
                     key={cat}
                     variant="secondary"
                     className="font-mono text-[11px] font-normal capitalize">
                     {cat}
                  </Badge>
               ))}
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-foreground leading-[1.15]">
               {post.title}
            </h1>
            <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground pt-1">
               <span>{post.author}</span>
               <span aria-hidden="true">·</span>
               <time>{post.date}</time>
            </div>
         </header>

         <div className="prose dark:prose-invert max-w-none">
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 leading-relaxed">
               {post.excerpt}
            </p>
            <div className="text-base sm:text-lg text-foreground/90 leading-relaxed space-y-5">
               {post.content}
            </div>
         </div>
         </article>
      </>
   );
}
