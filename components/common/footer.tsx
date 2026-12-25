"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, Copy } from "lucide-react";

const EMAIL = "avisojohn040@gmail.com";

const navLinks = [
   { label: "Home", href: "/" },
   { label: "Projects", href: "/projects" },
   { label: "About Me", href: "/about" },
   { label: "Contact", href: "/contact" },
];

const socialLinks = [
   { label: "GitHub", icon: "gh", href: "https://github.com/carlotata" },
   {
      label: "Facebook",
      icon: "fb",
      href: "https://www.facebook.com/jc.aviso.9/",
   },
   { label: "Instagram", icon: "ig", href: "https://instagram.com/jcarl_012" },
   {
      label: "Discord",
      icon: "dc",
      href: "https://discord.com",
   },
];

function formatManilaTime() {
   return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Manila",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
   }).format(new Date());
}

export default function Footer() {
   const pathname = usePathname();
   const [localTime, setLocalTime] = useState("");
   const [copied, setCopied] = useState(false);

   useEffect(() => {
      const update = () => setLocalTime(formatManilaTime());
      update();
      const id = window.setInterval(update, 1000);
      return () => window.clearInterval(id);
   }, []);

   const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (pathname === "/") {
         e.preventDefault();
         window.scrollTo({ top: 0, behavior: "smooth" });
      }
   };

   const handleCopyEmail = () => {
      void navigator.clipboard?.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
   };

   return (
      <footer className="w-full border-t border-border bg-background font-sans">
         <div className="max-w-5xl mx-auto px-6 md:px-10 py-12">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 pb-10 border-b border-border">
               <div>
                  <Link
                     href="/"
                     onClick={handleHomeClick}
                     className="inline-block text-base font-semibold tracking-tight text-foreground mb-3 transition-opacity duration-150 [@media(hover:hover)]:hover:opacity-75">
                     John Carl Aviso
                  </Link>
                  <p className="text-sm leading-relaxed text-muted-foreground max-w-xs mb-4">
                     Designer &amp; developer crafting thoughtful digital
                     experiences. Based in Cebu City, open to remote work
                     worldwide.
                  </p>
                  <div className="flex flex-col items-start gap-1.5 text-xs text-muted-foreground font-mono">
                     <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-flex items-center gap-1.5 py-1 text-muted-foreground [@media(hover:hover)]:hover:text-foreground transition-colors duration-150 active:scale-[0.97]"
                        aria-label="Copy email address">
                        <span>{EMAIL}</span>
                        {copied ? (
                           <Check size={12} className="text-foreground shrink-0" />
                        ) : (
                           <Copy size={12} className="shrink-0" />
                        )}
                     </button>
                     <span>+63 9693173495</span>
                     {localTime && (
                        <span className="font-mono text-xs text-muted-foreground tabular-nums pt-1">
                           Cebu, PH · {localTime} PHT (GMT+8)
                        </span>
                     )}
                  </div>
               </div>

               <div>
                  <p className="text-xs tracking-wider uppercase text-muted-foreground font-medium mb-4">
                     Navigate
                  </p>
                  <ul className="flex flex-col gap-2.5">
                     {navLinks.map(({ label, href }) => (
                        <li key={label}>
                           <Link
                              href={href}
                              onClick={href === "/" ? handleHomeClick : undefined}
                              className="inline-block py-1 text-sm text-muted-foreground [@media(hover:hover)]:hover:text-foreground transition-colors duration-150 ease-out">
                              {label}
                           </Link>
                        </li>
                     ))}
                  </ul>
               </div>

               <div>
                  <p className="text-xs tracking-wider uppercase text-muted-foreground font-medium mb-4">
                     Connect
                  </p>
                  <ul className="flex flex-col gap-2">
                     {socialLinks.map(({ label, icon, href }) => (
                        <li key={label}>
                           <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group inline-flex items-center gap-3 py-1 text-sm text-muted-foreground [@media(hover:hover)]:hover:text-foreground transition-colors duration-150 ease-out active:scale-[0.98]">
                              <span className="w-6 h-6 rounded-md bg-secondary border border-border flex items-center justify-center text-[10px] font-mono uppercase text-muted-foreground shrink-0 [@media(hover:hover)]:group-hover:bg-primary [@media(hover:hover)]:group-hover:text-primary-foreground [@media(hover:hover)]:group-hover:border-primary transition-colors duration-150 ease-out">
                                 {icon}
                              </span>
                              <span>{label}</span>
                           </a>
                        </li>
                     ))}
                  </ul>
               </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pt-6 text-xs text-muted-foreground">
               <span>© 2026 John Carl Aviso. All rights reserved.</span>
               <span>Designed &amp; built with care.</span>
            </div>
         </div>
      </footer>
   );
}
