import { NextResponse } from "next/server";

export async function GET() {
  const url = process.env.REDIS_URL;
  if (!url) return NextResponse.json({ ok: true, redis: "inline-jobs" });
  return NextResponse.json({ ok: true, redis: "configured" });
}
