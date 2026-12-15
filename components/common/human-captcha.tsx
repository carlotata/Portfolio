"use client";

import { useEffect, useState, useCallback } from "react";
import { Check, Loader2, ShieldCheck } from "lucide-react";

export const SUBJECT_CHOICES = [
   "Web Application",
   "UI/UX Design",
   "Landing Page",
   "Collaboration",
   "Freelance",
   "Other",
] as const;

export type SubjectChoice = (typeof SUBJECT_CHOICES)[number];

interface HumanCaptchaProps {
   onVerifiedChange?: (verified: boolean) => void;
   resetSignal?: number;
}

const POW_PREFIX = "000";

async function sha256Hex(input: string): Promise<string> {
   const data = new TextEncoder().encode(input);
   const hashBuffer = await crypto.subtle.digest("SHA-256", data);
   return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
}

function generateSalt(): string {
   const bytes = new Uint8Array(12);
   crypto.getRandomValues(bytes);
   return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
}

export function HumanCaptcha({
   onVerifiedChange,
   resetSignal = 0,
}: HumanCaptchaProps) {
   const [status, setStatus] = useState<"idle" | "verifying" | "verified">(
      "idle",
   );
   const [proof, setProof] = useState<{
      salt: string;
      nonce: string;
      issuedAt: string;
   }>({ salt: "", nonce: "", issuedAt: "" });

   useEffect(() => {
      if (resetSignal === 0) return;
      const id = requestAnimationFrame(() => {
         setStatus("idle");
         setProof({ salt: "", nonce: "", issuedAt: "" });
         onVerifiedChange?.(false);
      });
      return () => cancelAnimationFrame(id);
   }, [resetSignal, onVerifiedChange]);

   const handleVerify = useCallback(async () => {
      if (status !== "idle") return;
      setStatus("verifying");

      const salt = generateSalt();
      const issuedAt = String(Date.now());

      // Real SHA-256 Proof-of-Work challenge (instant for humans, costly for bots)
      let nonce = 0;
      while (nonce < 200_000) {
         const hash = await sha256Hex(`${salt}:${issuedAt}:${nonce}`);
         if (hash.startsWith(POW_PREFIX)) {
            setProof({ salt, nonce: String(nonce), issuedAt });
            setStatus("verified");
            onVerifiedChange?.(true);
            return;
         }
         nonce += 1;
      }

      setStatus("idle");
      onVerifiedChange?.(false);
   }, [status, onVerifiedChange]);

   return (
      <div className="w-full">
         {/* Hidden honeypot field for bots */}
         <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
         />
         <input type="hidden" name="powSalt" value={proof.salt} />
         <input type="hidden" name="powNonce" value={proof.nonce} />
         <input type="hidden" name="powIssuedAt" value={proof.issuedAt} />

         <button
            type="button"
            onClick={handleVerify}
            disabled={status !== "idle"}
            aria-pressed={status === "verified"}
            className={`w-full flex items-center justify-between gap-3 rounded-lg border px-4 py-3.5 text-left transition-[background-color,border-color,transform] duration-150 ease-out active:scale-[0.99] ${
               status === "verified"
                  ? "border-foreground/30 bg-secondary/60 cursor-default"
                  : "border-border bg-background hover:border-foreground/40 cursor-pointer"
            }`}>
            <span className="flex items-center gap-3 min-w-0">
               <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors duration-150 ${
                     status === "verified"
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-card"
                  }`}>
                  {status === "verifying" && (
                     <Loader2 className="h-3.5 w-3.5 animate-spin text-foreground" />
                  )}
                  {status === "verified" && (
                     <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  )}
               </span>
               <span className="text-xs sm:text-sm font-medium text-foreground truncate">
                  {status === "verified"
                     ? "Verified human"
                     : status === "verifying"
                       ? "Verifying…"
                       : "I'm not a robot"}
               </span>
            </span>

            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground shrink-0">
               <ShieldCheck className="h-3.5 w-3.5" />
               <span>Protected</span>
            </span>
         </button>
      </div>
   );
}
