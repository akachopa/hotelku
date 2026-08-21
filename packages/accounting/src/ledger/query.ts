import { and, eq, gte, lte, sql } from "drizzle-orm";
import {
  accountingPeriods,
  chartOfAccounts,
  journalEntries,
  journalLines,
  scenarioJournalEntries,
  scenarioJournalLines,
  type Db,
} from "@neraca/database";
import { AppError, type AccountType } from "@neraca/shared";
import { aggregateBalances, type LedgerLine } from "./balance";

export async function loadOfficialLines(
  db: Db,
  companyId: string,
  from: string | undefined,
  to: string,
): Promise<LedgerLine[]> {
  const filters = [
    eq(journalEntries.companyId, companyId),
    sql`${journalEntries.status} in ('POSTED', 'REVERSED')`,
    lte(journalEntries.journalDate, to),
  ];
  if (from) filters.push(gte(journalEntries.journalDate, from));

  const rows = await db
    .select({
      accountId: journalLines.accountId,
      accountCode: chartOfAccounts.code,
      accountName: chartOfAccounts.name,
      accountType: chartOfAccounts.accountType,
      reportGroup: chartOfAccounts.reportGroup,
      cashFlowCategory: chartOfAccounts.cashFlowCategory,
      debit: journalLines.baseDebit,
      credit: journalLines.baseCredit,
      journalDate: journalEntries.journalDate,
      journalId: journalEntries.id,
      journalNumber: journalEntries.journalNumber,
      sourceTransactionId: journalLines.sourceTransactionId,
      description: journalLines.description,
      scenarioId: journalEntries.scenarioId,
    })
    .from(journalLines)
    .innerJoin(journalEntries, eq(journalLines.journalEntryId, journalEntries.id))
    .innerJoin(chartOfAccounts, eq(journalLines.accountId, chartOfAccounts.id))
    .where(and(...filters));

  return rows
    .filter((row) => !row.scenarioId)
    .map((row) => ({
      accountId: row.accountId,
      accountCode: row.accountCode,
      accountName: row.accountName,
      accountType: row.accountType as AccountType,
      reportGroup: row.reportGroup,
      cashFlowCategory: row.cashFlowCategory,
      debit: row.debit,
      credit: row.credit,
      journalDate: row.journalDate,
      journalId: row.journalId,
      journalNumber: row.journalNumber,
      sourceTransactionId: row.sourceTransactionId,
      description: row.description,
      official: true,
    }));
}

export async function loadScenarioLines(
  db: Db,
  companyId: string,
  scenarioId: string,
  from: string | undefined,
  to: string,
) {
  const filters = [
    eq(scenarioJournalEntries.companyId, companyId),
    eq(scenarioJournalEntries.scenarioId, scenarioId),
    lte(scenarioJournalEntries.journalDate, to),
  ];
  if (from) filters.push(gte(scenarioJournalEntries.journalDate, from));

  const rows = await db
    .select({
      accountId: scenarioJournalLines.accountId,
      accountCode: chartOfAccounts.code,
      accountName: chartOfAccounts.name,
      accountType: chartOfAccounts.accountType,
      reportGroup: chartOfAccounts.reportGroup,
      cashFlowCategory: chartOfAccounts.cashFlowCategory,
      debit: scenarioJournalLines.debit,
      credit: scenarioJournalLines.credit,
      journalDate: scenarioJournalEntries.journalDate,
      journalId: scenarioJournalEntries.id,
      description: scenarioJournalLines.description,
    })
    .from(scenarioJournalLines)
    .innerJoin(scenarioJournalEntries, eq(scenarioJournalLines.scenarioJournalId, scenarioJournalEntries.id))
    .innerJoin(chartOfAccounts, eq(scenarioJournalLines.accountId, chartOfAccounts.id))
    .where(and(...filters));

  return rows.map(
    (row) =>
      ({
        accountId: row.accountId,
        accountCode: row.accountCode,
        accountName: row.accountName,
        accountType: row.accountType as AccountType,
        reportGroup: row.reportGroup,
        cashFlowCategory: row.cashFlowCategory,
        debit: row.debit,
        credit: row.credit,
        journalDate: row.journalDate,
        journalId: row.journalId,
        journalNumber: "SCENARIO",
        sourceTransactionId: null,
        description: row.description,
        official: false,
      }) satisfies LedgerLine,
  );
}

export async function loadLedger(
  db: Db,
  input: { companyId: string; from?: string; to: string; scenarioId?: string | null },
) {
  const official = await loadOfficialLines(db, input.companyId, input.from, input.to);
  if (!input.scenarioId) return official;
  const overlay = await loadScenarioLines(db, input.companyId, input.scenarioId, input.from, input.to);
  return [...official, ...overlay];
}

export async function getPeriodStatus(db: Db, companyId: string, journalDate: string) {
  const [period] = await db
    .select()
    .from(accountingPeriods)
    .where(
      and(
        eq(accountingPeriods.companyId, companyId),
        lte(accountingPeriods.startDate, journalDate),
        gte(accountingPeriods.endDate, journalDate),
      ),
    )
    .limit(1);
  if (!period) {
    throw new AppError("PERIOD_NOT_FOUND", "Periode akuntansi tidak ditemukan untuk tanggal jurnal.");
  }
  return period;
}

export function assertPeriodAllowsPosting(status: string) {
  if (status === "CLOSED") {
    throw new AppError("PERIOD_CLOSED", "Periode sudah ditutup. Posting ditolak.");
  }
}

export { aggregateBalances };
