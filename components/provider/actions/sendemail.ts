"use server";

import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

// Official Cloudflare Turnstile "Always Passes" test secret for local dev only
const DEV_TEST_SECRET_KEY = "1x0000000000000000000000000000000AA";

const ALLOWED_SUBJECTS = new Set([
   "Web Application",
   "UI/UX Design",
   "Portfolio / Landing Page",
   "Full-Stack Collaboration",
   "Freelance Inquiry",
   "Other",
]);

const SCRIPT_INJECTION_REGEX =
   /(<\s*(script|iframe|object|embed|svg|style)\b|javascript\s*:|on(error|load|click|mouseover|focus)\s*=)/i;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sanitizePlainText(value: string): string {
   return value
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .trim();
}

async function verifyTurnstileToken(token: string): Promise<boolean> {
   const secret =
      process.env.TURNSTILE_SECRET_KEY ||
      (process.env.NODE_ENV !== "production" ? DEV_TEST_SECRET_KEY : "");

   if (!secret || !token) return false;

   try {
      const body = new URLSearchParams({
         secret,
         response: token,
      });

      const res = await fetch(
         "https://challenges.cloudflare.com/turnstile/v0/siteverify",
         {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body,
         },
      );

      if (!res.ok) return false;
      const data = (await res.json()) as { success?: boolean };
      return data.success === true;
   } catch {
      return false;
   }
}

export async function sendEmail(formData: FormData) {
   // 1. Honeypot trap
   const honeypot = String(formData.get("website") ?? "").trim();
   if (honeypot.length > 0) {
      return { error: "Verification failed." };
   }

   // 2. Real Cloudflare Turnstile server-side verification
   const turnstileToken = String(
      formData.get("cf-turnstile-response") ?? "",
   ).trim();
   const isHuman = await verifyTurnstileToken(turnstileToken);
   if (!isHuman) {
      return { error: "Please complete the 'I'm not a robot' verification." };
   }

   // 3. Field extraction & sanitization
   const name = sanitizePlainText(String(formData.get("name") ?? ""));
   const email = sanitizePlainText(String(formData.get("email") ?? "")).replace(
      /[\r\n]/g,
      "",
   );
   const subject = sanitizePlainText(
      String(formData.get("subject") ?? ""),
   ).replace(/[\r\n]/g, "");
   const message = sanitizePlainText(String(formData.get("message") ?? ""));

   if (!name || !email || !subject || !message) {
      return { error: "Please fill out all fields." };
   }

   if (!EMAIL_REGEX.test(email) || email.length > 160) {
      return { error: "Please enter a valid email address." };
   }

   if (!ALLOWED_SUBJECTS.has(subject)) {
      return { error: "Please select a valid project/subject option." };
   }

   if (name.length > 100 || message.length > 2000) {
      return { error: "Input exceeds maximum allowed length." };
   }

   if (
      SCRIPT_INJECTION_REGEX.test(name) ||
      SCRIPT_INJECTION_REGEX.test(message)
   ) {
      return { error: "Invalid characters or script tags detected." };
   }

   try {
      await resend.emails.send({
         from: "Portfolio Contact <onboarding@resend.dev>",
         to: "avisojohn040@gmail.com",
         subject: `New Message from Portfolio: ${subject}`,
         replyTo: email,
         text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
      });

      return { success: true };
   } catch (error) {
      console.error("Email send error:", error);
      return { error: "Failed to send email." };
   }
}
