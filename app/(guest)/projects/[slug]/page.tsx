import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SpatialPortfolio } from "@/components/features/spatial/spatial-portfolio";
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
   if (!projects.some((p) => p.slug === slug)) notFound();
   return <SpatialPortfolio initialStop={1} initialCaseSlug={slug} />;
}
