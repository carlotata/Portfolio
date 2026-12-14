"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { ModeToggle } from "@/components/ui/theme-toggle";
import MobileMenu from "@/components/common/mobilemenu";

const navLinks = [
   { label: "Home", href: "/" },
   { label: "Blogs", href: "/blog" },
   { label: "Projects", href: "/projects" },
   { label: "About Me", href: "/about" },
];

export default function Navbar() {
   const pathname = usePathname();

   const linkClass = (href: string) =>
      `text-sm transition-colors duration-150 ease-out ${
         pathname === href
            ? "text-foreground font-medium"
            : "text-muted-foreground hover:text-foreground"
      }`;

   return (
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/85 backdrop-blur-md">
         <div className="max-w-5xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between gap-4">
            <Link
               href="/"
               className="text-sm font-semibold tracking-tight text-foreground hover:opacity-80 transition-opacity duration-150">
               Carl Aviso
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden sm:flex items-center gap-6">
               <nav className="flex items-center gap-6" aria-label="Primary">
                  {navLinks.map(({ label, href }) => (
                     <Link key={href} href={href} className={linkClass(href)}>
                        {label}
                     </Link>
                  ))}
               </nav>

               <div className="flex items-center gap-3 pl-2 border-l border-border">
                  <button
                     type="button"
                     onClick={() =>
                        window.dispatchEvent(new Event("open-command-palette"))
                     }
                     aria-label="Open command palette"
                     className="inline-flex items-center gap-1.5 font-mono text-[11px] border border-border rounded-md px-2 py-1 text-muted-foreground hover:text-foreground transition-colors duration-150 active:scale-[0.97]">
                     <Search size={13} aria-hidden="true" />
                     <span>⌘K</span>
                  </button>
                  <Link
                     href="/contact"
                     className="inline-flex items-center justify-center rounded-md px-3.5 py-1.5 text-xs font-medium tracking-wide bg-primary text-primary-foreground hover:bg-primary/90 transition-[color,background-color,transform] duration-150 ease-out active:scale-[0.97]">
                     Contact
                  </Link>
                  <ModeToggle />
               </div>
            </div>

            {/* Mobile Navigation */}
            <MobileMenu />
         </div>
      </header>
   );
}
