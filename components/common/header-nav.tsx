"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { ModeToggle } from "@/components/ui/theme-toggle";
import MobileMenu from "@/components/common/mobilemenu";

const navLinks = [
   { label: "Home", href: "/" },
   { label: "About", href: "/about" },
   { label: "Projects", href: "/projects" },
];

export default function Navbar() {
   const pathname = usePathname();
   const [scrolled, setScrolled] = useState(false);

   useEffect(() => {
      const onScroll = () => setScrolled(window.scrollY > 20);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
   }, []);

   const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (pathname === "/") {
         e.preventDefault();
         window.scrollTo({ top: 0, behavior: "smooth" });
      }
   };

   return (
      <header
         className={`sticky top-0 z-60 w-full transition-[padding] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none ${
            scrolled ? "px-4 pt-3 sm:px-6 md:px-12" : "px-0 pt-0"
         }`}>
         <div
            className={`mx-auto flex items-center justify-between gap-4 max-w-5xl backdrop-blur-md backdrop-saturate-150 transition-[height,border-radius,box-shadow,background-color,border-color,padding] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none ${
               scrolled
                  ? "h-14 rounded-xl border border-foreground/12 bg-background/55 px-5 sm:px-6 shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--foreground)_10%,transparent),0_8px_24px_-12px_color-mix(in_srgb,var(--foreground)_16%,transparent)]"
                  : "h-16 md:h-18 rounded-none border-b border-border/60 bg-background/65 px-6 md:px-10 shadow-none"
            }`}>
            {/* Left: Minimalist Wordmark */}
            <Link
               href="/"
               onClick={handleHomeClick}
               className="rounded-sm text-[15px] font-semibold tracking-[-0.02em] text-foreground transition-opacity duration-150 ease-out [@media(hover:hover)]:hover:opacity-75 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
               Carl Aviso
            </Link>

            {/* Center: Minimalist Inline Navigation */}
            <nav
               aria-label="Primary"
               className="hidden sm:flex items-center gap-7">
               {navLinks.map(({ label, href }) => {
                  const isActive =
                     href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(href);

                  return (
                     <Link
                        key={href}
                        href={href}
                        onClick={href === "/" ? handleHomeClick : undefined}
                        aria-current={isActive ? "page" : undefined}
                        className={`rounded-sm text-xs font-medium tracking-tight transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                           isActive
                              ? "text-foreground"
                              : "text-muted-foreground [@media(hover:hover)]:hover:text-foreground"
                        }`}>
                        {label}
                     </Link>
                  );
               })}
            </nav>

            {/* Right: Theme Toggle, Contact CTA */}
            <div className="hidden sm:flex items-center gap-3">
               <ModeToggle />

               <Link
                  href="/contact"
                  aria-current={pathname === "/contact" ? "page" : undefined}
                  className="group inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-foreground bg-foreground px-3.5 text-xs font-medium text-background transition-[background-color,border-color,color,transform] duration-150 ease-out [@media(hover:hover)]:hover:bg-foreground/90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                  <span>Contact</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 ease-out [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5" />
               </Link>
            </div>

            {/* Mobile Navigation */}
            <MobileMenu />
         </div>
      </header>
   );
}
