import { and, eq, gt } from "drizzle-orm";
import { companyMembers, hashToken, newId, sessions, users, verifyPassword, type Db } from "@neraca/database";
import { AppError, ROLE_PERMISSIONS, type Permission, type RoleName } from "@neraca/shared";

export const SESSION_COOKIE = "neraca_session";

export async function login(db: Db, email: string, password: string, meta?: { ip?: string; ua?: string }) {
  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new AppError("INVALID_CREDENTIALS", "Email atau kata sandi salah.", 401);
  }
  const token = newId() + newId();
  const sessionId = newId();
  await db.insert(sessions).values({
    id: sessionId,
    userId: user.id,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14),
    ipHash: meta?.ip,
    userAgent: meta?.ua,
  });
  await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));
  return { token, user: { id: user.id, email: user.email, name: user.name } };
}

export async function logout(db: Db, token: string) {
  await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
}

export async function getSessionUser(db: Db, token: string | undefined) {
  if (!token) return null;
  const [row] = await db
    .select({
      sessionId: sessions.id,
      expiresAt: sessions.expiresAt,
      userId: users.id,
      email: users.email,
      name: users.name,
      image: users.image,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);
  if (!row) return null;
  return row;
}

export async function getMemberships(db: Db, userId: string) {
  return db.select().from(companyMembers).where(eq(companyMembers.userId, userId));
}

export function hasPermission(role: RoleName, permission: Permission) {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function assertPermission(role: RoleName, permission: Permission) {
  if (!hasPermission(role, permission)) {
    throw new AppError("FORBIDDEN", "Anda tidak memiliki izin untuk aksi ini.", 403);
  }
}
