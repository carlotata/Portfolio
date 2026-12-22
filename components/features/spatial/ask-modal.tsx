"use client";

import { useEffect, useRef, useState } from "react";
import { PORTFOLIO_EMAIL, PORTFOLIO_PHONE } from "@/constants/project";

interface AskModalProps {
   open: boolean;
   onClose: () => void;
}

const QUICK_QA = [
   {
      q: "Live apps?",
      a: "Five live production apps: Tomo (PWA), Liveness Cloud (browser biometric SDK), AIssistant (PDF study tool), Attendance Live, and WorkTrack.",
   },
   {
      q: "Unique repos?",
      a: "Movietelle (Next.js + Express + Neon rental ops), CineVault (Vue 3 + TMDB), and TikTok For Live (TypeScript real-time event bridge).",
   },
   {
      q: "Availability?",
      a: `Open for freelance projects and remote frontend / UI/UX roles. Email ${PORTFOLIO_EMAIL} or call ${PORTFOLIO_PHONE}.`,
   },
] as const;

export function AskModal({ open, onClose }: AskModalProps) {
   const [answer, setAnswer] = useState(
      "Ask about live apps, GitHub repositories, tech stack, or availability.",
   );
   const [input, setInput] = useState("");
   const [isLoading, setIsLoading] = useState(false);
   const inputRef = useRef<HTMLInputElement | null>(null);
   const abortRef = useRef<AbortController | null>(null);

   useEffect(() => {
      if (open) {
         const t = window.setTimeout(() => inputRef.current?.focus(), 40);
         return () => window.clearTimeout(t);
      }
      return undefined;
   }, [open]);

   useEffect(() => {
      return () => {
         abortRef.current?.abort();
      };
   }, []);

   async function handleSubmit(e: React.FormEvent) {
      e.preventDefault();
      const q = input.trim();
      if (!q || isLoading) return;

      setInput("");
      setIsLoading(true);
      setAnswer("Thinking...");

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
         const res = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: q, history: [] }),
            signal: controller.signal,
         });

         if (!res.ok || !res.body) {
            throw new Error("Chat endpoint unavailable");
         }

         const reader = res.body.getReader();
         const decoder = new TextDecoder();
         let buffer = "";
         let accumulated = "";

         while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() ?? "";

            for (const rawLine of lines) {
               const line = rawLine.trim();
               if (!line.startsWith("data:")) continue;
               const payload = line.slice(5).trim();
               if (!payload || payload === "[DONE]") continue;
               try {
                  const parsed = JSON.parse(payload) as {
                     text?: string;
                     error?: string;
                  };
                  if (parsed.text) {
                     accumulated += parsed.text;
                     setAnswer(accumulated);
                  } else if (parsed.error) {
                     setAnswer(parsed.error);
                  }
               } catch {
                  // Ignore partial JSON frames
               }
            }
         }

         if (!accumulated.trim()) {
            setAnswer(
               `Email ${PORTFOLIO_EMAIL} and I'll reply directly.`,
            );
         }
      } catch (err) {
         if ((err as Error).name === "AbortError") return;
         const v = q.toLowerCase();
         if (v.includes("hire") || v.includes("avail") || v.includes("work")) {
            setAnswer(QUICK_QA[2].a);
         } else if (
            v.includes("repo") ||
            v.includes("github") ||
            v.includes("vue")
         ) {
            setAnswer(QUICK_QA[1].a);
         } else if (
            v.includes("live") ||
            v.includes("project") ||
            v.includes("tomo")
         ) {
            setAnswer(QUICK_QA[0].a);
         } else {
            setAnswer(`Email ${PORTFOLIO_EMAIL} and I'll reply directly.`);
         }
      } finally {
         setIsLoading(false);
      }
   }

   return (
      <div
         className={`modal-backdrop${open ? " open" : ""}`}
         role="dialog"
         aria-modal="true"
         aria-label="Ask anything"
         aria-hidden={!open}
         onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
         }}>
         <div className="modal-box">
            <div className="modal-head">
               <span>Ask anything · Carl Aviso</span>
               <button
                  type="button"
                  className="btn ghost"
                  style={{ height: 26, padding: "0 8px" }}
                  onClick={onClose}>
                  Esc
               </button>
            </div>
            <div className="modal-body">
               <div className="ask-chips">
                  {QUICK_QA.map((item) => (
                     <button
                        key={item.q}
                        type="button"
                        className="btn"
                        onClick={() => setAnswer(item.a)}>
                        {item.q}
                     </button>
                  ))}
               </div>
               <div className="ask-answer" aria-live="polite">
                  {answer}
               </div>
               <form className="ask-form" onSubmit={handleSubmit}>
                  <input
                     ref={inputRef}
                     className="ask-input"
                     type="text"
                     value={input}
                     onChange={(e) => setInput(e.target.value)}
                     placeholder="Ask about projects, stack, or hiring..."
                     maxLength={500}
                  />
                  <button
                     type="submit"
                     className="btn primary"
                     disabled={isLoading}>
                     {isLoading ? "..." : "Ask"}
                  </button>
               </form>
            </div>
         </div>
      </div>
   );
}
