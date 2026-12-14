"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import { ArrowUpRight, Search } from "lucide-react";
import { ModeToggle } from "../ui/theme-toggle";

const emptySubscribe = () => () => {};

const navLinks = [
   { index: "01", label: "Home", href: "/" },
   { index: "02", label: "About", href: "/about" },
   { index: "03", label: "Projects", href: "/projects" },
   { index: "04", label: "Blog", href: "/blog" },
   { index: "05", label: "Contact", href: "/contact" },
];

const DRAWER_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

function MenuIcon({ open }: { open: boolean }) {
   return (
      <svg
         width="16"
         height="16"
         viewBox="0 0 16 16"
         fill="none"
         aria-hidden="true"
         className="overflow-visible">
         <line
            x1="0"
            y1="5"
            x2="16"
            y2="5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            style={{
               transformOrigin: "8px 5px",
               transition: "transform 200ms cubic-bezier(0.32, 0.72, 0, 1)",
               transform: open ? "translateY(3px) rotate(45deg)" : "none",
            }}
         />
         <line
            x1="0"
            y1="11"
            x2="16"
            y2="11"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            style={{
               transformOrigin: "8px 11px",
               transition: "transform 200ms cubic-bezier(0.32, 0.72, 0, 1)",
               transform: open ? "translateY(-3px) rotate(-45deg)" : "none",
            }}
         />
      </svg>
   );
}

export default function MobileMenu() {
   const [open, setOpen] = useState(false);
   const pathname = usePathname();
   const mounted = useSyncExternalStore(
      emptySubscribe,
      () => true,
      () => false
   );

   const closeMenu = () => setOpen(false);

   useEffect(() => {
      if (!open) return;

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const handleKeyDown = (event: KeyboardEvent) => {
         if (event.key === "Escape") {
            setOpen(false);
         }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
         document.body.style.overflow = previousOverflow;
         window.removeEventListener("keydown", handleKeyDown);
      };
   }, [open]);

   const handleOpenSearch = () => {
      closeMenu();
      window.dispatchEvent(new CustomEvent("open-command-palette"));
   };

   const isRouteActive = (href: string) =>
      href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

   return (
      <div className="sm:hidden flex items-center gap-2">
         <ModeToggle onToggle={closeMenu} />

         <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="w-9 h-9 flex items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-accent transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.97]"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-editorial-curtain">
            <MenuIcon open={open} />
         </button>

         {mounted &&
            createPortal(
               <AnimatePresence>
                  {open && (
                     <motion.div
                        id="mobile-editorial-curtain"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Mobile navigation"
                        initial={{
                           clipPath: "inset(0 0 100% 0)",
                           y: -16,
                        }}
                        animate={{
                           clipPath: "inset(0 0 0% 0)",
                           y: 0,
                        }}
                        exit={{
                           clipPath: "inset(0 0 100% 0)",
                           y: -16,
                        }}
                        transition={{
                           duration: 0.32,
                           ease: DRAWER_EASE,
                        }}
                        className="fixed inset-0 z-50 h-[100dvh] bg-background text-foreground flex flex-col justify-between overflow-y-auto sm:hidden">
                        {/* Top Header Bar */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-border/60">
                           <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                              Index
                           </span>
                           <button
                              type="button"
                              onClick={closeMenu}
                              className="w-9 h-9 flex items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-accent transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.97]"
                              aria-label="Close menu">
                              <MenuIcon open />
                           </button>
                        </div>

                        {/* Editorial Display Navigation */}
                        <nav
                           className="flex-1 flex flex-col justify-center px-6 py-8"
                           aria-label="Mobile">
                           <ul className="flex flex-col divide-y divide-border/60">
                              {navLinks.map(({ index, label, href }, idx) => {
                                 const active = isRouteActive(href);
                                 return (
                                    <motion.li
                                       key={href}
                                       initial={{ opacity: 0, y: 14 }}
                                       animate={{ opacity: 1, y: 0 }}
                                       exit={{ opacity: 0, y: 8 }}
                                       transition={{
                                          duration: 0.28,
                                          delay: 0.05 + idx * 0.035,
                                          ease: DRAWER_EASE,
                                       }}>
                                       <Link
                                          href={href}
                                          onClick={closeMenu}
                                          aria-current={active ? "page" : undefined}
                                          className={`group flex items-baseline justify-between py-4 transition-colors duration-150 ${
                                             active
                                                ? "text-foreground"
                                                : "text-muted-foreground hover:text-foreground"
                                          }`}>
                                          <span className="flex items-baseline gap-4">
                                             <span
                                                className={`font-mono text-xs tracking-wider ${
                                                   active
                                                      ? "text-foreground font-medium"
                                                      : "text-muted-foreground/70"
                                                }`}>
                                                {index}
                                             </span>
                                             <span className="text-3xl font-medium tracking-tight">
                                                {label}
                                             </span>
                                          </span>

                                          {active ? (
                                             <span
                                                className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-foreground"
                                                aria-hidden="true">
                                                <span className="w-1.5 h-1.5 rounded-full bg-foreground" />
                                                Active
                                             </span>
                                          ) : (
                                             <ArrowUpRight
                                                className="h-4 w-4 text-muted-foreground/50 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                                                aria-hidden="true"
                                             />
                                          )}
                                       </Link>
                                    </motion.li>
                                 );
                              })}
                           </ul>
                        </nav>

                        {/* Bottom Utility Bar */}
                        <motion.div
                           initial={{ opacity: 0, y: 12 }}
                           animate={{ opacity: 1, y: 0 }}
                           exit={{ opacity: 0, y: 8 }}
                           transition={{
                              duration: 0.28,
                              delay: 0.05 + navLinks.length * 0.035,
                              ease: DRAWER_EASE,
                           }}
                           className="px-6 py-5 border-t border-border/60 bg-background/95 flex flex-col gap-4">
                           <div className="flex items-center gap-2">
                              <ModeToggle onToggle={closeMenu} />

                              <button
                                 type="button"
                                 onClick={handleOpenSearch}
                                 className="flex-1 h-9 px-3 inline-flex items-center justify-between rounded-md border border-border bg-card text-xs text-muted-foreground hover:text-foreground hover:bg-accent transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.97]">
                                 <span className="inline-flex items-center gap-2">
                                    <Search className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Search</span>
                                 </span>
                                 <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-border bg-background text-muted-foreground">
                                    ⌘K
                                 </kbd>
                              </button>

                              <Link
                                 href="/contact"
                                 onClick={closeMenu}
                                 className="h-9 px-4 inline-flex items-center justify-center rounded-md text-xs font-medium tracking-wide bg-primary text-primary-foreground hover:bg-primary/90 transition-[color,background-color,transform] duration-150 ease-out active:scale-[0.97]">
                                 Contact
                              </Link>
                           </div>

                           <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                              <span>Cebu, PH</span>
                              <span>Available for select work</span>
                           </div>
                        </motion.div>
                     </motion.div>
                  )}
               </AnimatePresence>,
               document.body
            )}
      </div>
   );
}
