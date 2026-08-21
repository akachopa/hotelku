"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import {
  accountingPeriods,
  accountingTreatments,
  aiFeedback,
  aiPredictions,
  aiRuns,
  chartOfAccounts,
  getDb,
  importBatches,
  importRows,
  journalCandidateLines,
  journalCandidates,
  journalEntries,
  newId,
  sourceTransactions,
} from "@neraca/database";
import { SESSION_COOKIE, login as authLogin, logout as authLogout } from "@neraca/auth";
import { recordAudit } from "@neraca/audit";
import { getAIProvider } from "@neraca/ai";
import { applyMapping, guessMapping, parseCsv, parseXlsx, rowDedupeHash, type ColumnMapping } from "@neraca/imports";
import { executeRules } from "@neraca/accounting";
import { assertAllocationsMatch } from "@neraca/accounting";
import { postJournal, reverseJournal } from "@neraca/accounting";
import { moneyString, normalizeDescription } from "@neraca/shared";
import { putObject, objectKey, assertAllowedUpload } from "@neraca/storage";
import { currentContext } from "./session";
import { ruleRowsToEngine } from "./rules-load";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const db = await getDb();
  const result = await authLogin(db, email, password);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, result.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  await recordAudit(db, {
    actorUserId: result.user.id,
    action: "USER_LOGIN",
    entityType: "user",
    entityId: result.user.id,
  });
  redirect("/app");
}

export async function logoutAction() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const db = await getDb();
  if (token) await authLogout(db, token);
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}

export async function setPeriodAction(formData: FormData) {
  const period = String(formData.get("period") ?? "2026-08");
  (await cookies()).set("neraca_period", period, { path: "/" });
  revalidatePath("/app");
}

export async function classifyTransactionAction(id: string) {
  const ctx = await currentContext();
  const [tx] = await ctx.db.select().from(sourceTransactions).where(and(eq(sourceTransactions.id, id), eq(sourceTransactions.companyId, ctx.companyId)));
  if (!tx) return;
  const accounts = await ctx.db.select().from(chartOfAccounts).where(eq(chartOfAccounts.companyId, ctx.companyId));
  const engineRules = await ruleRowsToEngine(ctx.db, ctx.companyId);
  const matched = executeRules(engineRules, {
    description: tx.descriptionRaw,
    amount: tx.amountBase,
    direction: tx.direction,
    party: tx.counterpartyRaw,
    sourceType: tx.sourceType,
  });
  let accountCode = matched.accountCode;
  let treatment = matched.treatment;
  let confidence = matched.winner ? "0.9800" : undefined;
  let reason = matched.winner ? `Rule: ${matched.winner.name}` : undefined;
  let source: "RULE" | "AI" = matched.winner ? "RULE" : "AI";
  if (!matched.skipAi || !matched.winner) {
    const ai = getAIProvider();
    const result = await ai.classifyTransaction({
      description: tx.descriptionRaw,
      amount: tx.amountBase,
      direction: tx.direction,
      party: tx.counterpartyRaw,
      accounts: accounts.map((a) => ({ code: a.code, name: a.name })),
    });
    accountCode = accountCode ?? result.suggestedAccountCode;
    treatment = treatment ?? result.transactionType;
    confidence = result.confidence.toFixed(4);
    reason = result.reason;
    source = matched.winner ? "RULE" : "AI";
    const runId = newId();
    await ctx.db.insert(aiRuns).values({
      id: runId,
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      provider: process.env.OPENAI_API_KEY ? "openai" : "heuristic",
      model: process.env.OPENAI_MODEL_FAST || "heuristic",
      promptVersion: "classify-transaction@1.0.0",
      purpose: "classify",
      inputReference: tx.id,
      structuredOutput: result,
      confidence: result.confidence.toFixed(4),
      status: "COMPLETED",
    });
    await ctx.db.insert(aiPredictions).values({
      id: newId(),
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      aiRunId: runId,
      sourceTransactionId: tx.id,
      suggestedAccountCode: result.suggestedAccountCode,
      treatmentType: result.transactionType,
      partyName: result.partyName,
      confidence: result.confidence.toFixed(4),
      reason: result.reason,
      requiresReview: result.requiresReview,
    });
  }
  const account = accounts.find((item) => item.code === accountCode);
  await ctx.db
    .update(sourceTransactions)
    .set({
      suggestedAccountId: account?.id,
      suggestedTreatment: treatment,
      confidence,
      suggestionReason: reason,
      classificationStatus: Number(confidence ?? 0) >= 0.8 && Number(confidence ?? 0) < 0.95 ? "AI_SUGGESTED" : Number(confidence ?? 0) >= 0.95 ? "RULE_MATCHED" : "NEEDS_REVIEW",
      requiresReview: Number(confidence ?? 0) < 0.95,
      processingStatus: "REVIEW_READY",
      updatedAt: new Date(),
    })
    .where(eq(sourceTransactions.id, tx.id));
  await recordAudit(ctx.db, {
    tenantId: ctx.tenantId,
    companyId: ctx.companyId,
    actorUserId: ctx.user.id,
    action: "AI_CLASSIFIED",
    entityType: "source_transaction",
    entityId: tx.id,
    afterJson: { accountCode, treatment, source, reason },
  });
  revalidatePath("/app/transactions");
  revalidatePath("/app/review");
}

export async function approveAndPostAction(formData: FormData) {
  const ctx = await currentContext();
  const id = String(formData.get("id"));
  const accountId = String(formData.get("accountId"));
  const treatment = String(formData.get("treatment") || "EXPENSE");
  const reason = String(formData.get("reason") || "Disetujui reviewer");
  const [tx] = await ctx.db.select().from(sourceTransactions).where(and(eq(sourceTransactions.id, id), eq(sourceTransactions.companyId, ctx.companyId)));
  if (!tx) return;
  const accounts = await ctx.db.select().from(chartOfAccounts).where(eq(chartOfAccounts.companyId, ctx.companyId));
  const bankAccount = tx.bankAccountId
    ? (await ctx.db.select().from(chartOfAccounts).where(eq(chartOfAccounts.companyId, ctx.companyId))).find((a) => a.id)
    : undefined;
  const cash =
    accounts.find((a) => a.code === "1002" && tx.bankAccountId)?.id ??
    accounts.find((a) => a.code === "1002")?.id ??
    accounts.find((a) => a.code === "1001")?.id;
  if (!cash) throw new Error("Akun kas/bank tidak ditemukan");

  const original = tx.suggestedAccountId;
  await ctx.db.insert(accountingTreatments).values({
    id: newId(),
    tenantId: ctx.tenantId,
    companyId: ctx.companyId,
    sourceTransactionId: tx.id,
    treatmentType: treatment,
    accountId,
    amount: tx.amountBase,
    percentage: "100.0000",
    reason,
    decidedBy: ctx.user.id,
    decisionSource: "USER",
    isOfficial: true,
  });
  if (original && original !== accountId) {
    const prev = accounts.find((a) => a.id === original);
    const next = accounts.find((a) => a.id === accountId);
    await ctx.db.insert(aiFeedback).values({
      id: newId(),
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      sourceTransactionId: tx.id,
      originalAccountCode: prev?.code,
      correctedAccountCode: next?.code,
      originalTreatment: tx.suggestedTreatment,
      correctedTreatment: treatment,
      createdBy: ctx.user.id,
    });
  }

  const debitAccount = tx.direction === "OUT" ? accountId : cash;
  const creditAccount = tx.direction === "OUT" ? cash : accountId;
  await postJournal(ctx.db, {
    tenantId: ctx.tenantId,
    companyId: ctx.companyId,
    actorUserId: ctx.user.id,
    journalDate: tx.transactionDate,
    description: tx.descriptionOverride || tx.descriptionRaw,
    sourceType: tx.sourceType,
    sourceId: tx.id,
    idempotencyKey: `post-tx-${tx.id}`,
    lines: [
      { accountId: debitAccount, debit: tx.amountBase, credit: "0", description: tx.descriptionRaw },
      { accountId: creditAccount, debit: "0", credit: tx.amountBase, description: tx.descriptionRaw },
    ],
  });
  await ctx.db
    .update(sourceTransactions)
    .set({
      classificationStatus: "CLASSIFIED",
      requiresReview: false,
      suggestedAccountId: accountId,
      suggestedTreatment: treatment,
      version: tx.version + 1,
      updatedAt: new Date(),
    })
    .where(eq(sourceTransactions.id, tx.id));
  await recordAudit(ctx.db, {
    tenantId: ctx.tenantId,
    companyId: ctx.companyId,
    actorUserId: ctx.user.id,
    action: "TRANSACTION_APPROVED",
    entityType: "source_transaction",
    entityId: tx.id,
    reason,
    beforeJson: { accountId: original },
    afterJson: { accountId, treatment },
  });
  revalidatePath("/app");
}

export async function splitAndPostAction(formData: FormData) {
  const ctx = await currentContext();
  const id = String(formData.get("id"));
  const raw = String(formData.get("splits") ?? "[]");
  const splits = JSON.parse(raw) as Array<{ accountId: string; amount: string; treatment: string }>;
  const [tx] = await ctx.db.select().from(sourceTransactions).where(eq(sourceTransactions.id, id));
  if (!tx || tx.companyId !== ctx.companyId) return;
  assertAllocationsMatch(tx.amountBase, splits.map((s) => s.amount));
  const accounts = await ctx.db.select().from(chartOfAccounts).where(eq(chartOfAccounts.companyId, ctx.companyId));
  const cash = accounts.find((a) => a.code === "1002")?.id;
  if (!cash) throw new Error("Akun bank tidak ditemukan");
  const lines = splits.map((split) => ({
    accountId: split.accountId,
    debit: tx.direction === "OUT" ? split.amount : "0",
    credit: tx.direction === "OUT" ? "0" : split.amount,
    description: tx.descriptionRaw,
  }));
  lines.push({
    accountId: cash,
    debit: tx.direction === "OUT" ? "0" : tx.amountBase,
    credit: tx.direction === "OUT" ? tx.amountBase : "0",
    description: tx.descriptionRaw,
  });
  await postJournal(ctx.db, {
    tenantId: ctx.tenantId,
    companyId: ctx.companyId,
    actorUserId: ctx.user.id,
    journalDate: tx.transactionDate,
    description: `Split ${tx.descriptionRaw}`,
    sourceType: tx.sourceType,
    sourceId: tx.id,
    idempotencyKey: `split-tx-${tx.id}`,
    lines,
  });
  await ctx.db
    .update(sourceTransactions)
    .set({ classificationStatus: "CLASSIFIED", requiresReview: false, updatedAt: new Date() })
    .where(eq(sourceTransactions.id, tx.id));
  revalidatePath("/app/transactions");
}

export async function reverseJournalAction(formData: FormData) {
  const ctx = await currentContext();
  const id = String(formData.get("id"));
  const reason = String(formData.get("reason") || "Koreksi");
  const [journal] = await ctx.db
    .select()
    .from(journalEntries)
    .where(and(eq(journalEntries.id, id), eq(journalEntries.companyId, ctx.companyId)));
  if (!journal) return;
  await reverseJournal(ctx.db, { journalId: journal.id, actorUserId: ctx.user.id, reason });
  revalidatePath("/app/journals");
}

export async function importStatementAction(formData: FormData) {
  const ctx = await currentContext();
  const file = formData.get("file");
  if (!(file instanceof File)) return;
  assertAllowedUpload(file.type || "text/csv", file.size);
  const buffer = Buffer.from(await file.arrayBuffer());
  const year = ctx.period.slice(0, 4);
  const stored = await putObject(objectKey(ctx.tenantId, ctx.companyId, year, file.name), buffer, file.type || "text/csv");
  const parsed = file.name.endsWith(".csv") || file.type.includes("csv")
    ? await parseCsv(buffer.toString("utf8"))
    : await parseXlsx(buffer);
  const guessed = guessMapping(parsed.headers);
  const mapping: ColumnMapping = {
    transactionDate: String(formData.get("transactionDate") || guessed.transactionDate || parsed.headers[0]),
    description: String(formData.get("description") || guessed.description || parsed.headers[1]),
    amount: (formData.get("amount") ? String(formData.get("amount")) : guessed.amount) || undefined,
    debit: (formData.get("debit") ? String(formData.get("debit")) : guessed.debit) || undefined,
    credit: (formData.get("credit") ? String(formData.get("credit")) : guessed.credit) || undefined,
    externalReference: guessed.externalReference,
    party: guessed.party,
  };
  const batchId = newId();
  await ctx.db.insert(importBatches).values({
    id: batchId,
    tenantId: ctx.tenantId,
    companyId: ctx.companyId,
    sourceType: "BANK_STATEMENT",
    fileName: file.name,
    storageKey: stored.key,
    mimeType: file.type,
    mappingJson: mapping,
    status: "PROCESSING",
    totalRows: parsed.rows.length,
    createdBy: ctx.user.id,
  });
  const existing = await ctx.db.select({ hash: sourceTransactions.dedupeHash }).from(sourceTransactions).where(eq(sourceTransactions.companyId, ctx.companyId));
  const hashes = new Set(existing.map((row) => row.hash));
  let imported = 0;
  let duplicates = 0;
  let rowNumber = 1;
  for (const raw of parsed.rows) {
    const mapped = applyMapping(raw, mapping);
    const hash = rowDedupeHash(ctx.companyId, mapped);
    const duplicate = hashes.has(hash);
    const txId = newId();
    await ctx.db.insert(importRows).values({
      id: newId(),
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      batchId,
      rowNumber,
      originalJson: raw,
      normalizedJson: mapped as never,
      status: duplicate ? "DUPLICATE" : "IMPORTED",
      sourceTransactionId: duplicate ? null : txId,
    });
    if (duplicate) {
      duplicates += 1;
    } else {
      await ctx.db.insert(sourceTransactions).values({
        id: txId,
        tenantId: ctx.tenantId,
        companyId: ctx.companyId,
        sourceType: "BANK_STATEMENT",
        externalReference: mapped.externalReference,
        transactionDate: mapped.transactionDate,
        descriptionRaw: mapped.descriptionRaw,
        descriptionNormalized: mapped.descriptionNormalized || normalizeDescription(mapped.descriptionRaw),
        counterpartyRaw: mapped.counterpartyRaw,
        currency: "IDR",
        amountOriginal: moneyString(mapped.amount),
        amountBase: moneyString(mapped.amount),
        direction: mapped.direction,
        importBatchId: batchId,
        importRowNumber: rowNumber,
        dedupeHash: hash,
        duplicateStatus: "UNIQUE",
        processingStatus: "PENDING",
        classificationStatus: "UNCLASSIFIED",
        createdBy: ctx.user.id,
      });
      hashes.add(hash);
      imported += 1;
      await classifyTransactionAction(txId);
    }
    rowNumber += 1;
  }
  await ctx.db
    .update(importBatches)
    .set({
      status: "COMPLETED",
      importedRows: imported,
      duplicateRows: duplicates,
      validRows: imported,
      updatedAt: new Date(),
    })
    .where(eq(importBatches.id, batchId));
  await recordAudit(ctx.db, {
    tenantId: ctx.tenantId,
    companyId: ctx.companyId,
    actorUserId: ctx.user.id,
    action: "TRANSACTION_IMPORTED",
    entityType: "import_batch",
    entityId: batchId,
    afterJson: { imported, duplicates, file: file.name },
  });
  revalidatePath("/app/imports");
  revalidatePath("/app/transactions");
}

export async function closePeriodAction(formData: FormData) {
  const ctx = await currentContext();
  const reason = String(formData.get("reason") || "Month-end close");
  await ctx.db
    .update(accountingPeriods)
    .set({ status: "CLOSED", closedAt: new Date(), closedBy: ctx.user.id, updatedAt: new Date() })
    .where(and(eq(accountingPeriods.companyId, ctx.companyId), eq(accountingPeriods.name, ctx.period)));
  await recordAudit(ctx.db, {
    tenantId: ctx.tenantId,
    companyId: ctx.companyId,
    actorUserId: ctx.user.id,
    action: "PERIOD_CLOSED",
    entityType: "accounting_period",
    entityId: ctx.period,
    reason,
  });
  revalidatePath("/app/closing");
}

export async function reopenPeriodAction(formData: FormData) {
  const ctx = await currentContext();
  const reason = String(formData.get("reason") || "");
  if (!reason) return;
  await ctx.db
    .update(accountingPeriods)
    .set({ status: "OPEN", closedAt: null, closedBy: null, updatedAt: new Date() })
    .where(and(eq(accountingPeriods.companyId, ctx.companyId), eq(accountingPeriods.name, ctx.period)));
  await recordAudit(ctx.db, {
    tenantId: ctx.tenantId,
    companyId: ctx.companyId,
    actorUserId: ctx.user.id,
    action: "PERIOD_REOPENED",
    entityType: "accounting_period",
    entityId: ctx.period,
    reason,
  });
  revalidatePath("/app/closing");
}

void journalCandidates;
void journalCandidateLines;
