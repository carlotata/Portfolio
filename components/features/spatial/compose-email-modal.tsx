"use client";

import { useEffect, useState } from "react";
import { sendEmail } from "@/components/provider/actions/sendemail";
import { PORTFOLIO_EMAIL } from "@/constants/project";
import { playUiTick } from "@/lib/sound";

const SUBJECT_OPTIONS = [
   "Web Application",
   "UI/UX Design",
   "Landing Page",
   "Collaboration",
   "Freelance",
   "Other",
] as const;

interface ComposeEmailModalProps {
   open: boolean;
   onClose: () => void;
   onSuccess?: () => void;
}

async function solveSilentPow(): Promise<{
   salt: string;
   nonce: string;
   issuedAt: string;
}> {
   const bytes = new Uint8Array(12);
   crypto.getRandomValues(bytes);
   const salt = Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
   const issuedAt = String(Date.now());
   const encoder = new TextEncoder();

   for (let nonce = 0; nonce < 200_000; nonce++) {
      const data = encoder.encode(`${salt}:${issuedAt}:${nonce}`);
      const digest = await crypto.subtle.digest("SHA-256", data);
      const view = new Uint8Array(digest);
      // Check hex prefix "000" (first byte === 0 and high nibble of second byte === 0)
      if (view[0] === 0 && (view[1] & 0xf0) === 0) {
         return { salt, nonce: String(nonce), issuedAt };
      }
   }

   return { salt, nonce: "0", issuedAt };
}

export function ComposeEmailModal({
   open,
   onClose,
   onSuccess,
}: ComposeEmailModalProps) {
   const [name, setName] = useState("");
   const [email, setEmail] = useState("");
   const [subject, setSubject] = useState<string>(SUBJECT_OPTIONS[0]);
   const [message, setMessage] = useState("");
   const [website, setWebsite] = useState(""); // honeypot
   const [submitting, setSubmitting] = useState(false);
   const [error, setError] = useState<string | null>(null);
   const [sent, setSent] = useState(false);

   useEffect(() => {
      if (!open) return;
      const onKey = (e: KeyboardEvent) => {
         if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
   }, [open, onClose]);

   const handleClose = () => {
      setError(null);
      if (sent) {
         setSent(false);
         setName("");
         setEmail("");
         setSubject(SUBJECT_OPTIONS[0]);
         setMessage("");
      }
      onClose();
   };

   const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (submitting) return;

      setError(null);
      setSubmitting(true);

      try {
         const pow = await solveSilentPow();
         const formData = new FormData();
         formData.set("name", name);
         formData.set("email", email);
         formData.set("subject", subject);
         formData.set("message", message);
         formData.set("website", website);
         formData.set("powSalt", pow.salt);
         formData.set("powNonce", pow.nonce);
         formData.set("powIssuedAt", pow.issuedAt);

         const res = await sendEmail(formData);
         if (res?.error) {
            setError(res.error);
         } else {
            playUiTick();
            setSent(true);
            onSuccess?.();
         }
      } catch {
         setError("Something went wrong. Please try again or use Gmail below.");
      } finally {
         setSubmitting(false);
      }
   };

   const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      PORTFOLIO_EMAIL,
   )}&su=${encodeURIComponent(subject)}`;

   return (
      <div
         className={`modal-backdrop${open ? " open" : ""}`}
         role="dialog"
         aria-modal="true"
         aria-label="Send email"
         aria-hidden={!open}
         onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
         }}>
         <div
            className="modal-box"
            style={{ width: "min(480px, 92vw)", maxWidth: 480 }}>
            <div className="modal-head">
               <span>Send Email · {PORTFOLIO_EMAIL}</span>
               <button
                  type="button"
                  className="btn ghost"
                  style={{ height: 26, padding: "0 8px" }}
                  onClick={handleClose}>
                  Esc
               </button>
            </div>

            <div style={{ padding: "18px 20px 20px" }}>
               {sent ? (
                  <div
                     style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                        padding: "12px 0",
                     }}>
                     <div
                        style={{
                           fontSize: 15,
                           fontWeight: 600,
                           letterSpacing: "-0.01em",
                        }}>
                        Message sent ✓
                     </div>
                     <p
                        style={{
                           fontSize: 13,
                           lineHeight: 1.55,
                           opacity: 0.72,
                           margin: 0,
                        }}>
                        Thanks for reaching out, {name.trim() || "friend"}. Your
                        message was delivered to {PORTFOLIO_EMAIL} — I&apos;ll
                        reply soon.
                     </p>
                     <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                        <button
                           type="button"
                           className="btn primary"
                           onClick={handleClose}>
                           Done
                        </button>
                     </div>
                  </div>
               ) : (
                  <form
                     onSubmit={(e) => void handleSubmit(e)}
                     style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                     }}>
                     {/* Honeypot field (invisible to humans) */}
                     <input
                        type="text"
                        name="website"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        style={{
                           position: "absolute",
                           left: "-9999px",
                           opacity: 0,
                           pointerEvents: "none",
                        }}
                     />

                     <div
                        style={{
                           display: "grid",
                           gridTemplateColumns: "1fr 1fr",
                           gap: 10,
                        }}>
                        <label
                           style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: 5,
                           }}>
                           <span className="micro">Name</span>
                           <input
                              type="text"
                              required
                              minLength={2}
                              maxLength={100}
                              placeholder="Your name"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-foreground transition-colors duration-150"
                           />
                        </label>

                        <label
                           style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: 5,
                           }}>
                           <span className="micro">Email</span>
                           <input
                              type="email"
                              required
                              maxLength={160}
                              placeholder="you@domain.com"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-foreground transition-colors duration-150"
                           />
                        </label>
                     </div>

                     <label
                        style={{
                           display: "flex",
                           flexDirection: "column",
                           gap: 5,
                        }}>
                        <span className="micro">Topic</span>
                        <select
                           value={subject}
                           onChange={(e) => setSubject(e.target.value)}
                           className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-foreground transition-colors duration-150">
                           {SUBJECT_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                 {opt}
                              </option>
                           ))}
                        </select>
                     </label>

                     <label
                        style={{
                           display: "flex",
                           flexDirection: "column",
                           gap: 5,
                        }}>
                        <span className="micro">Message</span>
                        <textarea
                           required
                           minLength={10}
                           maxLength={2000}
                           rows={4}
                           placeholder="Tell me about your project, timeline, or idea..."
                           value={message}
                           onChange={(e) => setMessage(e.target.value)}
                           className="w-full resize-none rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-foreground transition-colors duration-150"
                        />
                     </label>

                     {error && (
                        <p
                           role="alert"
                           style={{
                              margin: 0,
                              fontSize: 12,
                              color: "#dc2626",
                           }}>
                           {error}
                        </p>
                     )}

                     <div
                        style={{
                           display: "flex",
                           alignItems: "center",
                           justifyContent: "space-between",
                           gap: 10,
                           marginTop: 4,
                           flexWrap: "wrap",
                        }}>
                        <a
                           href={gmailUrl}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="micro u-link">
                           or open in Gmail ↗
                        </a>
                        <button
                           type="submit"
                           disabled={submitting}
                           className="btn primary active:scale-[0.97]">
                           {submitting ? "Sending…" : "Send Message →"}
                        </button>
                     </div>
                  </form>
               )}
            </div>
         </div>
      </div>
   );
}
