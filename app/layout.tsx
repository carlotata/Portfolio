import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/components/provider/theme-provider";
import "@/styles/globals.css";

const geistSans = Geist({
   variable: "--font-geist-sans",
   subsets: ["latin"],
});

const geistMono = Geist_Mono({
   variable: "--font-geist-mono",
   subsets: ["latin"],
});

export const metadata: Metadata = {
   title: "Portfolio: Carl Aviso",
   description: "Made by yours truly",
};

export default function RootLayout({
   children,
}: Readonly<{
   children: React.ReactNode;
}>) {
   return (
      <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
         <head>
            <link
               rel="preconnect"
               href="https://challenges.cloudflare.com"
               crossOrigin="anonymous"
            />
         </head>
         <body
            className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased bg-background text-foreground`}>
            <ThemeProvider
               attribute="class"
               defaultTheme="system"
               enableSystem
               disableTransitionOnChange>
               {children}
            </ThemeProvider>
            <Analytics />
         </body>
      </html>
   );
}
