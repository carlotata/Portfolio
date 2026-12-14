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
         {!isImmersiveProjects && <Navbar />}
         <main className="flex-1">{children}</main>
         <CommandPalette />
         <ChatWidget />
         {!isImmersiveProjects && <Footer />}
      </div>
   );
}
