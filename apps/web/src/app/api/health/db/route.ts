import { getDb, users } from "@neraca/database";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const db = await getDb();
    await db.select({ id: users.id }).from(users).limit(1);
    return NextResponse.json({ ok: true, db: "up" });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error) }, { status: 503 });
  }
}
