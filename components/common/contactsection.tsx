"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Send, CheckCircle2 } from "lucide-react";
import { sendEmail } from "@/components/provider/actions/sendemail";
import {
   HumanCaptcha,
   SUBJECT_CHOICES,
   type SubjectChoice,
} from "@/components/common/human-captcha";

export function ContactSection() {
   const [isPending, setIsPending] = useState(false);
   const [isSuccess, setIsSuccess] = useState(false);
   const [errorMsg, setErrorMsg] = useState("");
   const [subject, setSubject] = useState<SubjectChoice>(SUBJECT_CHOICES[0]);
   const [captchaVerified, setCaptchaVerified] = useState(false);
   const [captchaReset, setCaptchaReset] = useState(0);
   const formRef = useRef<HTMLFormElement>(null);

   async function handleSubmit(formData: FormData) {
      if (!captchaVerified) {
         setErrorMsg("Please complete the 'I'm not a robot' verification.");
         return;
      }
      setIsPending(true);
      setErrorMsg("");
      const result = await sendEmail(formData);
      setIsPending(false);

      if (result.success) {
         setIsSuccess(true);
         formRef.current?.reset();
         setSubject(SUBJECT_CHOICES[0]);
         setCaptchaReset((c) => c + 1);
         setTimeout(() => setIsSuccess(false), 5000);
      } else {
         setErrorMsg(result.error || "Failed to send email.");
      }
   }

   return (
      <section
         id="contact"
         className="py-16 md:py-24 max-w-5xl mx-auto px-6 md:px-10 w-full">
         <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.25 }}
            className="flex flex-col gap-3 mb-10">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
               Contact
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
               Reach Me Out
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
               Whether you have a project inquiry, collaboration idea, or just
               want to say hi, feel free to send a message. I typically respond
               within 24–48 hours.
            </p>
         </motion.div>

         <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 md:grid-cols-12 border border-border rounded-xl overflow-hidden bg-card">
            <div className="md:col-span-5 bg-secondary/40 p-8 sm:p-10 flex flex-col justify-between gap-8 border-b md:border-b-0 md:border-r border-border">
               <div>
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground mb-6">
                     <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                     <span>Active for Work</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground leading-tight mb-4">
                     Have a{" "}
                     <span className="text-muted-foreground">Great Idea?</span>
                  </h3>

                  <p className="text-sm text-muted-foreground leading-relaxed">
                     Send me a message and let&apos;s turn your vision into
                     reality.
                  </p>
               </div>

               <div className="pt-6 border-t border-border">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                     Response time · 24–48 hours
                  </p>
               </div>
            </div>

            <div className="md:col-span-7 p-8 sm:p-10 relative">
               <AnimatePresence>
                  {isSuccess && (
                     <motion.div
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-0 z-20 bg-card flex flex-col items-center justify-center p-10 text-center">
                        <CheckCircle2
                           size={48}
                           className="text-foreground mb-4"
                        />
                        <h4 className="text-xl font-semibold tracking-tight text-foreground">
                           Message Sent
                        </h4>
                        <p className="text-sm text-muted-foreground mt-2 max-w-xs">
                           Thanks, John Carl will get back to you soon.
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

               <form ref={formRef} action={handleSubmit} className="space-y-5">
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
                        Additional Details
                     </label>
                     <Textarea
                        id="contact-message"
                        name="message"
                        maxLength={2000}
                        placeholder="Tell me more about your project..."
                        required
                        className="h-32 resize-none rounded-lg bg-background border border-border focus-visible:border-foreground text-foreground placeholder:text-muted-foreground transition-colors duration-200"
                     />
                  </div>

                  <HumanCaptcha
                     onVerifiedChange={setCaptchaVerified}
                     resetSignal={captchaReset}
                  />

                  <Button
                     type="submit"
                     disabled={isPending || !captchaVerified}
                     className="cursor-pointer group w-full h-11 rounded-lg bg-foreground text-background hover:bg-foreground/90 font-mono text-xs uppercase tracking-[0.18em] transition-colors duration-200 active:scale-[0.97] flex items-center justify-center gap-2">
                     <span>{isPending ? "Sending..." : "Say Hello"}</span>
                     {!isPending && (
                        <Send
                           size={14}
                           className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                     )}
                  </Button>
               </form>
            </div>
         </motion.div>
      </section>
   );
}
