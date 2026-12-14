"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
   BookOpen,
   Check,
   Copy,
   CornerDownLeft,
   Download,
   FolderKanban,
   Home,
   Mail,
   Moon,
   Search,
   Sparkles,
   Sun,
   User,
} from "lucide-react";

type CommandGroup = "Navigation" | "Actions";

interface CommandItem {
   id: string;
   label: string;
   group: CommandGroup;
   keywords: string;
   icon: React.ComponentType<{ size?: number; className?: string }>;
   shortcut?: string;
   onSelect: () => void;
}

const EMAIL = "avisojohn040@gmail.com";

export function CommandPalette() {
   const [open, setOpen] = useState(false);
   const [query, setQuery] = useState("");
   const [activeIndex, setActiveIndex] = useState(0);
   const [copied, setCopied] = useState(false);
   const inputRef = useRef<HTMLInputElement>(null);
   const router = useRouter();
   const { resolvedTheme, setTheme } = useTheme();

   useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
         if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            setOpen((prev) => {
               const next = !prev;
               if (next) {
                  setQuery("");
                  setActiveIndex(0);
               }
               return next;
            });
         }
      };

      const handleOpenEvent = () => {
         setQuery("");
         setActiveIndex(0);
         setOpen(true);
      };

      window.addEventListener("keydown", handleKeyDown);
      window.addEventListener("open-command-palette", handleOpenEvent);
      return () => {
         window.removeEventListener("keydown", handleKeyDown);
         window.removeEventListener("open-command-palette", handleOpenEvent);
      };
   }, []);

   useEffect(() => {
      if (open) {
         inputRef.current?.focus();
      }
   }, [open]);

   const items = useMemo<CommandItem[]>(() => {
      const navigate = (href: string) => {
         setOpen(false);
         router.push(href);
      };

      return [
         {
            id: "nav-home",
            label: "Home",
            group: "Navigation",
            keywords: "home index start landing",
            icon: Home,
            onSelect: () => navigate("/"),
         },
         {
            id: "nav-about",
            label: "About",
            group: "Navigation",
            keywords: "about me bio background experience",
            icon: User,
            onSelect: () => navigate("/about"),
         },
         {
            id: "nav-projects",
            label: "Projects",
            group: "Navigation",
            keywords: "projects work portfolio case studies",
            icon: FolderKanban,
            onSelect: () => navigate("/projects"),
         },
         {
            id: "nav-blog",
            label: "Blog",
            group: "Navigation",
            keywords: "blog posts articles writing",
            icon: BookOpen,
            onSelect: () => navigate("/blog"),
         },
         {
            id: "nav-contact",
            label: "Contact",
            group: "Navigation",
            keywords: "contact email message reach out",
            icon: Mail,
            onSelect: () => navigate("/contact"),
         },
         {
            id: "action-theme",
            label:
               resolvedTheme === "dark"
                  ? "Switch to Light Theme"
                  : "Switch to Dark Theme",
            group: "Actions",
            keywords: "toggle theme dark light mode appearance",
            icon: resolvedTheme === "dark" ? Sun : Moon,
            onSelect: () => {
               setTheme(resolvedTheme === "dark" ? "light" : "dark");
               setOpen(false);
            },
         },
         {
            id: "action-copy-email",
            label: copied ? "Copied Email!" : `Copy Email (${EMAIL})`,
            group: "Actions",
            keywords: "copy email mail address avisojohn040",
            icon: copied ? Check : Copy,
            onSelect: () => {
               void navigator.clipboard?.writeText(EMAIL);
               setCopied(true);
               window.setTimeout(() => {
                  setCopied(false);
                  setOpen(false);
               }, 700);
            },
         },
         {
            id: "action-download-cv",
            label: "Download CV",
            group: "Actions",
            keywords: "download cv resume pdf curriculum vitae",
            icon: Download,
            onSelect: () => {
               const link = document.createElement("a");
               link.href = "/additionals/Resume-CarlAviso.pdf";
               link.download = "Resume-CarlAviso.pdf";
               document.body.appendChild(link);
               link.click();
               document.body.removeChild(link);
               setOpen(false);
            },
         },
         {
            id: "action-ai-chat",
            label: "Ask AI Assistant",
            group: "Actions",
            keywords: "ask ai assistant chat bot help",
            icon: Sparkles,
            onSelect: () => {
               setOpen(false);
               window.dispatchEvent(new Event("open-ai-chat"));
            },
         },
      ];
   }, [copied, resolvedTheme, router, setTheme]);

   const filteredItems = useMemo(() => {
      const q = query.trim().toLowerCase();
      if (!q) return items;
      return items.filter(
         (item) =>
            item.label.toLowerCase().includes(q) ||
            item.keywords.toLowerCase().includes(q) ||
            item.group.toLowerCase().includes(q)
      );
   }, [items, query]);

   const safeActiveIndex =
      filteredItems.length === 0
         ? 0
         : Math.min(activeIndex, filteredItems.length - 1);

   if (!open) return null;

   const grouped: { group: CommandGroup; entries: { item: CommandItem; index: number }[] }[] = [];
   filteredItems.forEach((item, index) => {
      const existing = grouped.find((g) => g.group === item.group);
      if (existing) {
         existing.entries.push({ item, index });
      } else {
         grouped.push({ group: item.group, entries: [{ item, index }] });
      }
   });

   const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Escape") {
         e.preventDefault();
         setOpen(false);
         return;
      }
      if (e.key === "ArrowDown") {
         e.preventDefault();
         if (filteredItems.length > 0) {
            setActiveIndex((prev) => (prev + 1) % filteredItems.length);
         }
         return;
      }
      if (e.key === "ArrowUp") {
         e.preventDefault();
         if (filteredItems.length > 0) {
            setActiveIndex(
               (prev) => (prev - 1 + filteredItems.length) % filteredItems.length
            );
         }
         return;
      }
      if (e.key === "Enter") {
         e.preventDefault();
         const target = filteredItems[safeActiveIndex];
         if (target) {
            target.onSelect();
         }
      }
   };

   return (
      <div
         className="fixed inset-0 z-50 bg-background/60 backdrop-blur-[2px] flex items-start justify-center pt-[18vh] px-4"
         onClick={() => setOpen(false)}
         role="dialog"
         aria-modal="true"
         aria-label="Command palette">
         <div
            className="bg-card border border-border rounded-xl max-w-lg w-full shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2.5 px-3.5 h-12 border-b border-border">
               <Search size={15} className="text-muted-foreground shrink-0" />
               <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                     setQuery(e.target.value);
                     setActiveIndex(0);
                  }}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Type a command or search..."
                  className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  aria-label="Search commands"
               />
               <kbd className="font-mono text-[10px] text-muted-foreground border border-border rounded px-1.5 py-0.5 shrink-0">
                  ESC
               </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-1.5">
               {filteredItems.length === 0 ? (
                  <p className="py-8 text-center text-xs font-mono text-muted-foreground">
                     No matching commands.
                  </p>
               ) : (
                  grouped.map(({ group, entries }) => (
                     <div key={group} className="mb-1.5 last:mb-0">
                        <div className="px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                           {group}
                        </div>
                        <ul role="listbox">
                           {entries.map(({ item, index }) => {
                              const Icon = item.icon;
                              const isActive = index === safeActiveIndex;
                              return (
                                 <li key={item.id} role="option" aria-selected={isActive}>
                                    <button
                                       type="button"
                                       onMouseEnter={() => setActiveIndex(index)}
                                       onClick={item.onSelect}
                                       className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-sm text-left transition-colors duration-100 ${
                                          isActive
                                             ? "bg-secondary text-foreground"
                                             : "text-muted-foreground hover:text-foreground"
                                       }`}>
                                       <span className="flex items-center gap-2.5 min-w-0">
                                          <Icon size={15} className="shrink-0" />
                                          <span className="truncate">{item.label}</span>
                                       </span>
                                       {isActive && (
                                          <CornerDownLeft
                                             size={13}
                                             className="text-muted-foreground shrink-0"
                                          />
                                       )}
                                    </button>
                                 </li>
                              );
                           })}
                        </ul>
                     </div>
                  ))
               )}
            </div>

            <div className="flex items-center justify-between px-3.5 py-2 border-t border-border font-mono text-[10px] text-muted-foreground">
               <span>↑↓ navigate · ↵ select</span>
               <span>⌘K to toggle</span>
            </div>
         </div>
      </div>
   );
}
