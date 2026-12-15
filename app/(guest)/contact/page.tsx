"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
   Send,
   CheckCircle2,
   Mail,
   Phone,
   Copy,
   Check,
   Github,
   Instagram,
   Facebook,
   ArrowUpRight,
   MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SectionAmbientBg } from "@/components/common/section-ambient-bg";
import { RevealText } from "@/components/ui/reveal-text";
import { sendEmail } from "@/components/provider/actions/sendemail";
import {
   HumanCaptcha,
   SUBJECT_CHOICES,
   type SubjectChoice,
} from "@/components/common/human-captcha";

const CONTACT_EMAIL = "avisojohn040@gmail.com";

const SOCIAL_LINKS = [
   {
      label: "GitHub",
      handle: "carlotata",
      href: "https://github.com/carlotata",
      icon: Github,
   },
   {
      label: "Facebook",
      handle: "jc.aviso.9",
      href: "https://www.facebook.com/jc.aviso.9/",
      icon: Facebook,
   },
   {
      label: "Instagram",
      handle: "jcarl_012",
      href: "https://instagram.com/jcarl_012",
      icon: Instagram,
   },
];

export default function ContactPage() {
   const [isPending, setIsPending] = useState(false);
   const [isSuccess, setIsSuccess] = useState(false);
   const [errorMsg, setErrorMsg] = useState("");
   const [copied, setCopied] = useState(false);
   const [mapLoaded, setMapLoaded] = useState(false);
   const [subject, setSubject] = useState<SubjectChoice>(SUBJECT_CHOICES[0]);
   const [captchaVerified, setCaptchaVerified] = useState(false);
   const [captchaReset, setCaptchaReset] = useState(0);
   const [cooldownSec, setCooldownSec] = useState(0);
   const [fieldErrors, setFieldErrors] = useState<{
      name?: string;
      email?: string;
      message?: string;
      captcha?: string;
   }>({});
   const formRef = useRef<HTMLFormElement>(null);

   useEffect(() => {
      if (cooldownSec <= 0) return;
      const timer = setInterval(() => {
         setCooldownSec((prev) => (prev > 1 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
   }, [cooldownSec]);

   async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
      e.preventDefault();
      if (cooldownSec > 0) return;

      const formData = new FormData(e.currentTarget);
      const name = String(formData.get("name") ?? "").trim();
      const email = String(formData.get("email") ?? "").trim();
      const message = String(formData.get("message") ?? "").trim();
      if (name.length < 2) {
         setFieldErrors({
            name: "Please enter your name (at least 2 characters).",
         });
         formRef.current
            ?.querySelector<HTMLInputElement>("#contact-name")
            ?.focus();
         return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
         setFieldErrors({ email: "Please enter a valid email address." });
         formRef.current
            ?.querySelector<HTMLInputElement>("#contact-email")
            ?.focus();
         return;
      }
      if (message.length < 10) {
         setFieldErrors({ message: "Please write at least 10 characters." });
         formRef.current
            ?.querySelector<HTMLTextAreaElement>("#contact-message")
            ?.focus();
         return;
      }
      if (!captchaVerified) {
         setFieldErrors({
            captcha: "Please verify that you are not a robot.",
         });
         return;
      }

      setFieldErrors({});
      setIsPending(true);
      setErrorMsg("");
      const result = await sendEmail(formData);
      setIsPending(false);

      if (result.success) {
         setIsSuccess(true);
         formRef.current?.reset();
         setSubject(SUBJECT_CHOICES[0]);
         setCaptchaReset((c) => c + 1);
         setCooldownSec(30);
         setTimeout(() => setIsSuccess(false), 5000);
      } else {
         setErrorMsg(result.error || "Failed to send email.");
      }
   }

   async function handleCopyEmail() {
      try {
         await navigator.clipboard.writeText(CONTACT_EMAIL);
         setCopied(true);
         setTimeout(() => setCopied(false), 2000);
      } catch {
         // Fallback ignored if clipboard permission is unavailable
      }
   }

   return (
      <div className="relative isolate">
         <SectionAmbientBg variant="radial-glow" />

         <section className="max-w-5xl mx-auto px-6 md:px-10 pt-10 pb-14 md:pt-14 md:pb-20 w-full">
            {/* Editorial Header */}
            <motion.header
               initial={{ opacity: 0, y: 12 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.25 }}
               className="flex flex-col gap-4 mb-12">
               <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                     Contact
                  </span>
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                     <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                     <span>Available · Cebu, PH</span>
                  </div>
               </div>

               <h1 className="text-3xl sm:text-4xl md:text-[2.75rem] font-semibold tracking-tight text-foreground leading-[1.1]">
                  <RevealText>Let&apos;s build something thoughtful.</RevealText>
               </h1>

               <p className="text-sm sm:text-base text-muted-foreground max-w-2xl leading-relaxed">
                  Have a project inquiry, collaboration idea, or just want to say
                  hello? Send a note below or reach out directly — I typically
                  respond within 24–48 hours.
               </p>
            </motion.header>

            {/* Two-Column Unified Studio Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
               {/* Left: Resend Message Form */}
               <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: 0.04 }}
                  className="lg:col-span-7 -mx-6 sm:mx-0 border-y sm:border border-border rounded-none sm:rounded-xl bg-card p-5 sm:p-8 relative overflow-hidden">
                  <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-border">
                     <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                           Direct Message
                        </p>
                        <h2 className="text-lg font-semibold tracking-tight text-foreground mt-1">
                           Start a conversation
                        </h2>
                     </div>
                     <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        24–48h reply
                     </span>
                  </div>

                  <AnimatePresence>
                     {isSuccess && (
                        <motion.div
                           initial={{ opacity: 0, scale: 0.96 }}
                           animate={{ opacity: 1, scale: 1 }}
                           exit={{ opacity: 0, scale: 0.96 }}
                           transition={{ duration: 0.2 }}
                           className="absolute inset-0 z-20 bg-card/95 backdrop-blur-xs flex flex-col items-center justify-center p-10 text-center">
                           <CheckCircle2
                              size={44}
                              className="text-foreground mb-4"
                           />
                           <h3 className="text-xl font-semibold tracking-tight text-foreground">
                              Message Sent
                           </h3>
                           <p className="text-sm text-muted-foreground mt-2 max-w-xs">
                              Thanks for reaching out. John Carl will get back to
                              you soon.
                           </p>
                        </motion.div>
                     )}
                  </AnimatePresence>

                  {errorMsg && (
                     <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="mb-6 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                        {errorMsg}
                     </motion.div>
                  )}

                  <form
                     ref={formRef}
                     onSubmit={handleSubmit}
                     noValidate
                     className="space-y-5">
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                           <label
                              htmlFor="contact-name"
                              className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-2 block">
                              Your Name
                           </label>
                           <Input
                              id="contact-name"
                              name="name"
                              maxLength={100}
                              placeholder="John Doe"
                              onChange={() =>
                                 fieldErrors.name &&
                                 setFieldErrors((p) => ({
                                    ...p,
                                    name: undefined,
                                 }))
                              }
                              aria-invalid={Boolean(fieldErrors.name)}
                              className="h-10 rounded-lg bg-background border border-border focus-visible:border-foreground text-foreground placeholder:text-muted-foreground transition-colors duration-200"
                           />
                           {fieldErrors.name && (
                              <p className="mt-1.5 text-xs text-destructive">
                                 {fieldErrors.name}
                              </p>
                           )}
                        </div>

                        <div>
                           <label
                              htmlFor="contact-email"
                              className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-2 block">
                              Email
                           </label>
                           <Input
                              id="contact-email"
                              name="email"
                              type="email"
                              maxLength={160}
                              placeholder="hello@example.com"
                              onChange={() =>
                                 fieldErrors.email &&
                                 setFieldErrors((p) => ({
                                    ...p,
                                    email: undefined,
                                 }))
                              }
                              aria-invalid={Boolean(fieldErrors.email)}
                              className="h-10 rounded-lg bg-background border border-border focus-visible:border-foreground text-foreground placeholder:text-muted-foreground transition-colors duration-200"
                           />
                           {fieldErrors.email && (
                              <p className="mt-1.5 text-xs text-destructive">
                                 {fieldErrors.email}
                              </p>
                           )}
                        </div>
                     </div>

                     <div>
                        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-2 block">
                           Project / Subject
                        </span>
                        <input type="hidden" name="subject" value={subject} />
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                           {SUBJECT_CHOICES.map((choice) => {
                              const active = subject === choice;
                              return (
                                 <button
                                    key={choice}
                                    type="button"
                                    onClick={() => setSubject(choice)}
                                    className={`cursor-pointer w-full rounded-md border px-2.5 py-2 text-center text-xs font-medium truncate transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.97] ${
                                       active
                                          ? "border-foreground bg-foreground text-background"
                                          : "border-border bg-background text-muted-foreground [@media(hover:hover)]:hover:border-foreground/40 [@media(hover:hover)]:hover:text-foreground"
                                    }`}>
                                    {choice}
                                 </button>
                              );
                           })}
                        </div>
                     </div>

                     <div>
                        <label
                           htmlFor="contact-message"
                           className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-2 block">
                           Message
                        </label>
                        <Textarea
                           id="contact-message"
                           name="message"
                           maxLength={2000}
                           placeholder="Tell me about your project, timeline, or idea..."
                           onChange={() =>
                              fieldErrors.message &&
                              setFieldErrors((p) => ({
                                 ...p,
                                 message: undefined,
                              }))
                           }
                           aria-invalid={Boolean(fieldErrors.message)}
                           className="h-36 resize-none rounded-lg bg-background border border-border focus-visible:border-foreground text-foreground placeholder:text-muted-foreground transition-colors duration-200"
                        />
                        {fieldErrors.message && (
                           <p className="mt-1.5 text-xs text-destructive">
                              {fieldErrors.message}
                           </p>
                        )}
                     </div>

                     <div>
                        <HumanCaptcha
                           onVerifiedChange={(ok) => {
                              setCaptchaVerified(ok);
                              if (ok && fieldErrors.captcha) {
                                 setFieldErrors((p) => ({
                                    ...p,
                                    captcha: undefined,
                                 }));
                              }
                           }}
                           resetSignal={captchaReset}
                        />
                        {fieldErrors.captcha && (
                           <p className="mt-1.5 text-xs text-destructive">
                              {fieldErrors.captcha}
                           </p>
                        )}
                     </div>

                     <Button
                        type="submit"
                        disabled={isPending || cooldownSec > 0}
                        className="cursor-pointer group w-full h-11 rounded-lg bg-foreground text-background [@media(hover:hover)]:hover:bg-foreground/90 font-mono text-xs uppercase tracking-[0.18em] transition-[background-color,transform] duration-200 ease-out active:scale-[0.97] flex items-center justify-center gap-2">
                        <span>
                           {isPending
                              ? "Sending..."
                              : cooldownSec > 0
                                ? `Wait ${cooldownSec}s`
                                : "Send Message"}
                        </span>
                        {!isPending && cooldownSec === 0 && (
                           <Send
                              size={14}
                              className="transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:translate-x-1"
                           />
                        )}
                     </Button>
                  </form>
               </motion.div>

               {/* Right: Editorial Info Card + Compact Monochrome Map */}
               <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: 0.08 }}
                  className="lg:col-span-5 flex flex-col gap-5">
                  {/* Unified Direct Info + Socials Card */}
                  <div className="border border-border rounded-xl bg-card divide-y divide-border overflow-hidden">
                     {/* Copy Email */}
                     <div className="p-5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                           <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary/50 text-foreground">
                              <Mail className="w-4 h-4" />
                           </div>
                           <div className="min-w-0">
                              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                                 Email
                              </p>
                              <a
                                 href={`mailto:${CONTACT_EMAIL}`}
                                 className="text-sm font-medium text-foreground hover:underline truncate block mt-0.5">
                                 {CONTACT_EMAIL}
                              </a>
                           </div>
                        </div>

                        <button
                           type="button"
                           onClick={handleCopyEmail}
                           aria-label="Copy email address"
                           className="cursor-pointer inline-flex items-center gap-1.5 shrink-0 rounded-lg border border-border bg-background px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors duration-200 active:scale-[0.97]">
                           {copied ? (
                              <>
                                 <Check className="w-3.5 h-3.5 text-emerald-500" />
                                 <span className="text-foreground">Copied</span>
                              </>
                           ) : (
                              <>
                                 <Copy className="w-3.5 h-3.5" />
                                 <span>Copy</span>
                              </>
                           )}
                        </button>
                     </div>

                     {/* Phone */}
                     <a
                        href="tel:+639762642154"
                        className="group p-5 flex items-center justify-between gap-3 hover:bg-secondary/30 transition-colors duration-200">
                        <div className="flex items-center gap-3.5 min-w-0">
                           <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary/50 text-foreground">
                              <Phone className="w-4 h-4" />
                           </div>
                           <div className="min-w-0">
                              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                                 Phone
                              </p>
                              <p className="text-sm font-medium text-foreground truncate mt-0.5 tabular-nums">
                                 +63 976 264 2154
                              </p>
                           </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 shrink-0 text-muted-foreground group-hover:text-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                     </a>

                     {/* Social Links */}
                     <div className="p-5">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-3">
                           Socials
                        </p>
                        <div className="grid grid-cols-1 gap-2">
                           {SOCIAL_LINKS.map(
                              ({ label, handle, href, icon: Icon }) => (
                                 <a
                                    key={label}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group flex items-center justify-between gap-3 rounded-lg border border-border bg-background/60 px-3.5 py-2.5 hover:border-foreground/30 hover:bg-secondary/40 transition-colors duration-200 active:scale-[0.98]">
                                    <div className="flex items-center gap-3 min-w-0">
                                       <Icon className="w-4 h-4 shrink-0 text-muted-foreground group-hover:text-foreground transition-colors duration-200" />
                                       <span className="text-sm font-medium text-foreground">
                                          {label}
                                       </span>
                                       <span className="font-mono text-[11px] text-muted-foreground truncate">
                                          /{handle}
                                       </span>
                                    </div>
                                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-muted-foreground group-hover:text-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                 </a>
                              )
                           )}
                        </div>
                     </div>
                  </div>

                  {/* Compact Full-Color Google Map */}
                  <div className="border border-border rounded-xl bg-card overflow-hidden flex flex-col flex-1">
                     <div className="relative w-full flex-1 min-h-[220px] bg-secondary">
                        <div
                           aria-hidden="true"
                           className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-secondary transition-opacity duration-250 ease-out ${
                              mapLoaded ? "opacity-0" : "opacity-100"
                           }`}>
                           <div className="flex flex-col items-center gap-2">
                              <span className="h-3 w-3 rounded-full bg-border animate-pulse motion-reduce:animate-none" />
                              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                 Loading Map…
                              </span>
                           </div>
                        </div>
                        <iframe
                           title="Cebu City, Philippines Map"
                           width="100%"
                           height="100%"
                           onLoad={() => setMapLoaded(true)}
                           className="h-full w-full border-0"
                           loading="eager"
                           referrerPolicy="no-referrer-when-downgrade"
                           src="https://maps.google.com/maps?q=Cebu+City,+Philippines&t=&z=12&ie=UTF8&iwloc=&output=embed"
                        />
                     </div>
                     <div className="px-4 py-3 border-t border-border flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                           <MapPin className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                           <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground truncate">
                              Cebu City, Philippines · PHT (UTC+8)
                           </span>
                        </div>
                        <a
                           href="https://maps.google.com/?q=Cebu+City,+Philippines"
                           target="_blank"
                           rel="noopener noreferrer"
                           className="inline-flex items-center gap-1 shrink-0 font-mono text-[10px] uppercase tracking-wider text-muted-foreground [@media(hover:hover)]:hover:text-foreground transition-colors duration-150">
                           <span>Open</span>
                           <ArrowUpRight className="w-3 h-3" />
                        </a>
                     </div>
                  </div>
               </motion.div>
            </div>
         </section>
      </div>
   );
}
