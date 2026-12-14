"use client";

import { Mail, Phone, Instagram, Github, ArrowUpRight } from "lucide-react";

const socials = [
   {
      label: "Email",
      value: "avisojohn040@gmail.com",
      href: "mailto:avisojohn040@gmail.com",
      icon: Mail,
      external: false,
   },
   {
      label: "Phone",
      value: "+63 9762642154",
      href: "tel:+639762642154",
      icon: Phone,
      external: false,
   },
   {
      label: "Instagram",
      value: "instagram.com/jcarl_012",
      href: "https://instagram.com/jcarl_012",
      icon: Instagram,
      external: true,
   },
   {
      label: "GitHub",
      value: "github.com/carlotata",
      href: "https://github.com/carlotata",
      icon: Github,
      external: true,
   },
];

export function SocialSection() {
   return (
      <section className="py-12 md:py-16 max-w-5xl mx-auto px-6 md:px-10 w-full">
         <div className="flex items-center gap-3 mb-8">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-foreground">
               Contact Me
            </span>
            <div className="flex-1 h-px bg-border" />
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
               03
            </span>
         </div>

         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {socials.map(({ label, value, href, icon: Icon, external }) => (
               <a
                  key={label}
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className="group flex items-center justify-between gap-4 bg-card border border-border rounded-xl p-5 hover:border-foreground/30 transition-colors duration-200 active:scale-[0.97]">
                  <div className="flex items-center gap-4 min-w-0">
                     <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary/50 text-foreground">
                        <Icon className="w-4 h-4" />
                     </div>
                     <div className="min-w-0">
                        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                           {label}
                        </p>
                        <p className="text-sm font-medium text-foreground truncate mt-0.5">
                           {value}
                        </p>
                     </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 shrink-0 text-muted-foreground group-hover:text-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
               </a>
            ))}
         </div>
      </section>
   );
}
