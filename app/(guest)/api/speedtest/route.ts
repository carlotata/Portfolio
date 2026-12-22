import { NextRequest, NextResponse } from "next/server";

const PAYLOAD_BYTES = 1_500_000; // 1.5 MB test chunk
const cachedChunk = new Uint8Array(PAYLOAD_BYTES);

export async function GET(req: NextRequest) {
   const mode = req.nextUrl.searchParams.get("mode");
   if (mode === "ping") {
      return NextResponse.json(
         { ok: true, ts: Date.now() },
         { headers: { "Cache-Control": "no-store" } },
      );
   }

   return new NextResponse(cachedChunk, {
      status: 200,
      headers: {
         "Content-Type": "application/octet-stream",
         "Content-Length": String(PAYLOAD_BYTES),
         "Cache-Control": "no-store",
      },
   });
}
