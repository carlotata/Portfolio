import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/components/provider/theme-provider";
import "@/styles/globals.css";

const inter = Inter({
   variable: "--font-inter",
   subsets: ["latin"],
   display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
   variable: "--font-jetbrains-mono",
   subsets: ["latin"],
   display: "swap",
});

export const metadata: Metadata = {
   title: "John Carl Aviso — Fullstack Vibecoder & UI/UX",
   description: "Yes, I vibecode. Yes, it actually works in production.",
};

export default function RootLayout({
   children,
}: Readonly<{
   children: React.ReactNode;
}>) {
   return (
      <html lang="en" suppressHydrationWarning>
         <body
            className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased bg-background text-foreground`}>
            <ThemeProvider
               attribute="class"
               defaultTheme="light"
               enableSystem={false}
               disableTransitionOnChange>
               {children}
            </ThemeProvider>
            <Analytics />
         </body>
      </html>
   );
}
