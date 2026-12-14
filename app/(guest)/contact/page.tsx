import { ContactSection } from "@/components/common/contactsection";
import { SocialSection } from "@/components/features/contact/socialsection";
import { Location } from "@/components/features/contact/location";
import { SectionAmbientBg } from "@/components/common/section-ambient-bg";

export default function ContactPage() {
   return (
      <div className="relative isolate">
         <SectionAmbientBg variant="radial-glow" />
         <ContactSection />
         <SocialSection />
         <Location />
      </div>
   );
}
