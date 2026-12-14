"use client";

import { useState, useRef } from "react";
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
import { sendEmail } from "@/components/provider/actions/sendemail";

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
   const formRef = useRef<HTMLFormElement>(null);

   async function handleSubmit(formData: FormData) {
      setIsPending(true);
      setErrorMsg("");
      const result = await sendEmail(formData);
      setIsPending(false);

      if (result.success) {
         setIsSuccess(true);
         formRef.current?.reset();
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

         <section className="max-w-5xl mx-auto px-6 md:px-10 py-14 md:py-20 w-full">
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
                  <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1">
                     <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                     </span>
                     <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-foreground">
                        Available · Cebu, PH
                     </span>
                  </div>
               </div>

               <h1 className="text-3xl sm:text-4xl md:text-[2.75rem] font-semibold tracking-tight text-foreground leading-[1.1]">
                  Let&apos;s build something thoughtful.
               </h1>

               <p className="text-sm sm:text-base text-muted-foreground max-w-2xl leading-relaxed">
                  Have a project inquiry, collaboration idea, or just want to say
                  hello? Send a note below or reach out directly — I typically
                  respond within 24–48 hours.
               </p>
            </motion.header>

            {/* Two-Column Unified Studio Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
               {/* Left: Resend Message Form */}
               <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: 0.04 }}
                  className="lg:col-span-7 border border-border rounded-xl bg-card p-6 sm:p-8 relative overflow-hidden">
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
                     action={handleSubmit}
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
                              placeholder="John Doe"
                              required
                              className="h-10 rounded-lg bg-background border border-border focus-visible:border-foreground text-foreground placeholder:text-muted-foreground transition-colors duration-200"
                           />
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
                              placeholder="hello@example.com"
                              required
                              className="h-10 rounded-lg bg-background border border-border focus-visible:border-foreground text-foreground placeholder:text-muted-foreground transition-colors duration-200"
                           />
                        </div>
                     </div>

                     <div>
                        <label
                           htmlFor="contact-subject"
                           className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-2 block">
                           Project / Subject
                        </label>
                        <Input
                           id="contact-subject"
                           name="subject"
                           placeholder="Website / Web App / Collaboration"
                           required
                           className="h-10 rounded-lg bg-background border border-border focus-visible:border-foreground text-foreground placeholder:text-muted-foreground transition-colors duration-200"
                        />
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
                           placeholder="Tell me about your project, timeline, or idea..."
                           required
                           className="h-36 resize-none rounded-lg bg-background border border-border focus-visible:border-foreground text-foreground placeholder:text-muted-foreground transition-colors duration-200"
                        />
                     </div>

                     <Button
                        type="submit"
                        disabled={isPending}
                        className="cursor-pointer group w-full h-11 rounded-lg bg-foreground text-background [@media(hover:hover)]:hover:bg-foreground/90 [@media(hover:hover)]:hover:-translate-y-0.5 font-mono text-xs uppercase tracking-[0.18em] transition-[background-color,transform] duration-200 ease-out active:scale-[0.97] flex items-center justify-center gap-2">
                        <span>{isPending ? "Sending..." : "Send Message"}</span>
                        {!isPending && (
                           <Send
                              size={14}
                              className="transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5"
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

                  {/* Compact Monochrome OpenStreetMap */}
                  <div className="border border-border rounded-xl bg-card overflow-hidden">
                     <div className="w-full h-48 sm:h-52 bg-secondary">
                        <iframe
                           title="Cebu City, Philippines Map"
                           width="100%"
                           height="100%"
                           className="border-0 grayscale contrast-[1.05] dark:invert dark:hue-rotate-180 dark:opacity-85"
                           loading="lazy"
                           src="https://www.openstreetmap.org/export/embed.html?bbox=123.78%2C10.24%2C123.98%2C10.38&layer=mapnik&marker=10.3157%2C123.8854"
                        />
                     </div>
                     <div className="px-4 py-3 border-t border-border flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                           <MapPin className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                           <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground truncate">
                              Cebu City, Philippines · UTC+8
                           </span>
                        </div>
                     </div>
                  </div>
               </motion.div>
            </div>
         </section>
      </div>
   );
}
