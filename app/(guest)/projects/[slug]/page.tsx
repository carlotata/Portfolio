import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { projects } from "@/constants/project";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
   return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
   const { slug } = await params;
   const project = projects.find((p) => p.slug === slug);
   if (!project) return {};
   return {
      title: `${project.title} | John Carl Aviso`,
      description: project.tagline,
      openGraph: { title: project.title, description: project.tagline, images: [project.image] },
   };
}

export default async function ProjectDetailPage({ params }: Props) {
   const { slug } = await params;
   const project = projects.find((p) => p.slug === slug);
   if (!project) notFound();

   const images = project.images?.length ? project.images : [project.image];
   const sections = [
      { label: "Problem", body: project.problem },
      { label: "Solution", body: project.solution },
   ];

   return (
      <main className="max-w-5xl mx-auto px-6 md:px-10 pt-28 pb-20">
         <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" />
            All Projects
         </Link>

         <p className="mt-8 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {project.num} / {project.category}
         </p>
         <h1 className="mt-1 text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            {project.title}
         </h1>
         <p className="mt-3 max-w-2xl text-muted-foreground">{project.description}</p>

         <div className="mt-6 flex flex-wrap gap-2.5">
            {project.liveLink && (
               <a
                  href={project.liveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-background transition-opacity hover:opacity-90 active:scale-[0.97]">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Live Demo
               </a>
            )}
            <a
               href={project.link}
               target="_blank"
               rel="noopener noreferrer"
               className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:border-foreground/40 active:scale-[0.97]">
               {project.link.includes("figma.com") ? "Figma" : "Source"}
            </a>
         </div>

         <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {images.map((src) => (
               // eslint-disable-next-line @next/next/no-img-element
               <img
                  key={src}
                  src={src}
                  alt={`${project.title} screenshot`}
                  loading="lazy"
                  className="w-full rounded-xl border border-border bg-secondary object-contain"
               />
            ))}
         </div>

         <div className="mt-12 grid gap-8 sm:grid-cols-2">
            {sections.map((s) => (
               <section key={s.label}>
                  <h2 className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                     {s.label}
                  </h2>
                  <p className="mt-2 text-foreground">{s.body}</p>
               </section>
            ))}
         </div>

         <div className="mt-10 flex flex-wrap gap-2">
            {project.tech.map((t) => (
               <span
                  key={t}
                  className="rounded-md border border-border bg-secondary px-2.5 py-1 font-mono text-[11px] text-foreground">
                  {t}
               </span>
            ))}
         </div>
      </main>
   );
}
