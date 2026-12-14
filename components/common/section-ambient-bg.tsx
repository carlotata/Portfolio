import type { CSSProperties } from "react";

export type SectionAmbientVariant = "dot-grid" | "hairline-grid" | "radial-glow";

interface SectionAmbientBgProps {
   variant?: SectionAmbientVariant;
   className?: string;
}

const NOISE_DATA_URI =
   "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const PRIMARY_LAYER_STYLES: Record<SectionAmbientVariant, CSSProperties> = {
   "dot-grid": {
      backgroundImage:
         "conic-gradient(at 1.5px 1.5px, transparent 270deg, var(--foreground) 0)",
      backgroundSize: "24px 24px",
      opacity: 0.055,
      maskImage:
         "radial-gradient(ellipse 80% 62% at 50% 0%, black 28%, transparent 100%)",
      WebkitMaskImage:
         "radial-gradient(ellipse 80% 62% at 50% 0%, black 28%, transparent 100%)",
   },
   "hairline-grid": {
      backgroundImage:
         "linear-gradient(to right, var(--foreground) 1px, transparent 1px), linear-gradient(to bottom, var(--foreground) 1px, transparent 1px)",
      backgroundSize: "48px 48px",
      opacity: 0.042,
      maskImage:
         "radial-gradient(ellipse 85% 65% at 50% 0%, black 22%, transparent 100%)",
      WebkitMaskImage:
         "radial-gradient(ellipse 85% 65% at 50% 0%, black 22%, transparent 100%)",
   },
   "radial-glow": {
      backgroundImage:
         "radial-gradient(ellipse 70% 52% at 50% -4%, var(--foreground) 0%, transparent 72%)",
      opacity: 0.048,
      maskImage:
         "radial-gradient(ellipse 84% 72% at 50% 0%, black 35%, transparent 100%)",
      WebkitMaskImage:
         "radial-gradient(ellipse 84% 72% at 50% 0%, black 35%, transparent 100%)",
   },
};

const SECONDARY_LAYER_STYLES: Partial<Record<SectionAmbientVariant, CSSProperties>> = {
   "hairline-grid": {
      backgroundImage:
         "radial-gradient(ellipse 60% 45% at 50% 0%, var(--foreground) 0%, transparent 75%)",
      opacity: 0.035,
   },
   "radial-glow": {
      backgroundImage: NOISE_DATA_URI,
      backgroundSize: "180px 180px",
      opacity: 0.035,
      maskImage:
         "radial-gradient(ellipse 90% 80% at 50% 10%, black 40%, transparent 100%)",
      WebkitMaskImage:
         "radial-gradient(ellipse 90% 80% at 50% 10%, black 40%, transparent 100%)",
   },
};

export function SectionAmbientBg({
   variant = "dot-grid",
   className = "",
}: SectionAmbientBgProps) {
   const secondaryStyle = SECONDARY_LAYER_STYLES[variant];

   return (
      <div
         aria-hidden="true"
         className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`.trim()}>
         <div
            style={PRIMARY_LAYER_STYLES[variant]}
            className="absolute inset-0"
         />
         {secondaryStyle && (
            <div style={secondaryStyle} className="absolute inset-0" />
         )}
      </div>
   );
}
