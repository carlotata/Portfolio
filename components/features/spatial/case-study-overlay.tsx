"use client";

import { useEffect, useRef } from "react";
import type { Project } from "@/constants/project";

interface CaseStudyOverlayProps {
   project: Project | null;
   totalCount: number;
   prevProject: Project | null;
   nextProject: Project | null;
   onClose: () => void;
   onSelectProject: (slug: string) => void;
   onOpenLightbox: (src: string, title: string) => void;
   onOverlayScroll?: (scrollTop: number, delta: number) => void;
}

export function CaseStudyOverlay({
   project,
   totalCount,
   prevProject,
   nextProject,
   onClose,
   onSelectProject,
   onOpenLightbox,
   onOverlayScroll,
}: CaseStudyOverlayProps) {
   const overlayRef = useRef<HTMLDivElement | null>(null);
   const lastScrollTopRef = useRef(0);

   useEffect(() => {
      if (project && overlayRef.current) {
         lastScrollTopRef.current = 0;
         overlayRef.current.scrollTo({ top: 0, behavior: "smooth" });
      }
   }, [project]);

   const isOpen = Boolean(project);
   const mobileShot =
      project?.images && project.images.length > 1 ? project.images[1] : null;

   return (
      <div
         ref={overlayRef}
         className={`case-overlay${isOpen ? " open" : ""}`}
         aria-hidden={!isOpen}
         onScroll={(e) => {
            if (!onOverlayScroll) return;
            const top = e.currentTarget.scrollTop;
            const delta = top - lastScrollTopRef.current;
            lastScrollTopRef.current = top;
            onOverlayScroll(top, delta);
         }}>
         {project && (
            <div className="case-inner">
               <div className="case-bar">
                  <button type="button" className="btn" onClick={onClose}>
                     ← Back to work
                  </button>
                  <span className="micro">
                     {project.num} / 0{totalCount}
                  </span>
               </div>

               <div className="micro">
                  {project.domain
                     ? `${project.badge} · ${project.domain}`
                     : `${project.badge} · github.com/carlotata`}
               </div>
               <h2 className="case-title">{project.title}</h2>
               <p className="case-lead">{project.tagline}</p>

               {project.liveLink && (
                  <div className="proj-actions" style={{ marginBottom: 22 }}>
                     <a
                        href={project.liveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn primary">
                        Visit Live Site ↗
                     </a>
                  </div>
               )}

               <div>
                  {project.group === "live" && project.domain ? (
                     <div
                        className="proj-shot"
                        style={{ maxWidth: 740 }}
                        onClick={() =>
                           onOpenLightbox(
                              project.image,
                              `${project.title} · ${project.domain}`,
                           )
                        }>
                        <div className="proj-shot-bar">
                           <span>{project.domain}</span>
                           <span>
                              {mobileShot
                                 ? "desktop + mobile · zoom"
                                 : "click to zoom"}
                           </span>
                        </div>
                        <div className="proj-shot-stage">
                           <div className="laptop-mockup">
                              <div className="laptop-lid">
                                 <div className="laptop-cam" aria-hidden="true" />
                                 <div className="laptop-screen">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                       src={project.image}
                                       alt={`${project.title} desktop capture`}
                                    />
                                 </div>
                              </div>
                              <div className="laptop-base" aria-hidden="true">
                                 <div className="laptop-lip" />
                              </div>
                           </div>
                           {mobileShot && (
                              <div className="phone-overlay" aria-hidden="true">
                                 <div className="phone-notch" />
                                 <div className="phone-screen">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                       src={mobileShot}
                                       alt={`${project.title} mobile capture`}
                                    />
                                 </div>
                                 <div className="phone-home-bar" />
                              </div>
                           )}
                        </div>
                     </div>
                  ) : (
                     project.repoMeta && (
                        <div className="repo-spec" style={{ maxWidth: 740 }}>
                           <div>
                              <div className="spec-k">Architecture</div>
                              <div className="spec-v">
                                 {project.repoMeta.arch}
                              </div>
                           </div>
                           <div>
                              <div className="spec-k">Engine</div>
                              <div className="spec-v">
                                 {project.repoMeta.db}
                              </div>
                           </div>
                           <div>
                              <div className="spec-k">Type</div>
                              <div className="spec-v">
                                 {project.repoMeta.type}
                              </div>
                           </div>
                        </div>
                     )
                  )}
               </div>

               <div className="case-cols">
                  <div>
                     <h3>The Problem</h3>
                     <p>{project.problem}</p>
                  </div>
                  <div>
                     <h3>What I Shipped</h3>
                     <p>{project.solution}</p>
                  </div>
               </div>

               <div>
                  <div className="micro" style={{ marginBottom: 10 }}>
                     Stack
                  </div>
                  <div className="stack-grid">
                     {project.tech.map((tech) => (
                        <span
                           key={tech}
                           className="stack-btn"
                           style={{ cursor: "default" }}>
                           {tech}
                        </span>
                     ))}
                  </div>
               </div>

               <div className="case-pager">
                  {prevProject && (
                     <button
                        type="button"
                        className="btn"
                        onClick={() => onSelectProject(prevProject.slug)}>
                        ← {prevProject.title.split(" — ")[0]}
                     </button>
                  )}
                  {nextProject && (
                     <button
                        type="button"
                        className="btn"
                        onClick={() => onSelectProject(nextProject.slug)}>
                        {nextProject.title.split(" — ")[0]} →
                     </button>
                  )}
               </div>
            </div>
         )}
      </div>
   );
}
