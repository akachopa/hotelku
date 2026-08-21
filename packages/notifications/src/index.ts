import { desc, eq } from "drizzle-orm";
import { newId, notifications, type Db } from "@neraca/database";

export async function notify(
  db: Db,
  input: {
    tenantId: string;
    companyId: string;
    userId?: string;
    title: string;
    body: string;
    href?: string;
  },
) {
  await db.insert(notifications).values({ id: newId(), ...input, isRead: false });
}

export async function listNotifications(db: Db, companyId: string) {
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.companyId, companyId))
    .orderBy(desc(notifications.createdAt))
    .limit(30);
}
