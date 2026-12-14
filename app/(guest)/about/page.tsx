import { EducationExperience } from "@/components/features/about/educ-exp";
import { TechStack } from "@/components/features/about/techstack";
import { GithubContributions } from "@/components/features/about/github-contributions";
import { Welcome } from "@/components/features/about/welcome";
import { ContactSection } from "@/components/common/contactsection";
import { SectionAmbientBg } from "@/components/common/section-ambient-bg";

export default function AboutPage() {
   return (
      <div className="relative isolate bg-background text-foreground">
         <SectionAmbientBg variant="dot-grid" />
         <Welcome />
         <EducationExperience />
         <TechStack />
         <GithubContributions />
         <ContactSection />
      </div>
   );
}
