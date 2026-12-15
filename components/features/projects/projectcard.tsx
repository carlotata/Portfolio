"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
   Card,
   CardContent,
   CardDescription,
   CardFooter,
   CardHeader,
   CardTitle,
} from "@/components/ui/card";

export interface Project {
   id: number;
   title: string;
   category: string;
   description: string;
   image: string;
   tech: string[];
   link: string;
}

interface ProjectCardProps {
   project: Project;
   onClick?: () => void;
}

export function ProjectCard({ project, onClick }: ProjectCardProps) {
   const imgRef = useRef<HTMLImageElement | null>(null);
   const [imgLoaded, setImgLoaded] = useState(false);

   useEffect(() => {
      if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
         const id = requestAnimationFrame(() => setImgLoaded(true));
         return () => cancelAnimationFrame(id);
      }
   }, [project.image]);

   return (
      <Card
         className="group relative flex flex-col w-full h-full overflow-hidden rounded-xl border border-border bg-card shadow-none cursor-pointer transition-colors duration-200 ease-out [@media(hover:hover)]:hover:border-foreground/35 active:scale-[0.97] py-0 gap-0"
         onClick={onClick}>
         <div className="relative w-full aspect-4/3 overflow-hidden bg-secondary border-b border-border">
            <div className="absolute top-3 left-3 z-10">
               <Badge
                  variant="secondary"
                  className="font-mono text-[10px] uppercase tracking-wider bg-background/90 text-foreground border border-border rounded-md px-2 py-0.5">
                  {project.category}
               </Badge>
            </div>

            {!imgLoaded && (
               <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-secondary animate-pulse motion-reduce:animate-none"
               />
            )}

            <img
               ref={imgRef}
               src={project.image}
               alt={`Screenshot of ${project.title}`}
               loading="eager"
               decoding="async"
               onLoad={() => setImgLoaded(true)}
               onError={() => setImgLoaded(true)}
               className={`w-full h-full object-cover transition-opacity duration-200 ease-out ${
                  imgLoaded ? "opacity-100" : "opacity-0"
               }`}
            />
         </div>

         <CardHeader className="p-5 pb-3 gap-1.5">
            <CardTitle className="text-base font-semibold tracking-tight text-foreground line-clamp-1">
               {project.title}
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground line-clamp-2 min-h-10 leading-relaxed">
               {project.description}
            </CardDescription>
         </CardHeader>

         {project.tech && project.tech.length > 0 && (
            <CardContent className="mt-auto px-5 pb-4">
               <div className="flex flex-wrap gap-1.5">
                  {project.tech.slice(0, 3).map((tech, i) => (
                     <Badge
                        key={i}
                        variant="outline"
                        className="font-mono text-[11px] font-normal px-2 py-0.5 rounded-md border-border text-muted-foreground">
                        {tech}
                     </Badge>
                  ))}
                  {project.tech.length > 3 && (
                     <Badge
                        variant="outline"
                        className="font-mono text-[11px] font-normal px-2 py-0.5 rounded-md border-border text-muted-foreground">
                        +{project.tech.length - 3}
                     </Badge>
                  )}
               </div>
            </CardContent>
         )}

         <CardFooter className="px-5 py-3.5 border-t border-border flex items-center justify-between text-xs font-mono uppercase tracking-wider text-muted-foreground [@media(hover:hover)]:group-hover:text-foreground transition-colors duration-200 ease-out">
            <span className="relative after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-foreground after:transition-transform after:duration-200 after:ease-out [@media(hover:hover)]:group-hover:after:scale-x-100">
               View Details
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:-translate-y-0.5 [@media(hover:hover)]:group-hover:translate-x-0.5" />
         </CardFooter>
      </Card>
   );
}
