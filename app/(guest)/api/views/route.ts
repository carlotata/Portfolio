import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VIEWS_TOTAL_KEY = "portfolio:views:total";
const VIEWS_DEDUP_PREFIX = "portfolio:views:dedup:";
const DEDUP_TTL_SECONDS = 60 * 60 * 24; // 24 hours per unique visitor

const BOT_USER_AGENT_REGEX =
   /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|twitterbot|linkedinbot|discordbot|telegrambot|slackbot|applebot|duckduckbot|yandex|baiduspider|semrush|ahrefs|mj12bot|dotbot|petalbot|bytespider|gptbot|claudebot|curl|wget|python-requests|python-urllib|go-http-client|axios|node-fetch|headlesschrome|phantomjs|playwright|puppeteer|lighthouse|pagespeed|vercel-screenshot/i;

const upstashRedis =
   process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
      ? Redis.fromEnv()
      : null;

const viewsRateLimit = upstashRedis
   ? new Ratelimit({
        redis: upstashRedis,
        limiter: Ratelimit.slidingWindow(10, "60 s"),
        prefix: "portfolio:views:rl",
     })
   : null;

// In-memory fallback for local development when Upstash env vars are not set
let memoryTotal = 0;
const memoryDedup = new Map<string, number>();

function pruneMemoryDedup(now: number) {
   for (const [key, expiresAt] of memoryDedup) {
      if (expiresAt <= now) {
         memoryDedup.delete(key);
      }
   }
}

function getClientIp(req: NextRequest): string {
   const forwarded = req.headers.get("x-forwarded-for");
   if (forwarded) {
      const first = forwarded.split(",")[0]?.trim();
      if (first) return first;
   }
   const realIp = req.headers.get("x-real-ip")?.trim();
   if (realIp) return realIp;
   return "unknown";
}

function hashVisitorIp(ip: string): string {
   const salt =
      process.env.VIEWS_HASH_SALT ??
      process.env.UPSTASH_REDIS_REST_TOKEN ??
      "portfolio3c-views-salt";
   return createHash("sha256")
      .update(`${salt}:${ip}`)
      .digest("hex")
      .slice(0, 32);
}

function isBotRequest(req: NextRequest): boolean {
   const ua = req.headers.get("user-agent")?.trim() ?? "";
   if (!ua || ua.length < 10) return true;
   if (BOT_USER_AGENT_REGEX.test(ua)) return true;

   const purpose =
      req.headers.get("purpose") ?? req.headers.get("sec-purpose") ?? "";
   if (purpose.toLowerCase().includes("prefetch")) return true;

   return false;
}

function isAllowedOrigin(req: NextRequest): boolean {
   if (process.env.NODE_ENV !== "production") return true;

   const origin = req.headers.get("origin");
   const host = req.headers.get("host");
   if (!origin || !host) return true;

   try {
      return new URL(origin).host === host;
   } catch {
      return false;
   }
}

async function readCurrentCount(): Promise<number> {
   if (upstashRedis) {
      try {
         const value = await upstashRedis.get<number>(VIEWS_TOTAL_KEY);
         return typeof value === "number" && Number.isFinite(value) ? value : 0;
      } catch {
         return memoryTotal;
      }
   }
   return memoryTotal;
}

export async function GET() {
   const count = await readCurrentCount();
   return NextResponse.json(
      { count },
      { headers: { "Cache-Control": "no-store" } },
   );
}

export async function POST(req: NextRequest) {
   if (!isAllowedOrigin(req)) {
      return NextResponse.json(
         { error: "Forbidden request origin." },
         { status: 403 },
      );
   }

   if (isBotRequest(req)) {
      const count = await readCurrentCount();
      return NextResponse.json(
         { count, counted: false },
         { headers: { "Cache-Control": "no-store" } },
      );
   }

   const ip = getClientIp(req);
   const ipHash = hashVisitorIp(ip);

   if (viewsRateLimit) {
      try {
         const { success } = await viewsRateLimit.limit(ipHash);
         if (!success) {
            const count = await readCurrentCount();
            return NextResponse.json(
               { count, counted: false },
               { status: 429, headers: { "Cache-Control": "no-store" } },
            );
         }
      } catch {
         // Continue if rate-limit check fails transiently
      }
   }

   if (upstashRedis) {
      try {
         const dedupKey = `${VIEWS_DEDUP_PREFIX}${ipHash}`;
         const wasSet = await upstashRedis.set(dedupKey, "1", {
            nx: true,
            ex: DEDUP_TTL_SECONDS,
         });

         if (wasSet === "OK") {
            const count = await upstashRedis.incr(VIEWS_TOTAL_KEY);
            return NextResponse.json(
               { count, counted: true },
               { headers: { "Cache-Control": "no-store" } },
            );
         }

         const count = await readCurrentCount();
         return NextResponse.json(
            { count, counted: false },
            { headers: { "Cache-Control": "no-store" } },
         );
      } catch {
         const count = await readCurrentCount();
         return NextResponse.json(
            { count, counted: false },
            { headers: { "Cache-Control": "no-store" } },
         );
      }
   }

   // Local dev in-memory fallback
   const now = Date.now();
   pruneMemoryDedup(now);

   if (!memoryDedup.has(ipHash)) {
      memoryDedup.set(ipHash, now + DEDUP_TTL_SECONDS * 1000);
      memoryTotal += 1;
      return NextResponse.json(
         { count: memoryTotal, counted: true },
         { headers: { "Cache-Control": "no-store" } },
      );
   }

   return NextResponse.json(
      { count: memoryTotal, counted: false },
      { headers: { "Cache-Control": "no-store" } },
   );
}
