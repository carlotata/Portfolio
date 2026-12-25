"use server";

import { createHash } from "crypto";
import { resolveMx } from "dns/promises";
import { headers } from "next/headers";
import { Resend } from "resend";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const resend = new Resend(process.env.RESEND_API_KEY);
const POW_PREFIX = "000";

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

async function hasValidEmailDomain(email: string): Promise<boolean> {
   const domain = email.split("@")[1]?.toLowerCase().trim();
   if (!domain) return false;
   try {
      const records = await resolveMx(domain);
      return Array.isArray(records) && records.length > 0;
   } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      // Reject clearly non-existent or non-mail domains; allow transient DNS timeouts
      if (code === "ENOTFOUND" || code === "ENODATA" || code === "NXDOMAIN") {
         return false;
      }
      return true;
   }
}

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

function verifyProofOfWork(
   salt: string,
   nonce: string,
   issuedAt: string,
): boolean {
   if (!salt || !nonce || !issuedAt) return false;
   if (!/^[a-f0-9]{24}$/i.test(salt) || !/^\d+$/.test(nonce)) return false;

   const ts = Number.parseInt(issuedAt, 10);
   if (Number.isNaN(ts)) return false;
   const ageMs = Date.now() - ts;
   // Challenge must be solved within the last 10 minutes
   if (ageMs < 0 || ageMs > 10 * 60_000) return false;

   const hash = createHash("sha256")
      .update(`${salt}:${issuedAt}:${nonce}`)
      .digest("hex");
   return hash.startsWith(POW_PREFIX);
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

   // 3. Cryptographic SHA-256 Proof-of-Work verification
   const powSalt = String(formData.get("powSalt") ?? "").trim();
   const powNonce = String(formData.get("powNonce") ?? "").trim();
   const powIssuedAt = String(formData.get("powIssuedAt") ?? "").trim();
   if (!verifyProofOfWork(powSalt, powNonce, powIssuedAt)) {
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

   const domainValid = await hasValidEmailDomain(email);
   if (!domainValid) {
      return {
         error: "That email domain doesn't seem to accept mail. Please double-check your address.",
      };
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
