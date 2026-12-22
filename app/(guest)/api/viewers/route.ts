import { NextRequest, NextResponse } from "next/server";

const ACTIVE_TTL_MS = 35_000;
const activeSessions = new Map<string, number>();

function prune(now: number) {
   for (const [id, lastSeen] of activeSessions) {
      if (now - lastSeen > ACTIVE_TTL_MS) {
         activeSessions.delete(id);
      }
   }
}

export async function GET() {
   const now = Date.now();
   prune(now);
   return NextResponse.json({ count: Math.max(1, activeSessions.size) });
}

export async function POST(req: NextRequest) {
   const now = Date.now();
   prune(now);

   try {
      const body = (await req.json()) as { id?: string; leave?: boolean };
      const id =
         typeof body.id === "string" && body.id.length <= 64
            ? body.id
            : undefined;
      if (id) {
         if (body.leave) {
            activeSessions.delete(id);
         } else {
            activeSessions.set(id, now);
         }
      }
   } catch {
      // Ignore malformed body
   }

   return NextResponse.json({ count: Math.max(1, activeSessions.size) });
}
