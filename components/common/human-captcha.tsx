"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

export const SUBJECT_CHOICES = [
   "Web Application",
   "UI/UX Design",
   "Landing Page",
   "Collaboration",
   "Freelance",
   "Other",
] as const;

export type SubjectChoice = (typeof SUBJECT_CHOICES)[number];

declare global {
   interface Window {
      turnstile?: {
         render: (
            container: HTMLElement,
            options: {
               sitekey: string;
               theme?: "light" | "dark" | "auto";
               size?: "normal" | "compact" | "flexible";
               callback?: (token: string) => void;
               "expired-callback"?: () => void;
               "error-callback"?: () => void;
            },
         ) => string;
         reset: (widgetId?: string) => void;
         remove: (widgetId?: string) => void;
      };
   }
}

// Official Cloudflare Turnstile "Always Passes" test sitekey for local dev only
const DEV_TEST_SITE_KEY = "1x00000000000000000000AA";
const SITE_KEY =
   process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
   (process.env.NODE_ENV !== "production" ? DEV_TEST_SITE_KEY : "");

interface HumanCaptchaProps {
   onVerifiedChange?: (verified: boolean) => void;
   resetSignal?: number;
}

export function HumanCaptcha({
   onVerifiedChange,
   resetSignal = 0,
}: HumanCaptchaProps) {
   const containerRef = useRef<HTMLDivElement | null>(null);
   const widgetIdRef = useRef<string | null>(null);
   const onVerifiedRef = useRef(onVerifiedChange);
   const { resolvedTheme } = useTheme();
   const [token, setToken] = useState("");
   const [scriptReady, setScriptReady] = useState(false);
   const [widgetLoaded, setWidgetLoaded] = useState(false);

   useEffect(() => {
      onVerifiedRef.current = onVerifiedChange;
   }, [onVerifiedChange]);

   useEffect(() => {
      if (!SITE_KEY) return;

      if (window.turnstile) {
         const id = requestAnimationFrame(() => setScriptReady(true));
         return () => cancelAnimationFrame(id);
      }

      const existing = document.querySelector<HTMLScriptElement>(
         'script[src*="challenges.cloudflare.com/turnstile"]',
      );
      if (existing) {
         const onLoad = () => setScriptReady(true);
         existing.addEventListener("load", onLoad);
         return () => existing.removeEventListener("load", onLoad);
      }

      const script = document.createElement("script");
      script.src =
         "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = () => setScriptReady(true);
      document.head.appendChild(script);
   }, []);

   useEffect(() => {
      if (!scriptReady || !containerRef.current || !window.turnstile || !SITE_KEY) {
         return;
      }

      if (widgetIdRef.current) {
         try {
            window.turnstile.remove(widgetIdRef.current);
         } catch {
            // Ignore already removed widget
         }
         widgetIdRef.current = null;
      }

      const isNarrowMobile =
         typeof window !== "undefined" && window.innerWidth < 380;

      const widgetId = window.turnstile.render(containerRef.current, {
         sitekey: SITE_KEY,
         theme: resolvedTheme === "dark" ? "dark" : "light",
         size: isNarrowMobile ? "compact" : "flexible",
         callback: (newToken: string) => {
            setToken(newToken);
            setWidgetLoaded(true);
            onVerifiedRef.current?.(true);
         },
         "expired-callback": () => {
            setToken("");
            onVerifiedRef.current?.(false);
         },
         "error-callback": () => {
            setToken("");
            onVerifiedRef.current?.(false);
         },
      });
      widgetIdRef.current = widgetId;
      const loadedTimer = window.setTimeout(() => setWidgetLoaded(true), 450);

      return () => {
         window.clearTimeout(loadedTimer);
         if (widgetIdRef.current && window.turnstile) {
            try {
               window.turnstile.remove(widgetIdRef.current);
            } catch {
               // Ignore cleanup errors
            }
            widgetIdRef.current = null;
         }
      };
   }, [scriptReady, resolvedTheme]);

   useEffect(() => {
      if (resetSignal === 0) return;
      const id = requestAnimationFrame(() => {
         setToken("");
         onVerifiedRef.current?.(false);
         if (widgetIdRef.current && window.turnstile) {
            window.turnstile.reset(widgetIdRef.current);
         }
      });
      return () => cancelAnimationFrame(id);
   }, [resetSignal]);

   if (!SITE_KEY) {
      return (
         <div className="rounded-lg border border-border bg-background px-3.5 py-3 text-xs font-mono text-muted-foreground">
            Turnstile CAPTCHA not configured (missing NEXT_PUBLIC_TURNSTILE_SITE_KEY).
         </div>
      );
   }

   return (
      <div className="space-y-1">
         {/* Hidden honeypot field for bots */}
         <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
         />
         <input type="hidden" name="cf-turnstile-response" value={token} />
         <div className="relative w-full min-h-[68px] overflow-visible">
            {!widgetLoaded && (
               <div
                  aria-hidden="true"
                  className="absolute inset-0 flex items-center justify-between rounded-lg border border-border bg-secondary/50 px-4">
                  <div className="flex items-center gap-2.5">
                     <span className="h-4 w-4 rounded-full border-2 border-muted-foreground/30 border-t-foreground animate-spin" />
                     <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        Loading security check…
                     </span>
                  </div>
               </div>
            )}
            <div ref={containerRef} className="w-full" />
         </div>
      </div>
   );
}
