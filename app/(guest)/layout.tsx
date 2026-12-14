import Navbar from "@/components/common/header-nav";
import Footer from "@/components/common/footer";
import ChatWidget from "@/components/ui/aichatwidget";
import { CommandPalette } from "@/components/common/command-palette";

export default function GuestLayout({
   children,
}: Readonly<{
   children: React.ReactNode;
}>) {
   return (
      <div className="min-h-screen flex flex-col bg-background text-foreground antialiased">
         <Navbar />
         <div className="flex-1">{children}</div>
         <CommandPalette />
         <ChatWidget />
         <Footer />
      </div>
   );
}
