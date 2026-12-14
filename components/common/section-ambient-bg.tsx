import type { CSSProperties } from "react";

export type SectionAmbientVariant = "dot-grid" | "hairline-grid" | "radial-glow";

interface SectionAmbientBgProps {
   variant?: SectionAmbientVariant;
   className?: string;
}

const VARIANT_STYLES: Record<SectionAmbientVariant, CSSProperties> = {
   "dot-grid": {
      backgroundImage:
         "radial-gradient(circle, var(--foreground) 1px, transparent 1px)",
      backgroundSize: "24px 24px",
      opacity: 0.055,
      maskImage:
         "radial-gradient(ellipse 80% 60% at 50% 0%, black 25%, transparent 100%)",
      WebkitMaskImage:
         "radial-gradient(ellipse 80% 60% at 50% 0%, black 25%, transparent 100%)",
   },
   "hairline-grid": {
      backgroundImage:
         "linear-gradient(to right, var(--foreground) 1px, transparent 1px), linear-gradient(to bottom, var(--foreground) 1px, transparent 1px)",
      backgroundSize: "48px 48px",
      opacity: 0.04,
      maskImage:
         "radial-gradient(ellipse 85% 65% at 50% 0%, black 20%, transparent 100%)",
      WebkitMaskImage:
         "radial-gradient(ellipse 85% 65% at 50% 0%, black 20%, transparent 100%)",
   },
   "radial-glow": {
      backgroundImage:
         "radial-gradient(ellipse 65% 50% at 50% 0%, var(--foreground) 0%, transparent 70%)",
      opacity: 0.045,
      maskImage:
         "radial-gradient(ellipse 80% 70% at 50% 0%, black 35%, transparent 100%)",
      WebkitMaskImage:
         "radial-gradient(ellipse 80% 70% at 50% 0%, black 35%, transparent 100%)",
   },
};

export function SectionAmbientBg({
   variant = "dot-grid",
   className = "",
}: SectionAmbientBgProps) {
   return (
      <div
         aria-hidden="true"
         style={VARIANT_STYLES[variant]}
         className={`pointer-events-none absolute inset-0 -z-10 ${className}`.trim()}
      />
   );
}
