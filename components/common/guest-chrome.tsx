"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/common/header-nav";
import Footer from "@/components/common/footer";
import ChatWidget from "@/components/ui/aichatwidget";
import { CommandPalette } from "@/components/common/command-palette";

interface GuestChromeProps {
   children: React.ReactNode;
}

export function GuestChrome({ children }: GuestChromeProps) {
   const pathname = usePathname();
   const isImmersiveProjects = pathname === "/projects";

   return (
      <div className="min-h-screen flex flex-col bg-background text-foreground antialiased">
         <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:border focus:border-foreground focus:bg-background focus:px-3.5 focus:py-2 focus:text-xs focus:font-mono focus:uppercase focus:tracking-wider focus:text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/30">
            Skip to main content
         </a>
         {!isImmersiveProjects && <Navbar />}
         <main id="main-content" className="flex-1">
            {children}
         </main>
         <CommandPalette />
         <ChatWidget />
         {!isImmersiveProjects && <Footer />}
      </div>
   );
}
