import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    storage: process.env.S3_ENDPOINT ? "s3" : "local",
  });
}
