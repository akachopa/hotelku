import { and, desc, eq, sql } from "drizzle-orm";
import {
  accountingPeriods,
  assets,
  auditEvents,
  bankAccounts,
  budgetLines,
  budgets,
  budgetVersions,
  chartOfAccounts,
  invoices,
  bills,
  journalCandidates,
  journalEntries,
  journalLines,
  notifications,
  parties,
  rules,
  scenarios,
  sourceTransactions,
} from "@neraca/database";
import { loadLedger } from "@neraca/accounting";
import { balanceSheet, cashFlowIndirect, profitAndLoss, trialBalance } from "@neraca/accounting";
import { budgetVariance } from "@neraca/accounting";
import { formatIdr, money } from "@neraca/shared";
import { currentContext, periodRange } from "./session";

export async function dashboardData() {
  const ctx = await currentContext();
  const range = periodRange(ctx.period);
  const ledger = await loadLedger(ctx.db, { companyId: ctx.companyId, from: range.from, to: range.to });
  const ytd = await loadLedger(ctx.db, { companyId: ctx.companyId, to: range.to });
  const pnl = profitAndLoss(ledger);
  const bs = balanceSheet(ytd);
  const pending = await ctx.db
    .select({ count: sql<number>`count(*)` })
    .from(sourceTransactions)
    .where(
      and(
        eq(sourceTransactions.companyId, ctx.companyId),
        sql`${sourceTransactions.classificationStatus} in ('UNCLASSIFIED','NEEDS_REVIEW','AI_SUGGESTED')`,
      ),
    );
  const recent = await ctx.db
    .select()
    .from(sourceTransactions)
    .where(eq(sourceTransactions.companyId, ctx.companyId))
    .orderBy(desc(sourceTransactions.transactionDate))
    .limit(8);
  const notes = await ctx.db
    .select()
    .from(notifications)
    .where(eq(notifications.companyId, ctx.companyId))
    .orderBy(desc(notifications.createdAt))
    .limit(5);

  return {
    ctx,
    range,
    pnl,
    bs,
    pendingReview: Number(pending[0]?.count ?? 0),
    recent,
    notes,
    kpis: [
      { label: "Pendapatan", value: formatIdr(pnl.revenue), tone: "default" },
      { label: "Beban", value: formatIdr(pnl.operatingExpense), tone: "default" },
      { label: "Laba Bersih", value: formatIdr(pnl.netProfit), tone: money(pnl.netProfit).isNegative() ? "danger" : "success" },
      { label: "Kas & Bank", value: formatIdr(bs.rows.filter((r) => ["1001", "1002", "1003"].includes(r.accountCode)).reduce((s, r) => s.plus(money(r.balance)), money(0))), tone: "default" },
      { label: "Pending Review", value: String(pending[0]?.count ?? 0), tone: "warning" },
    ],
  };
}

export async function listTransactions(filter?: { status?: string; q?: string }) {
  const ctx = await currentContext();
  const rows = await ctx.db
    .select({
      tx: sourceTransactions,
      accountCode: chartOfAccounts.code,
      accountName: chartOfAccounts.name,
      bankName: bankAccounts.name,
      partyName: parties.name,
    })
    .from(sourceTransactions)
    .leftJoin(chartOfAccounts, eq(sourceTransactions.suggestedAccountId, chartOfAccounts.id))
    .leftJoin(bankAccounts, eq(sourceTransactions.bankAccountId, bankAccounts.id))
    .leftJoin(parties, eq(sourceTransactions.counterpartyId, parties.id))
    .where(eq(sourceTransactions.companyId, ctx.companyId))
    .orderBy(desc(sourceTransactions.transactionDate));

  return rows.filter((row) => {
    if (filter?.status && filter.status !== "ALL" && row.tx.classificationStatus !== filter.status) return false;
    if (filter?.q) {
      const q = filter.q.toLowerCase();
      return (
        row.tx.descriptionRaw.toLowerCase().includes(q) ||
        (row.tx.counterpartyRaw ?? "").toLowerCase().includes(q) ||
        (row.accountName ?? "").toLowerCase().includes(q)
      );
    }
    return true;
  });
}

export async function transactionDetail(id: string) {
  const ctx = await currentContext();
  const [row] = await ctx.db
    .select()
    .from(sourceTransactions)
    .where(and(eq(sourceTransactions.id, id), eq(sourceTransactions.companyId, ctx.companyId)))
    .limit(1);
  const accounts = await ctx.db.select().from(chartOfAccounts).where(eq(chartOfAccounts.companyId, ctx.companyId));
  const candidates = await ctx.db
    .select()
    .from(journalCandidates)
    .where(eq(journalCandidates.sourceTransactionId, id));
  return { ctx, tx: row, accounts, candidates };
}

export async function listJournals() {
  const ctx = await currentContext();
  return ctx.db
    .select()
    .from(journalEntries)
    .where(eq(journalEntries.companyId, ctx.companyId))
    .orderBy(desc(journalEntries.journalDate), desc(journalEntries.journalNumber));
}

export async function journalDetail(id: string) {
  const ctx = await currentContext();
  const [journal] = await ctx.db
    .select()
    .from(journalEntries)
    .where(and(eq(journalEntries.id, id), eq(journalEntries.companyId, ctx.companyId)))
    .limit(1);
  const lines = await ctx.db
    .select({
      line: journalLines,
      accountCode: chartOfAccounts.code,
      accountName: chartOfAccounts.name,
    })
    .from(journalLines)
    .innerJoin(chartOfAccounts, eq(journalLines.accountId, chartOfAccounts.id))
    .where(eq(journalLines.journalEntryId, id));
  return { ctx, journal, lines };
}

export async function accountsList() {
  const ctx = await currentContext();
  return ctx.db.select().from(chartOfAccounts).where(eq(chartOfAccounts.companyId, ctx.companyId));
}

export async function reportsBundle(scenarioId?: string | null) {
  const ctx = await currentContext();
  const range = periodRange(ctx.period);
  const pnlLines = await loadLedger(ctx.db, {
    companyId: ctx.companyId,
    from: range.from,
    to: range.to,
    scenarioId,
  });
  const bsLines = await loadLedger(ctx.db, { companyId: ctx.companyId, to: range.to, scenarioId });
  return {
    ctx,
    range,
    pnl: profitAndLoss(pnlLines),
    bs: balanceSheet(bsLines),
    tb: trialBalance(bsLines),
    cf: cashFlowIndirect(pnlLines),
    gl: pnlLines,
    scenarioId: scenarioId ?? null,
  };
}

export async function scenarioList() {
  const ctx = await currentContext();
  const rows = await ctx.db.select().from(scenarios).where(eq(scenarios.companyId, ctx.companyId));
  return { ctx, rows };
}

export async function budgetPage() {
  const ctx = await currentContext();
  const range = periodRange(ctx.period);
  const [budget] = await ctx.db.select().from(budgets).where(eq(budgets.companyId, ctx.companyId)).limit(1);
  const versions = budget
    ? await ctx.db.select().from(budgetVersions).where(eq(budgetVersions.budgetId, budget.id))
    : [];
  const current = versions.find((v) => v.isCurrent) ?? versions[0];
  const lines = current
    ? await ctx.db.select().from(budgetLines).where(eq(budgetLines.budgetVersionId, current.id))
    : [];
  const ledger = await loadLedger(ctx.db, { companyId: ctx.companyId, from: range.from, to: range.to });
  const pnl = profitAndLoss(ledger);
  const accounts = await ctx.db.select().from(chartOfAccounts).where(eq(chartOfAccounts.companyId, ctx.companyId));
  const actualByAccount = new Map<string, string>();
  for (const row of pnl.rows) actualByAccount.set(row.accountId, row.balance);
  const table = lines
    .filter((line) => line.periodMonth === ctx.period)
    .map((line) => {
      const account = accounts.find((item) => item.id === line.accountId);
      const actual = actualByAccount.get(line.accountId ?? "") ?? "0";
      return {
        ...line,
        account,
        variance: budgetVariance(line.amount, actual),
        actual,
      };
    });
  return { ctx, budget, table };
}

export async function assetsPage() {
  const ctx = await currentContext();
  const rows = await ctx.db.select().from(assets).where(eq(assets.companyId, ctx.companyId));
  return { ctx, rows };
}

export async function auditPage() {
  const ctx = await currentContext();
  const rows = await ctx.db
    .select()
    .from(auditEvents)
    .where(eq(auditEvents.companyId, ctx.companyId))
    .orderBy(desc(auditEvents.createdAt))
    .limit(80);
  return { ctx, rows };
}

export async function rulesPage() {
  const ctx = await currentContext();
  const rows = await ctx.db.select().from(rules).where(eq(rules.companyId, ctx.companyId));
  return { ctx, rows };
}

export async function closingPage() {
  const ctx = await currentContext();
  const unclassified = await ctx.db
    .select({ count: sql<number>`count(*)` })
    .from(sourceTransactions)
    .where(
      and(
        eq(sourceTransactions.companyId, ctx.companyId),
        sql`${sourceTransactions.classificationStatus} in ('UNCLASSIFIED','NEEDS_REVIEW','AI_SUGGESTED')`,
      ),
    );
  const drafts = await ctx.db
    .select({ count: sql<number>`count(*)` })
    .from(journalEntries)
    .where(and(eq(journalEntries.companyId, ctx.companyId), eq(journalEntries.status, "DRAFT")));
  const unmatched = await ctx.db
    .select({ count: sql<number>`count(*)` })
    .from(sourceTransactions)
    .where(and(eq(sourceTransactions.companyId, ctx.companyId), eq(sourceTransactions.reconciliationStatus, "UNMATCHED")));
  const [period] = await ctx.db
    .select()
    .from(accountingPeriods)
    .where(and(eq(accountingPeriods.companyId, ctx.companyId), eq(accountingPeriods.name, ctx.period)))
    .limit(1);
  const items = [
    { name: "Klasifikasi transaksi", done: Number(unclassified[0]?.count ?? 0) === 0, detail: `${unclassified[0]?.count ?? 0} belum selesai` },
    { name: "Draft jurnal", done: Number(drafts[0]?.count ?? 0) === 0, detail: `${drafts[0]?.count ?? 0} draft` },
    { name: "Rekonsiliasi bank", done: Number(unmatched[0]?.count ?? 0) === 0, detail: `${unmatched[0]?.count ?? 0} unmatched` },
    { name: "Periode", done: period?.status !== "OPEN" ? false : false, detail: period?.status ?? "OPEN" },
  ];
  const score = Math.round((items.filter((i) => i.done).length / items.length) * 100);
  return { ctx, items, score, period };
}

export async function arApPage() {
  const ctx = await currentContext();
  const inv = await ctx.db.select().from(invoices).where(eq(invoices.companyId, ctx.companyId));
  const billRows = await ctx.db.select().from(bills).where(eq(bills.companyId, ctx.companyId));
  return { ctx, invoices: inv, bills: billRows };
}

export async function reconPage() {
  const ctx = await currentContext();
  const bank = await ctx.db
    .select()
    .from(sourceTransactions)
    .where(and(eq(sourceTransactions.companyId, ctx.companyId), eq(sourceTransactions.sourceType, "BANK_STATEMENT")))
    .orderBy(desc(sourceTransactions.transactionDate));
  const books = await ctx.db
    .select({
      line: journalLines,
      journal: journalEntries,
      account: chartOfAccounts.code,
    })
    .from(journalLines)
    .innerJoin(journalEntries, eq(journalLines.journalEntryId, journalEntries.id))
    .innerJoin(chartOfAccounts, eq(journalLines.accountId, chartOfAccounts.id))
    .where(
      and(
        eq(journalEntries.companyId, ctx.companyId),
        eq(journalEntries.status, "POSTED"),
        sql`${chartOfAccounts.code} in ('1002','1003','1001')`,
      ),
    );
  return { ctx, bank, books };
}
