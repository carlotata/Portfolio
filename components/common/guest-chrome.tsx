"use client";

import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import Navbar from "@/components/common/header-nav";
import Footer from "@/components/common/footer";
import ChatWidget from "@/components/ui/aichatwidget";
import { CommandPalette } from "@/components/common/command-palette";
import { OnboardingPreloader } from "@/components/common/onboarding-preloader";

interface GuestChromeProps {
   children: React.ReactNode;
}

const WIPE_EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

export function GuestChrome({ children }: GuestChromeProps) {
   const pathname = usePathname();
   const prefersReducedMotion = useReducedMotion();
   const isImmersiveProjects = pathname === "/projects" || pathname.startsWith("/projects/");

   return (
      <div className="min-h-screen flex flex-col bg-background text-foreground antialiased">
         <OnboardingPreloader />
         <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:border focus:border-foreground focus:bg-background focus:px-3.5 focus:py-2 focus:text-xs focus:font-mono focus:uppercase focus:tracking-wider focus:text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/30">
            Skip to main content
         </a>
         {!isImmersiveProjects && <Navbar />}
         <main id="main-content" className="flex-1">
            {isImmersiveProjects || prefersReducedMotion ? (
               children
            ) : (
               <motion.div
                  key={pathname}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.16, ease: WIPE_EASE }}>
                  {children}
               </motion.div>
            )}
         </main>
         <CommandPalette />
         <ChatWidget />
         {!isImmersiveProjects && <Footer />}
      </div>
   );
}
