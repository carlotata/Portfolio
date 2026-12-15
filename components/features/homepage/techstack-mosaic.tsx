"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { RevealText } from "@/components/ui/reveal-text";

const TechMosaicWall3D = dynamic(
   () =>
      import("@/components/common/tech-mosaic-wall-3d").then((mod) => ({
         default: mod.TechMosaicWall3D,
      })),
   {
      ssr: false,
      loading: () => <div className="h-[100dvh] w-full bg-background" />,
   },
);

export function TechStackMosaic() {
   const sectionRef = useRef<HTMLDivElement | null>(null);
   const [shouldMount, setShouldMount] = useState(false);

   useEffect(() => {
      const el = sectionRef.current;
      if (!el || shouldMount) return;

      const observer = new IntersectionObserver(
         (entries) => {
            if (entries[0]?.isIntersecting) {
               setShouldMount(true);
               observer.disconnect();
            }
         },
         { rootMargin: "300px 0px" },
      );
      observer.observe(el);
      return () => observer.disconnect();
   }, [shouldMount]);

   return (
      <section
         ref={sectionRef}
         className="relative isolate bg-background text-foreground h-[100dvh] min-h-[580px] w-full overflow-hidden">
         {/* Full-section 3D Curved Mosaic Wall floating behind */}
         <div className="absolute inset-0 z-0">
            {shouldMount ? (
               <TechMosaicWall3D heightClass="h-full" />
            ) : (
               <div className="h-full w-full bg-background" />
            )}
         </div>

         {/* Soft radial center scrim so foreground typography stays crisp without a box */}
         <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_56%_52%_at_50%_50%,var(--background)_18%,color-mix(in_srgb,var(--background)_72%,transparent)_52%,transparent_88%)]"
         />

         {/* Foreground editorial typography centered in front of the floating wall */}
         <div className="pointer-events-none relative z-20 flex h-full w-full flex-col items-center justify-center px-6 text-center">
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-semibold uppercase tracking-[-0.03em] text-foreground leading-[1.02] max-w-3xl mb-4">
               <RevealText>Tools Behind The Work.</RevealText>
            </h2>

            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-md mb-7">
               Languages, frameworks, and design tools powering my 17 GitHub
               projects.
            </p>

            <Link
               href="/about"
               className="group pointer-events-auto inline-flex h-10 items-center justify-center gap-2 rounded-md border border-foreground bg-foreground text-background px-4 sm:px-5 text-xs sm:text-sm font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 ease-out [@media(hover:hover)]:hover:bg-foreground/90 active:scale-[0.97]">
               <span>Full Stack &amp; About</span>
               <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5" />
            </Link>
         </div>
      </section>
   );
}
