import { ProjectLayout } from "@/components/features/projects/projectlayout";
import { SectionAmbientBg } from "@/components/common/section-ambient-bg";

export default function ProjectPage() {
   return (
      <div className="relative isolate">
         <SectionAmbientBg variant="hairline-grid" />
         <ProjectLayout />
      </div>
   );
}
