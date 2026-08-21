import { desc, eq } from "drizzle-orm";
import { auditEvents, newId, type Db } from "@neraca/database";

export async function recordAudit(
  db: Db,
  event: {
    tenantId?: string | null;
    companyId?: string | null;
    actorUserId?: string | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    beforeJson?: unknown;
    afterJson?: unknown;
    reason?: string;
    requestId?: string;
    ipHash?: string;
    userAgent?: string;
  },
) {
  await db.insert(auditEvents).values({
    id: newId(),
    tenantId: event.tenantId ?? null,
    companyId: event.companyId ?? null,
    actorUserId: event.actorUserId ?? null,
    action: event.action,
    entityType: event.entityType,
    entityId: event.entityId ?? null,
    beforeJson: event.beforeJson as never,
    afterJson: event.afterJson as never,
    reason: event.reason,
    requestId: event.requestId,
    ipHash: event.ipHash,
    userAgent: event.userAgent,
  });
}

export async function listAudit(db: Db, companyId: string, limit = 100) {
  return db
    .select()
    .from(auditEvents)
    .where(eq(auditEvents.companyId, companyId))
    .orderBy(desc(auditEvents.createdAt))
    .limit(limit);
}
