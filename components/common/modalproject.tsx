"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Project } from "@/constants/project";
import { ChevronLeft, ChevronRight, ExternalLink, Github, Globe, X } from "lucide-react";

interface ProjectModalProps {
   project: Project | null;
   onClose: () => void;
}

const EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

const isGithubLink = (url: string) => url.toLowerCase().includes("github.com");
const isFigmaLink = (url: string) => url.toLowerCase().includes("figma.com");

function getPrimaryIcon(url: string) {
   if (isGithubLink(url)) return <Github className="h-4 w-4" />;
   if (isFigmaLink(url)) return <ExternalLink className="h-4 w-4" />;
   return <Globe className="h-4 w-4" />;
}

function getPrimaryLabel(url: string) {
   if (isGithubLink(url)) return "View on GitHub";
   if (isFigmaLink(url)) return "Open in Figma";
   return "Visit Site";
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
   const [activeIdx, setActiveIdx] = useState(0);
   const gallery = project
      ? project.images && project.images.length > 0
         ? project.images
         : [project.image]
      : [];
   const safeIdx = gallery.length > 0 ? activeIdx % gallery.length : 0;

   useEffect(() => {
      if (!project) return;
      const handleKeyDown = (event: KeyboardEvent) => {
         if (event.key === "Escape") onClose();
         if (gallery.length > 1 && event.key === "ArrowRight") {
            setActiveIdx((i) => (i + 1) % gallery.length);
         }
         if (gallery.length > 1 && event.key === "ArrowLeft") {
            setActiveIdx((i) => (i - 1 + gallery.length) % gallery.length);
         }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
   }, [project, onClose, gallery.length]);

   return (
      <AnimatePresence>
         {project && (
            <motion.div
               className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               transition={{ duration: 0.2, ease: EASE }}
               onClick={onClose}>
               <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="project-modal-title"
                  className="w-full max-w-2xl overflow-hidden rounded-lg border border-border bg-card text-foreground"
                  initial={{ scale: 0.96, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.96, opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  onClick={(e) => e.stopPropagation()}>
                  <div className="relative aspect-video w-full overflow-hidden border-b border-border bg-secondary">
                     <img
                        src={gallery[safeIdx] ?? project.image}
                        alt={`${project.title} screenshot ${safeIdx + 1}`}
                        className="h-full w-full object-cover"
                     />

                     {gallery.length > 1 && (
                        <>
                           <button
                              type="button"
                              onClick={() =>
                                 setActiveIdx(
                                    (i) =>
                                       (i - 1 + gallery.length) %
                                       gallery.length,
                                 )
                              }
                              aria-label="Previous screenshot"
                              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background/90 text-foreground cursor-pointer transition-colors duration-150 hover:bg-secondary active:scale-[0.97]">
                              <ChevronLeft className="h-4 w-4" />
                           </button>
                           <button
                              type="button"
                              onClick={() =>
                                 setActiveIdx((i) => (i + 1) % gallery.length)
                              }
                              aria-label="Next screenshot"
                              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background/90 text-foreground cursor-pointer transition-colors duration-150 hover:bg-secondary active:scale-[0.97]">
                              <ChevronRight className="h-4 w-4" />
                           </button>
                           <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full border border-border bg-background/90 px-2.5 py-1">
                              {gallery.map((_, idx) => (
                                 <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setActiveIdx(idx)}
                                    aria-label={`View screenshot ${idx + 1}`}
                                    className={`h-1.5 rounded-full transition-[width,background-color] duration-150 cursor-pointer ${
                                       idx === safeIdx
                                          ? "w-4 bg-foreground"
                                          : "w-1.5 bg-muted-foreground/40 hover:bg-muted-foreground"
                                    }`}
                                 />
                              ))}
                           </div>
                        </>
                     )}

                     <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close project details"
                        className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background/90 text-foreground cursor-pointer transition-colors transition-transform duration-200 hover:bg-secondary active:scale-[0.97]">
                        <X className="h-4 w-4" />
                     </button>
                  </div>

                  <div className="p-6 flex flex-col gap-5">
                     <div>
                        <span className="inline-block font-mono text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">
                           {project.category}
                        </span>
                        <h2
                           id="project-modal-title"
                           className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground leading-tight">
                           {project.title}
                        </h2>
                     </div>

                     <p className="text-sm text-muted-foreground leading-relaxed">
                        {project.description}
                     </p>

                     <div className="flex flex-col gap-2">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                           Tech Stack
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                           {project.tech.map((tech) => (
                              <span
                                 key={tech}
                                 className="rounded border border-border bg-secondary px-2.5 py-1 font-mono text-xs text-muted-foreground">
                                 {tech}
                              </span>
                           ))}
                        </div>
                     </div>

                     <div className="flex flex-wrap gap-3 pt-2 border-t border-border">
                        <a
                           href={project.link}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-md border border-foreground bg-foreground text-background px-4 py-2 text-sm font-medium transition-colors transition-transform duration-200 hover:bg-foreground/90 active:scale-[0.97]">
                           {getPrimaryIcon(project.link)}
                           <span>{getPrimaryLabel(project.link)}</span>
                        </a>

                        {project.liveLink && (
                           <a
                              href={project.liveLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-md border border-border bg-card text-foreground px-4 py-2 text-sm font-medium transition-colors transition-transform duration-200 hover:bg-secondary active:scale-[0.97]">
                              <Globe className="h-4 w-4" />
                              <span>View Live</span>
                           </a>
                        )}
                     </div>
                  </div>
               </motion.div>
            </motion.div>
         )}
      </AnimatePresence>
   );
}
