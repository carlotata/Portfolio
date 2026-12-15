"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const resend = new Resend(process.env.RESEND_API_KEY);

// Official Cloudflare Turnstile "Always Passes" test secret for local dev only
const DEV_TEST_SECRET_KEY = "1x0000000000000000000000000000000AA";

const ALLOWED_SUBJECTS = new Set([
   "Web Application",
   "UI/UX Design",
   "Landing Page",
   "Collaboration",
   "Freelance",
   "Other",
]);

const SCRIPT_INJECTION_REGEX =
   /(<\s*(script|iframe|object|embed|svg|style|form|meta|link)\b|javascript\s*:|data\s*:\s*text\/html|on(error|load|click|mouseover|focus|submit)\s*=)/i;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Server-side contact rate limiting: max 3 messages per 10 minutes + 30s burst cooldown per IP
const CONTACT_WINDOW_MS = 10 * 60_000;
const CONTACT_BURST_MS = 30_000;
const CONTACT_MAX_PER_WINDOW = 3;

interface ContactRateEntry {
   count: number;
   windowStart: number;
   lastRequest: number;
}

const contactRateMap = new Map<string, ContactRateEntry>();

const upstashRedis =
   process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
      ? Redis.fromEnv()
      : null;

const upstashContactBurst = upstashRedis
   ? new Ratelimit({
        redis: upstashRedis,
        limiter: Ratelimit.fixedWindow(1, "30 s"),
        prefix: "portfolio:contact:burst",
     })
   : null;

const upstashContactWindow = upstashRedis
   ? new Ratelimit({
        redis: upstashRedis,
        limiter: Ratelimit.slidingWindow(CONTACT_MAX_PER_WINDOW, "600 s"),
        prefix: "portfolio:contact:window",
     })
   : null;

async function checkContactRateLimit(
   ip: string,
): Promise<{ limited: boolean; error?: string }> {
   if (upstashContactBurst && upstashContactWindow) {
      try {
         const burst = await upstashContactBurst.limit(ip);
         if (!burst.success) {
            return {
               limited: true,
               error: "Please wait 30 seconds before sending another message.",
            };
         }
         const windowRes = await upstashContactWindow.limit(ip);
         if (!windowRes.success) {
            return {
               limited: true,
               error: "Too many messages sent. Please try again in 10 minutes.",
            };
         }
         return { limited: false };
      } catch {
         // Fall back to in-memory limiter if Upstash is temporarily unreachable
      }
   }

   const now = Date.now();
   const entry = contactRateMap.get(ip);

   if (entry && now - entry.lastRequest < CONTACT_BURST_MS) {
      return {
         limited: true,
         error: "Please wait 30 seconds before sending another message.",
      };
   }

   if (!entry || now - entry.windowStart > CONTACT_WINDOW_MS) {
      contactRateMap.set(ip, { count: 1, windowStart: now, lastRequest: now });
      return { limited: false };
   }

   if (entry.count >= CONTACT_MAX_PER_WINDOW) {
      return {
         limited: true,
         error: "Too many messages sent. Please try again in 10 minutes.",
      };
   }

   entry.count += 1;
   entry.lastRequest = now;
   return { limited: false };
}

function sanitizePlainText(value: string): string {
   return value
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .trim();
}

async function verifyTurnstileToken(
   token: string,
   ip: string,
): Promise<boolean> {
   const secret =
      process.env.TURNSTILE_SECRET_KEY ||
      (process.env.NODE_ENV !== "production" ? DEV_TEST_SECRET_KEY : "");

   if (!secret || !token) return false;

   try {
      const body = new URLSearchParams({
         secret,
         response: token,
         ...(ip && ip !== "unknown" ? { remoteip: ip } : {}),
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
   const reqHeaders = await headers();
   const ip =
      reqHeaders.get("x-forwarded-for")?.split(",")[0].trim() ??
      reqHeaders.get("x-real-ip")?.trim() ??
      "unknown";

   // 0. Origin verification in production
   if (process.env.NODE_ENV === "production") {
      const origin = reqHeaders.get("origin");
      const host = reqHeaders.get("host");
      if (origin && host) {
         try {
            if (new URL(origin).host !== host) {
               return { error: "Forbidden request origin." };
            }
         } catch {
            return { error: "Forbidden request origin." };
         }
      }
   }

   // 1. Server-side rate limit
   const rateCheck = await checkContactRateLimit(ip);
   if (rateCheck.limited) {
      return { error: rateCheck.error ?? "Too many requests. Please wait." };
   }

   // 2. Honeypot trap
   const honeypot = String(formData.get("website") ?? "").trim();
   if (honeypot.length > 0) {
      return { error: "Verification failed." };
   }

   // 3. Real Cloudflare Turnstile server-side verification
   const turnstileToken = String(
      formData.get("cf-turnstile-response") ?? "",
   ).trim();
   const isHuman = await verifyTurnstileToken(turnstileToken, ip);
   if (!isHuman) {
      return { error: "Please complete the 'I'm not a robot' verification." };
   }

   // 4. Field extraction & sanitization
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
      return { error: "Please fill out all required fields." };
   }

   if (name.length < 2 || name.length > 100) {
      return { error: "Please enter a valid name (2–100 characters)." };
   }

   if (!EMAIL_REGEX.test(email) || email.length > 160) {
      return { error: "Please enter a valid email address." };
   }

   if (!ALLOWED_SUBJECTS.has(subject)) {
      return { error: "Please select a valid project/subject option." };
   }

   if (message.length < 10 || message.length > 2000) {
      return { error: "Message must be between 10 and 2,000 characters." };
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
