"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/constants/project";

interface CaseStudyOverlayProps {
   project: Project | null;
   totalCount: number;
   prevProject: Project | null;
   nextProject: Project | null;
   onClose: () => void;
   onSelectProject: (slug: string) => void;
   onOpenLightbox: (src: string, title: string) => void;
}

export function CaseStudyOverlay({
   project,
   totalCount,
   prevProject,
   nextProject,
   onClose,
   onSelectProject,
   onOpenLightbox,
}: CaseStudyOverlayProps) {
   const overlayRef = useRef<HTMLDivElement | null>(null);
   const [shotIdx, setShotIdx] = useState(0);

   useEffect(() => {
      if (project && overlayRef.current) {
         overlayRef.current.scrollTop = 0;
      }
   }, [project]);

   const isOpen = Boolean(project);
   const gallery = project?.images?.length
      ? project.images
      : project
        ? [project.image]
        : [];
   const safeIdx = shotIdx < gallery.length ? shotIdx : 0;
   const activeShot = gallery[safeIdx] ?? project?.image ?? "";

   return (
      <div
         ref={overlayRef}
         className={`case-overlay${isOpen ? " open" : ""}`}
         aria-hidden={!isOpen}>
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

               <div className="proj-actions" style={{ marginBottom: 22 }}>
                  {project.liveLink && (
                     <a
                        href={project.liveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn primary">
                        Visit Live Site ↗
                     </a>
                  )}
                  <a
                     href={project.link}
                     target="_blank"
                     rel="noopener noreferrer"
                     className="btn">
                     View Repository ↗
                  </a>
               </div>

               <div>
                  {project.group === "live" && project.domain ? (
                     <>
                        <div
                           className="proj-shot"
                           style={{ maxWidth: 740 }}
                           onClick={() =>
                              onOpenLightbox(
                                 activeShot,
                                 `${project.title} · ${project.domain}`,
                              )
                           }>
                           <div className="proj-shot-bar">
                              <span>{project.domain}</span>
                              <span>
                                 {gallery.length > 1
                                    ? `${safeIdx + 1} / ${gallery.length} · click to zoom`
                                    : "click to zoom"}
                              </span>
                           </div>
                           {/* eslint-disable-next-line @next/next/no-img-element */}
                           <img
                              src={activeShot}
                              alt={`${project.title} live capture ${safeIdx + 1}`}
                           />
                        </div>
                        {gallery.length > 1 && (
                           <div
                              style={{
                                 display: "flex",
                                 gap: 8,
                                 marginTop: 10,
                                 flexWrap: "wrap",
                              }}>
                              {gallery.map((src, i) => (
                                 <button
                                    key={src}
                                    type="button"
                                    className={`btn${safeIdx === i ? " primary" : ""}`}
                                    style={{ height: 28, padding: "0 10px" }}
                                    onClick={() => setShotIdx(i)}>
                                    View 0{i + 1}
                                 </button>
                              ))}
                           </div>
                        )}
                     </>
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
                        onClick={() => {
                           setShotIdx(0);
                           onSelectProject(prevProject.slug);
                        }}>
                        ← {prevProject.title.split(" — ")[0]}
                     </button>
                  )}
                  {nextProject && (
                     <button
                        type="button"
                        className="btn"
                        onClick={() => {
                           setShotIdx(0);
                           onSelectProject(nextProject.slug);
                        }}>
                        {nextProject.title.split(" — ")[0]} →
                     </button>
                  )}
               </div>
            </div>
         )}
      </div>
   );
}
