import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import {
  accountingPeriods,
  chartOfAccounts,
  companies,
  createDb,
  fiscalYears,
  journalEntries,
  newId,
  tenants,
  users,
} from "@neraca/database";
import { AppError } from "@neraca/shared";
import { postJournal, reverseJournal } from "../src/journal/post";
import { loadLedger } from "../src/ledger/query";
import { profitAndLoss } from "../src/reporting/statements";

async function setup() {
  const dir = await mkdtemp(join(tmpdir(), "neraca-"));
  const db = await createDb({ dataDir: join(dir, "db") });
  const tenantId = newId();
  const companyId = newId();
  const userId = newId();
  const otherCompany = newId();
  await db.insert(users).values({ id: userId, email: "t@t.id", name: "Tester", passwordHash: "x" });
  await db.insert(tenants).values({ id: tenantId, name: "T", slug: `t-${tenantId.slice(0, 8)}` });
  await db.insert(companies).values({
    id: companyId,
    tenantId,
    name: "Co A",
    legalName: "Co A",
  });
  await db.insert(companies).values({
    id: otherCompany,
    tenantId,
    name: "Co B",
    legalName: "Co B",
  });
  const fy = newId();
  await db.insert(fiscalYears).values({
    id: fy,
    tenantId,
    companyId,
    name: "2026",
    startDate: "2026-01-01",
    endDate: "2026-12-31",
  });
  await db.insert(accountingPeriods).values({
    id: newId(),
    tenantId,
    companyId,
    fiscalYearId: fy,
    name: "2026-08",
    startDate: "2026-08-01",
    endDate: "2026-08-31",
    status: "OPEN",
  });
  const bank = newId();
  const expense = newId();
  const asset = newId();
  await db.insert(chartOfAccounts).values([
    { id: bank, tenantId, companyId, code: "1002", name: "Bank", accountType: "ASSET", normalBalance: "DEBIT", reportGroup: "ASET_LANCAR" },
    { id: expense, tenantId, companyId, code: "6901", name: "Pengembangan", accountType: "EXPENSE", normalBalance: "DEBIT", reportGroup: "BEBAN_OPERASIONAL" },
    { id: asset, tenantId, companyId, code: "1401", name: "Aset Takberwujud", accountType: "ASSET", normalBalance: "DEBIT", reportGroup: "ASET_TETAP" },
  ]);
  return { db, tenantId, companyId, otherCompany, userId, bank, expense, asset };
}

describe("posting engine", () => {
  it("mem-posting jurnal seimbang dan menolak yang tidak seimbang", async () => {
    const ctx = await setup();
    await expect(
      postJournal(ctx.db, {
        tenantId: ctx.tenantId,
        companyId: ctx.companyId,
        actorUserId: ctx.userId,
        journalDate: "2026-08-05",
        description: "bad",
        lines: [
          { accountId: ctx.expense, debit: "100", credit: "0" },
          { accountId: ctx.bank, debit: "0", credit: "90" },
        ],
      }),
    ).rejects.toBeInstanceOf(AppError);

    const posted = await postJournal(ctx.db, {
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      actorUserId: ctx.userId,
      journalDate: "2026-08-05",
      description: "Pengembangan sistem",
      lines: [
        { accountId: ctx.expense, debit: "120000000", credit: "0" },
        { accountId: ctx.bank, debit: "0", credit: "120000000" },
      ],
      idempotencyKey: "post-1",
    });
    expect(posted.status).toBe("POSTED");

    const again = await postJournal(ctx.db, {
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      actorUserId: ctx.userId,
      journalDate: "2026-08-05",
      description: "Pengembangan sistem",
      lines: [
        { accountId: ctx.expense, debit: "120000000", credit: "0" },
        { accountId: ctx.bank, debit: "0", credit: "120000000" },
      ],
      idempotencyKey: "post-1",
    });
    expect(again.id).toBe(posted.id);
  });

  it("reversal men-offset jurnal sumber", async () => {
    const ctx = await setup();
    const posted = await postJournal(ctx.db, {
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      actorUserId: ctx.userId,
      journalDate: "2026-08-05",
      description: "Pengembangan sistem",
      lines: [
        { accountId: ctx.expense, debit: "120000000", credit: "0" },
        { accountId: ctx.bank, debit: "0", credit: "120000000" },
      ],
    });
    await reverseJournal(ctx.db, { journalId: posted.id, actorUserId: ctx.userId, reason: "koreksi" });
    const lines = await loadLedger(ctx.db, { companyId: ctx.companyId, from: "2026-08-01", to: "2026-08-31" });
    const pnl = profitAndLoss(lines);
    expect(pnl.netProfit).toBe("0.0000");
    const [original] = await ctx.db.select().from(journalEntries).where(eq(journalEntries.id, posted.id));
    expect(original?.status).toBe("REVERSED");
  });

  it("menolak posting ke periode closed", async () => {
    const ctx = await setup();
    await ctx.db.update(accountingPeriods).set({ status: "CLOSED" });
    await expect(
      postJournal(ctx.db, {
        tenantId: ctx.tenantId,
        companyId: ctx.companyId,
        actorUserId: ctx.userId,
        journalDate: "2026-08-05",
        description: "x",
        lines: [
          { accountId: ctx.expense, debit: "1", credit: "0" },
          { accountId: ctx.bank, debit: "0", credit: "1" },
        ],
      }),
    ).rejects.toMatchObject({ code: "PERIOD_CLOSED" });
  });

  it("tidak membocorkan jurnal company lain", async () => {
    const ctx = await setup();
    await postJournal(ctx.db, {
      tenantId: ctx.tenantId,
      companyId: ctx.companyId,
      actorUserId: ctx.userId,
      journalDate: "2026-08-05",
      description: "private",
      lines: [
        { accountId: ctx.expense, debit: "10", credit: "0" },
        { accountId: ctx.bank, debit: "0", credit: "10" },
      ],
    });
    const leaked = await loadLedger(ctx.db, { companyId: ctx.otherCompany, from: "2026-08-01", to: "2026-08-31" });
    expect(leaked).toHaveLength(0);
  });
});
