"use client";

import { useState, useRef, useEffect, useCallback, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageSquare, X, ArrowUp, RotateCcw } from "lucide-react";

const CHAT_EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

interface Message {
   from: "user" | "ai";
   text: string;
}

const STARTER_PROMPTS = [
   "Tech stack?",
   "Best projects?",
   "Open for work?",
] as const;

const INLINE_TOKEN_REGEX =
   /(https?:\/\/[^\s<>()]+|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;

function renderInline(text: string): ReactNode[] {
   const nodes: ReactNode[] = [];
   let lastIndex = 0;
   let match: RegExpExecArray | null;
   INLINE_TOKEN_REGEX.lastIndex = 0;

   while ((match = INLINE_TOKEN_REGEX.exec(text)) !== null) {
      if (match.index > lastIndex) {
         nodes.push(text.slice(lastIndex, match.index));
      }

      const token = match[0];
      const key = `${match.index}-${token.length}`;

      if (/^https?:\/\//.test(token)) {
         const cleanedUrl = token.replace(/[.,!?;:]+$/, "");
         const trailing = token.slice(cleanedUrl.length);
         nodes.push(
            <a
               key={key}
               href={cleanedUrl}
               target="_blank"
               rel="noopener noreferrer"
               className="underline underline-offset-2 break-all hover:opacity-70 transition-opacity duration-150">
               {cleanedUrl}
            </a>,
         );
         if (trailing) {
            nodes.push(trailing);
         }
      } else if (token.startsWith("**") && token.endsWith("**")) {
         nodes.push(
            <strong key={key} className="font-semibold">
               {token.slice(2, -2)}
            </strong>,
         );
      } else if (token.startsWith("*") && token.endsWith("*")) {
         nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
      } else if (token.startsWith("`") && token.endsWith("`")) {
         nodes.push(
            <code
               key={key}
               className="font-mono text-[0.85em] bg-secondary px-1 py-0.5 rounded">
               {token.slice(1, -1)}
            </code>,
         );
      } else {
         nodes.push(token);
      }

      lastIndex = match.index + token.length;
   }

   if (lastIndex < text.length) {
      nodes.push(text.slice(lastIndex));
   }

   return nodes;
}

const AIMessageContent = ({ text }: { text: string }) => {
   const lines = text.split("\n");

   return (
      <div className="space-y-1.5 break-words">
         {lines.map((line, i) => {
            const trimmed = line.trim();
            if (!trimmed) return <div key={i} className="h-1.5" />;

            if (
               trimmed.startsWith("• ") ||
               trimmed.startsWith("- ") ||
               trimmed.startsWith("* ")
            ) {
               const content = trimmed.slice(2);
               return (
                  <div key={i} className="flex gap-2 items-start">
                     <span
                        className="w-1 h-1 rounded-full bg-current shrink-0 opacity-60 mt-2"
                        aria-hidden="true"
                     />
                     <span className="break-words">
                        {renderInline(content)}
                     </span>
                  </div>
               );
            }

            return (
               <p key={i} className="break-words">
                  {renderInline(trimmed)}
               </p>
            );
         })}
      </div>
   );
};

const TypingIndicator = () => (
   <div className="flex items-center gap-1 px-3 py-2.5">
      {[0, 1, 2].map((i) => (
         <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-muted-foreground/70 animate-pulse"
            style={{
               animationDelay: `${i * 0.15}s`,
               animationDuration: "1s",
            }}
         />
      ))}
   </div>
);

const GREETING_MESSAGE: Message = {
   from: "ai",
   text: "Hi! I'm **John Carl's** portfolio assistant.\n\nI can help you explore his work in **frontend development** and **UI/UX design** — including projects, tech stack, and more.\n\nWhat would you like to know?",
};

const ChatWidget = () => {
   const [isOpen, setIsOpen] = useState(false);
   const [messages, setMessages] = useState<Message[]>([]);
   const [input, setInput] = useState("");
   const [loading, setLoading] = useState(false);
   const [streaming, setStreaming] = useState(false);
   const [cooldownUntil, setCooldownUntil] = useState(0);
   const [isCoolingDown, setIsCoolingDown] = useState(false);
   const bottomRef = useRef<HTMLDivElement>(null);
   const inputRef = useRef<HTMLInputElement>(null);
   const abortControllerRef = useRef<AbortController | null>(null);

   const messageCount = messages.length;

   useEffect(() => {
      const handleOpenChat = () => setIsOpen(true);
      window.addEventListener("open-ai-chat", handleOpenChat);
      return () => window.removeEventListener("open-ai-chat", handleOpenChat);
   }, []);

   useEffect(() => {
      if (isOpen) {
         const focusTimer = setTimeout(() => inputRef.current?.focus(), 100);
         if (messageCount === 0) {
            setMessages([GREETING_MESSAGE]);
         }
         const scrollTimer = setTimeout(() => {
            bottomRef.current?.scrollIntoView({ behavior: "instant" });
         }, 50);
         return () => {
            clearTimeout(focusTimer);
            clearTimeout(scrollTimer);
         };
      }
   }, [isOpen, messageCount]);

   useEffect(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
   }, [messages, loading]);

   useEffect(() => {
      if (cooldownUntil <= Date.now()) {
         setIsCoolingDown(false);
         return;
      }
      setIsCoolingDown(true);
      const timer = setTimeout(
         () => setIsCoolingDown(false),
         cooldownUntil - Date.now(),
      );
      return () => clearTimeout(timer);
   }, [cooldownUntil]);

   useEffect(() => {
      return () => {
         abortControllerRef.current?.abort();
      };
   }, []);

   const resetChat = useCallback(() => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      setLoading(false);
      setStreaming(false);
      setMessages([GREETING_MESSAGE]);
      setInput("");
      inputRef.current?.focus();
   }, []);

   const sendMessage = useCallback(
      async (overrideText?: string) => {
         const textToSend = (overrideText ?? input).trim();
         if (!textToSend || loading || isCoolingDown) return;

         setCooldownUntil(Date.now() + 2500);
         const currentMessages = messages;

         setMessages((prev) => [...prev, { from: "user", text: textToSend }]);
         if (overrideText === undefined) {
            setInput("");
         }
         setLoading(true);
         setStreaming(false);

         const controller = new AbortController();
         abortControllerRef.current = controller;

         try {
            const res = await fetch("/api/openrouter", {
               method: "POST",
               headers: { "Content-Type": "application/json" },
               body: JSON.stringify({
                  message: textToSend,
                  history: currentMessages,
               }),
               signal: controller.signal,
            });

            const contentType = res.headers.get("content-type") ?? "";
            if (!res.ok || contentType.includes("application/json")) {
               const data = await res.json().catch(() => ({}));
               const fallback =
                  typeof data?.answer === "string" && data.answer.trim()
                     ? data.answer
                     : "Something went wrong. Please try again.";
               setMessages((prev) => [...prev, { from: "ai", text: fallback }]);
               return;
            }

            if (!res.body) {
               setMessages((prev) => [
                  ...prev,
                  {
                     from: "ai",
                     text: "Something went wrong. Please try again.",
                  },
               ]);
               return;
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let accumulated = "";
            let hasAppendedBubble = false;

            while (true) {
               const { done, value } = await reader.read();
               if (done) break;

               const chunk = decoder.decode(value, { stream: true });
               if (!chunk) continue;

               accumulated += chunk;
               if (!hasAppendedBubble) {
                  hasAppendedBubble = true;
                  setStreaming(true);
                  const initialText = accumulated;
                  setMessages((prev) => [
                     ...prev,
                     { from: "ai", text: initialText },
                  ]);
               } else {
                  const nextText = accumulated;
                  setMessages((prev) => {
                     const updated = [...prev];
                     const lastIdx = updated.length - 1;
                     if (lastIdx >= 0 && updated[lastIdx].from === "ai") {
                        updated[lastIdx] = { from: "ai", text: nextText };
                     }
                     return updated;
                  });
               }
            }

            const finalChunk = decoder.decode();
            if (finalChunk) {
               accumulated += finalChunk;
               const finalText = accumulated;
               setMessages((prev) => {
                  const updated = [...prev];
                  const lastIdx = updated.length - 1;
                  if (lastIdx >= 0 && updated[lastIdx].from === "ai") {
                     updated[lastIdx] = { from: "ai", text: finalText };
                  }
                  return updated;
               });
            }

            if (!hasAppendedBubble) {
               setMessages((prev) => [
                  ...prev,
                  {
                     from: "ai",
                     text: "I'm having trouble connecting. Try again in a second!",
                  },
               ]);
            }
         } catch (err) {
            if (err instanceof Error && err.name === "AbortError") return;
            setMessages((prev) => [
               ...prev,
               { from: "ai", text: "Something went wrong. Please try again." },
            ]);
         } finally {
            setLoading(false);
            setStreaming(false);
            abortControllerRef.current = null;
         }
      },
      [input, isCoolingDown, loading, messages],
   );

   return (
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 font-sans">
         <AnimatePresence>
            {isOpen && (
               <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.96 }}
                  transition={{ duration: 0.22, ease: CHAT_EASE }}
                  className="fixed inset-0 sm:static sm:inset-auto w-screen h-[100dvh] sm:w-[360px] sm:h-[480px] bg-card text-foreground border-0 sm:border sm:border-border rounded-none sm:rounded-2xl flex flex-col overflow-hidden"
                  style={{ transformOrigin: "bottom right" }}>
               <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
                  <div className="flex items-center gap-2.5">
                     <span
                        className="w-2 h-2 rounded-full bg-foreground"
                        aria-hidden="true"
                     />
                     <div>
                        <p className="text-[13px] font-medium text-foreground tracking-tight leading-tight">
                           Portfolio Assistant
                        </p>
                        <p className="font-mono text-[10px] text-muted-foreground">
                           Ask me about John Carl
                        </p>
                     </div>
                  </div>
                  <div className="flex items-center gap-1">
                     {messages.length > 1 && (
                        <button
                           onClick={resetChat}
                           className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors duration-150 active:scale-[0.97] cursor-pointer"
                           aria-label="Reset chat"
                           title="Reset chat">
                           <RotateCcw size={14} />
                        </button>
                     )}
                     <button
                        onClick={() => setIsOpen(false)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors duration-150 active:scale-[0.97] cursor-pointer"
                        aria-label="Close chat">
                        <X size={15} />
                     </button>
                  </div>
               </div>

               <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-background">
                  {messages.map((msg, idx) => (
                     <div
                        key={idx}
                        className={`flex ${
                           msg.from === "user" ? "justify-end" : "justify-start"
                        }`}>
                        {msg.from === "ai" && (
                           <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 mt-0.5 mr-2">
                              <span className="font-mono text-[9px] font-semibold">
                                 JC
                              </span>
                           </div>
                        )}
                        <div
                           className={`max-w-[78%] text-[13px] leading-relaxed min-w-0 ${
                              msg.from === "user"
                                 ? "bg-primary text-primary-foreground px-3 py-2 rounded-2xl rounded-tr-sm"
                                 : "bg-card text-foreground px-3 py-2 rounded-2xl rounded-tl-sm border border-border"
                           }`}>
                           {msg.from === "ai" ? (
                              <AIMessageContent text={msg.text} />
                           ) : (
                              msg.text
                           )}
                        </div>
                     </div>
                  ))}

                  {messages.length === 1 && !loading && (
                     <div className="flex flex-wrap gap-1.5 pl-8 pt-0.5">
                        {STARTER_PROMPTS.map((prompt) => (
                           <button
                              key={prompt}
                              type="button"
                              onClick={() => sendMessage(prompt)}
                              className="px-2.5 py-1 rounded-full text-[11px] font-mono text-foreground bg-card border border-border hover:bg-secondary transition-colors duration-150 active:scale-[0.97] cursor-pointer">
                              {prompt}
                           </button>
                        ))}
                     </div>
                  )}

                  {loading && !streaming && (
                     <div className="flex justify-start">
                        <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 mt-0.5 mr-2">
                           <span className="font-mono text-[9px] font-semibold">
                              JC
                           </span>
                        </div>
                        <div className="bg-card border border-border rounded-2xl rounded-tl-sm">
                           <TypingIndicator />
                        </div>
                     </div>
                  )}
                  <div ref={bottomRef} />
               </div>

               <div className="px-3 pb-3 pt-2.5 border-t border-border bg-card">
                  <div className="flex items-center gap-2 bg-background border border-border rounded-xl px-3 py-1.5 transition-colors duration-150 focus-within:border-foreground/40">
                     <input
                        ref={inputRef}
                        type="text"
                        maxLength={500}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                           if (e.key === "Enter") sendMessage();
                        }}
                        placeholder="Ask a question..."
                        className="flex-1 bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground outline-none py-1"
                     />
                     <button
                        onClick={() => sendMessage()}
                        disabled={loading || isCoolingDown || !input.trim()}
                        aria-label="Send message"
                        className="bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed p-1.5 rounded-lg transition-opacity duration-150 active:scale-[0.97] cursor-pointer">
                        <ArrowUp size={14} />
                     </button>
                  </div>
                  <p className="text-center font-mono text-[10px] text-muted-foreground mt-2 tracking-wide">
                     Powered by AI · John Carl Aviso
                  </p>
               </div>
            </motion.div>
            )}
         </AnimatePresence>

         <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close chat" : "Open chat"}
            className={`cursor-pointer h-11 px-4 bg-primary text-primary-foreground border border-border rounded-full flex items-center gap-2 text-xs font-mono tracking-tight transition-[background-color,border-color,transform] duration-200 ease-out [@media(hover:hover)]:hover:scale-[1.02] ${
               isOpen ? "hidden sm:flex" : "flex"
            }`}>
            <AnimatePresence mode="wait" initial={false}>
               {isOpen ? (
                  <motion.span
                     key="close"
                     initial={{ opacity: 0, rotate: -45, scale: 0.9 }}
                     animate={{ opacity: 1, rotate: 0, scale: 1 }}
                     exit={{ opacity: 0, rotate: 45, scale: 0.9 }}
                     transition={{ duration: 0.16, ease: CHAT_EASE }}
                     className="inline-flex items-center gap-2">
                     <X size={14} />
                     <span>Close</span>
                  </motion.span>
               ) : (
                  <motion.span
                     key="open"
                     initial={{ opacity: 0, rotate: 45, scale: 0.9 }}
                     animate={{ opacity: 1, rotate: 0, scale: 1 }}
                     exit={{ opacity: 0, rotate: -45, scale: 0.9 }}
                     transition={{ duration: 0.16, ease: CHAT_EASE }}
                     className="inline-flex items-center gap-2">
                     <MessageSquare size={14} />
                     <span>Ask AI</span>
                  </motion.span>
               )}
            </AnimatePresence>
         </motion.button>
      </div>
   );
};

export default ChatWidget;
