import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb } from "@neraca/database";
import { SESSION_COOKIE, getMemberships, getSessionUser } from "@neraca/auth";
import { balanceSheet, loadLedger } from "@neraca/accounting";

export async function GET(request: Request) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const db = await getDb();
  const user = await getSessionUser(db, token);
  if (!user) return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Harus masuk." } }, { status: 401 });
  const memberships = await getMemberships(db, user.userId);
  const companyId = memberships[0]?.companyId;
  if (!companyId) return NextResponse.json({ error: { code: "NO_COMPANY", message: "Tidak ada perusahaan." } }, { status: 403 });
  const url = new URL(request.url);
  const to = url.searchParams.get("to") ?? "2026-08-31";
  const scenarioId = url.searchParams.get("scenario");
  const lines = await loadLedger(db, { companyId, to, scenarioId });
  return NextResponse.json({ data: balanceSheet(lines) });
}
