import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { companies, getDb } from "@neraca/database";
import { SESSION_COOKIE, getMemberships, getSessionUser } from "@neraca/auth";
import type { RoleName } from "@neraca/shared";

export async function currentContext() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const db = await getDb();
  const user = await getSessionUser(db, token);
  if (!user) redirect("/login");
  const memberships = await getMemberships(db, user.userId);
  const cookieCompany = (await cookies()).get("neraca_company")?.value;
  const membership = memberships.find((item) => item.companyId === cookieCompany) ?? memberships[0];
  if (!membership) {
    throw new Error("User tidak terhubung ke perusahaan.");
  }
  const [company] = await db.select().from(companies).where(eq(companies.id, membership.companyId)).limit(1);
  const period = (await cookies()).get("neraca_period")?.value ?? "2026-08";
  return {
    db,
    user: { id: user.userId, email: user.email, name: user.name },
    tenantId: membership.tenantId,
    companyId: membership.companyId,
    company: company!,
    role: membership.role as RoleName,
    period,
    memberships,
  };
}

export function periodRange(period: string) {
  const [year, month] = period.split("-");
  const last = new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
  return {
    from: `${period}-01`,
    to: `${period}-${String(last).padStart(2, "0")}`,
    asOf: `${period}-${String(last).padStart(2, "0")}`,
  };
}
