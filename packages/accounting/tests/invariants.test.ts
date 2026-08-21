import { describe, expect, it } from "vitest";
import { AppError } from "@neraca/shared";
import { assertAllocationsMatch, assertBalanced, reverseLines, totals } from "../src/journal/balance";
import { mutatePostedGuard } from "../src/journal/post";
import { capitalizationAdjustment, scenarioProfitImpact } from "../src/scenarios/overlay";
import { budgetVariance, straightLineSchedule } from "../src/assets/depreciation";
import { executeRules } from "../src/rules/engine";
import { balanceSheet, profitAndLoss, trialBalance } from "../src/reporting/statements";
import type { LedgerLine } from "../src/ledger/balance";

function line(
  partial: Partial<LedgerLine> & Pick<LedgerLine, "accountId" | "accountCode" | "accountName" | "accountType" | "debit" | "credit">,
): LedgerLine {
  return {
    reportGroup: partial.reportGroup ?? partial.accountType,
    cashFlowCategory: partial.cashFlowCategory ?? "OPERATING",
    journalDate: "2026-08-05",
    journalId: "j1",
    journalNumber: "JV/2026/08/000001",
    sourceTransactionId: "t1",
    description: "test",
    official: true,
    ...partial,
  };
}

describe("journal balance", () => {
  it("menerima jurnal seimbang", () => {
    const result = assertBalanced([
      { accountId: "a", debit: "120000000", credit: "0" },
      { accountId: "b", debit: "0", credit: "120000000" },
    ]);
    expect(result.balanced).toBe(true);
  });

  it("menolak jurnal tidak seimbang", () => {
    expect(() =>
      assertBalanced([
        { accountId: "a", debit: "100", credit: "0" },
        { accountId: "b", debit: "0", credit: "90" },
      ]),
    ).toThrow(AppError);
  });

  it("reversal menukar debit dan credit secara tepat", () => {
    const reversed = reverseLines([
      { accountId: "exp", debit: "120000000", credit: "0" },
      { accountId: "bank", debit: "0", credit: "120000000" },
    ]);
    const result = totals(reversed);
    expect(result.balanced).toBe(true);
    expect(reversed[0]?.credit).toBe("120000000.0000");
    expect(reversed[1]?.debit).toBe("120000000.0000");
  });

  it("alokasi harus sama dengan nilai sumber", () => {
    expect(() => assertAllocationsMatch("100000000", ["40000000", "15000000"])).toThrow(AppError);
    expect(() =>
      assertAllocationsMatch("100000000", ["40000000", "15000000", "10000000", "5000000", "20000000", "10000000"]),
    ).not.toThrow();
  });

  it("menolak mutasi jurnal posted", () => {
    expect(() => mutatePostedGuard("POSTED")).toThrow(AppError);
  });
});

describe("scenario overlay", () => {
  it("kapitalisasi seimbang dan tidak mengubah kas", () => {
    const lines = capitalizationAdjustment({
      expenseAccountId: "exp",
      assetAccountId: "asset",
      amount: "90000000",
    });
    expect(lines.some((item) => item.accountId === "bank")).toBe(false);
    const impact = scenarioProfitImpact({ officialExpense: "120000000", capitalizeAmount: "90000000" });
    expect(impact.scenarioExpense).toBe("30000000.0000");
    expect(impact.scenarioAsset).toBe("90000000.0000");
    expect(impact.profitUplift).toBe("90000000.0000");
  });
});

describe("reports", () => {
  it("P&L dan neraca konsisten dengan drilldown", () => {
    const lines: LedgerLine[] = [
      line({ accountId: "bank", accountCode: "1002", accountName: "Bank", accountType: "ASSET", debit: "127000000", credit: "120000000", reportGroup: "ASET_LANCAR" }),
      line({ accountId: "rev", accountCode: "4001", accountName: "Pendapatan", accountType: "REVENUE", debit: "0", credit: "127000000", reportGroup: "PENDAPATAN" }),
      line({ accountId: "exp", accountCode: "6901", accountName: "Pengembangan", accountType: "EXPENSE", debit: "120000000", credit: "0", reportGroup: "BEBAN_OPERASIONAL" }),
    ];
    const pnl = profitAndLoss(lines);
    expect(pnl.netProfit).toBe("7000000.0000");
    const tb = trialBalance(lines);
    expect(tb.balanced).toBe(true);
    const bs = balanceSheet(lines);
    expect(bs.balanced).toBe(true);
    expect(pnl.operatingExpense).toBe("120000000.0000");
  });
});

describe("depreciation and budget", () => {
  it("straight line menjumlah ke nilai tersusutkan", () => {
    const rows = straightLineSchedule({
      acquisitionCost: "12500000",
      salvageValue: "500000",
      usefulLifeMonths: 48,
      startMonth: "2026-08",
    });
    expect(rows).toHaveLength(48);
    const total = rows.reduce((sum, row) => sum + Number(row.amount), 0);
    expect(Math.round(total)).toBe(12000000);
  });

  it("budget variance merah jika over", () => {
    const result = budgetVariance("25000000", "30000000");
    expect(result.health).toBe("over");
  });
});

describe("rules", () => {
  it("mencocokkan PLN ke beban listrik sebelum AI", () => {
    const result = executeRules(
      [
        {
          id: "1",
          name: "PLN",
          priority: 10,
          isActive: true,
          skipAi: true,
          conditions: [{ field: "description", operator: "contains", value: "PLN" }],
          actions: [
            { action: "set_account", value: "6103" },
            { action: "set_treatment", value: "EXPENSE" },
          ],
        },
      ],
      { description: "PLN BULAN JULI", amount: "3250000", direction: "OUT" },
    );
    expect(result.accountCode).toBe("6103");
    expect(result.skipAi).toBe(true);
  });
});
