import { and, eq, like } from "drizzle-orm";
import {
  auditEvents,
  journalEntries,
  journalLines,
  newId,
  type Db,
} from "@neraca/database";
import { AppError, moneyString } from "@neraca/shared";
import { assertBalanced, reverseLines, type DraftLine } from "./balance";
import { assertPeriodAllowsPosting, getPeriodStatus } from "../ledger/query";

export async function nextJournalNumber(db: Db, companyId: string, journalDate: string, prefix = "JV") {
  const year = journalDate.slice(0, 4);
  const month = journalDate.slice(5, 7);
  const pattern = `${prefix}/${year}/${month}/%`;
  const rows = await db
    .select({ journalNumber: journalEntries.journalNumber })
    .from(journalEntries)
    .where(and(eq(journalEntries.companyId, companyId), like(journalEntries.journalNumber, pattern)));
  const max = rows.reduce((current, row) => {
    const seq = Number(row.journalNumber.split("/").at(-1) ?? "0");
    return Number.isFinite(seq) ? Math.max(current, seq) : current;
  }, 0);
  return `${prefix}/${year}/${month}/${String(max + 1).padStart(6, "0")}`;
}

export type PostJournalInput = {
  tenantId: string;
  companyId: string;
  actorUserId: string;
  journalDate: string;
  description: string;
  lines: DraftLine[];
  journalType?: string;
  sourceType?: string;
  sourceId?: string;
  idempotencyKey?: string;
  requestId?: string;
};

export async function postJournal(db: Db, input: PostJournalInput) {
  assertBalanced(input.lines);
  const period = await getPeriodStatus(db, input.companyId, input.journalDate);
  assertPeriodAllowsPosting(period.status);

  if (input.idempotencyKey) {
    const [existing] = await db
      .select()
      .from(journalEntries)
      .where(and(eq(journalEntries.companyId, input.companyId), eq(journalEntries.idempotencyKey, input.idempotencyKey)))
      .limit(1);
    if (existing) return existing;
  }

  const id = newId();
  const number = await nextJournalNumber(db, input.companyId, input.journalDate);

  await db.transaction(async (tx) => {
    await tx.insert(journalEntries).values({
      id,
      tenantId: input.tenantId,
      companyId: input.companyId,
      journalNumber: number,
      journalDate: input.journalDate,
      journalType: input.journalType ?? "STANDARD",
      sourceType: input.sourceType,
      sourceId: input.sourceId,
      description: input.description,
      status: "POSTED",
      postedAt: new Date(),
      postedBy: input.actorUserId,
      periodId: period.id,
      idempotencyKey: input.idempotencyKey,
      createdBy: input.actorUserId,
    });
    let lineNo = 1;
    for (const line of input.lines) {
      await tx.insert(journalLines).values({
        id: newId(),
        tenantId: input.tenantId,
        companyId: input.companyId,
        journalEntryId: id,
        lineNo: lineNo++,
        accountId: line.accountId,
        debit: moneyString(line.debit),
        credit: moneyString(line.credit),
        baseDebit: moneyString(line.debit),
        baseCredit: moneyString(line.credit),
        sourceTransactionId: input.sourceId,
        description: line.description ?? input.description,
      });
    }
    await tx.insert(auditEvents).values({
      id: newId(),
      tenantId: input.tenantId,
      companyId: input.companyId,
      actorUserId: input.actorUserId,
      action: "JOURNAL_POSTED",
      entityType: "journal_entry",
      entityId: id,
      afterJson: { journalNumber: number, description: input.description },
      requestId: input.requestId,
    });
  });

  const [posted] = await db.select().from(journalEntries).where(eq(journalEntries.id, id)).limit(1);
  return posted!;
}

export async function reverseJournal(
  db: Db,
  input: { journalId: string; actorUserId: string; reason: string; requestId?: string },
) {
  const [journal] = await db.select().from(journalEntries).where(eq(journalEntries.id, input.journalId)).limit(1);
  if (!journal) throw new AppError("JOURNAL_NOT_FOUND", "Jurnal tidak ditemukan.", 404);
  if (journal.status !== "POSTED") {
    throw new AppError("JOURNAL_NOT_POSTED", "Hanya jurnal posted yang dapat direversal.");
  }
  if (journal.reversedById) {
    throw new AppError("JOURNAL_ALREADY_REVERSED", "Jurnal sudah direversal.");
  }
  const lines = await db.select().from(journalLines).where(eq(journalLines.journalEntryId, journal.id));
  const reversed = await postJournal(db, {
    tenantId: journal.tenantId,
    companyId: journal.companyId,
    actorUserId: input.actorUserId,
    journalDate: journal.journalDate,
    description: `Reversal ${journal.journalNumber}: ${input.reason}`,
    journalType: "REVERSAL",
    sourceType: journal.sourceType ?? undefined,
    sourceId: journal.sourceId ?? undefined,
    lines: reverseLines(
      lines.map((line) => ({
        accountId: line.accountId,
        debit: line.debit,
        credit: line.credit,
        description: line.description ?? journal.description,
      })),
    ),
    requestId: input.requestId,
  });

  await db
    .update(journalEntries)
    .set({ reversedById: reversed.id, status: "REVERSED", updatedAt: new Date() })
    .where(eq(journalEntries.id, journal.id));
  await db
    .update(journalEntries)
    .set({ reversalOfId: journal.id, updatedAt: new Date() })
    .where(eq(journalEntries.id, reversed.id));
  await db.insert(auditEvents).values({
    id: newId(),
    tenantId: journal.tenantId,
    companyId: journal.companyId,
    actorUserId: input.actorUserId,
    action: "JOURNAL_REVERSED",
    entityType: "journal_entry",
    entityId: journal.id,
    reason: input.reason,
    afterJson: { reversalId: reversed.id },
    requestId: input.requestId,
  });
  return reversed;
}

export async function assertJournalImmutable(db: Db, journalId: string) {
  const [journal] = await db.select().from(journalEntries).where(eq(journalEntries.id, journalId)).limit(1);
  if (!journal) throw new AppError("JOURNAL_NOT_FOUND", "Jurnal tidak ditemukan.", 404);
  if (journal.status === "POSTED" || journal.status === "REVERSED") {
    throw new AppError("JOURNAL_IMMUTABLE", "Jurnal posted tidak dapat diubah atau dihapus.");
  }
  return journal;
}

export function mutatePostedGuard(status: string) {
  if (status === "POSTED" || status === "REVERSED") {
    throw new AppError("JOURNAL_IMMUTABLE", "Jurnal posted tidak dapat diubah atau dihapus.");
  }
}
