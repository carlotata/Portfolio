import Mainlayout from "@/components/features/homepage/mainlayout";
import { TechStackMosaic } from "@/components/features/homepage/techstack-mosaic";
import { ProjectShowcase } from "@/components/common/projectshowcase";

export default function HomePage() {
   return (
      <div id="top" className="bg-background text-foreground">
         <Mainlayout />
         <div
            aria-hidden="true"
            className="mx-auto max-w-5xl px-6 md:px-10">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
         </div>
         <TechStackMosaic />
         <div
            aria-hidden="true"
            className="mx-auto max-w-5xl px-6 md:px-10">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
         </div>
         <ProjectShowcase />
      </div>
   );
}
