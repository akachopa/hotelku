import type { AccountType } from "@neraca/shared";
import { money, moneyString } from "@neraca/shared";
import { aggregateBalances, isPnlAccount, sumGroup, type LedgerLine } from "../ledger/balance";

export type ReportPeriod = { from: string; to: string; label: string };

export function profitAndLoss(lines: LedgerLine[]) {
  const pnlLines = lines.filter((line) => isPnlAccount(line.accountType));
  const balances = aggregateBalances(pnlLines);
  const revenue = sumGroup(balances, (row) => row.accountType === "REVENUE" || row.accountType === "OTHER_INCOME");
  const cogs = sumGroup(balances, (row) => row.reportGroup === "HPP");
  const opex = sumGroup(balances, (row) => row.reportGroup === "BEBAN_OPERASIONAL" || row.accountType === "EXPENSE" || row.accountType === "OTHER_EXPENSE").minus(cogs);
  const gross = revenue.minus(cogs);
  const net = gross.minus(opex);
  return {
    rows: balances,
    revenue: moneyString(revenue),
    cogs: moneyString(cogs),
    grossProfit: moneyString(gross),
    operatingExpense: moneyString(opex),
    netProfit: moneyString(net),
  };
}

export function balanceSheet(lines: LedgerLine[]) {
  const balances = aggregateBalances(lines.filter((line) => !isPnlAccount(line.accountType) || true)).map((row) => row);
  const all = aggregateBalances(lines);
  const assets = sumGroup(all, (row) => row.accountType === "ASSET");
  const liabilities = sumGroup(all, (row) => row.accountType === "LIABILITY");
  const equity = sumGroup(all, (row) => row.accountType === "EQUITY");
  const pnl = profitAndLoss(lines);
  const equityWithEarnings = equity.plus(money(pnl.netProfit));
  return {
    rows: all.filter((row) => row.accountType === "ASSET" || row.accountType === "LIABILITY" || row.accountType === "EQUITY"),
    assets: moneyString(assets),
    liabilities: moneyString(liabilities),
    equity: moneyString(equity),
    netProfit: pnl.netProfit,
    equityWithEarnings: moneyString(equityWithEarnings),
    balanced: money(assets).minus(liabilities).minus(equityWithEarnings).abs().lt("0.01"),
    _unused: balances,
  };
}

export function trialBalance(lines: LedgerLine[]) {
  const rows = aggregateBalances(lines);
  const debit = rows.reduce((sum, row) => sum.plus(money(row.debit)), money(0));
  const credit = rows.reduce((sum, row) => sum.plus(money(row.credit)), money(0));
  return {
    rows,
    totalDebit: moneyString(debit),
    totalCredit: moneyString(credit),
    balanced: debit.eq(credit),
  };
}

export function cashFlowIndirect(lines: LedgerLine[]) {
  const pnl = profitAndLoss(lines);
  const operating = lines
    .filter((line) => line.cashFlowCategory === "OPERATING")
    .reduce((sum, line) => sum.plus(money(line.debit)).minus(money(line.credit)), money(0));
  const investing = lines
    .filter((line) => line.cashFlowCategory === "INVESTING")
    .reduce((sum, line) => sum.plus(money(line.debit)).minus(money(line.credit)), money(0));
  const financing = lines
    .filter((line) => line.cashFlowCategory === "FINANCING")
    .reduce((sum, line) => sum.plus(money(line.debit)).minus(money(line.credit)), money(0));
  return {
    netProfit: pnl.netProfit,
    operating: moneyString(operating),
    investing: moneyString(investing.negated()),
    financing: moneyString(financing.negated()),
    netChange: moneyString(operating.minus(investing).minus(financing)),
  };
}

export function compareScenarios(official: ReturnType<typeof profitAndLoss>, scenario: ReturnType<typeof profitAndLoss>) {
  return {
    revenueVariance: moneyString(money(scenario.revenue).minus(money(official.revenue))),
    expenseVariance: moneyString(money(scenario.operatingExpense).minus(money(official.operatingExpense))),
    profitVariance: moneyString(money(scenario.netProfit).minus(money(official.netProfit))),
  };
}

export function accountTypeLabel(type: AccountType) {
  const labels: Record<AccountType, string> = {
    ASSET: "Aset",
    LIABILITY: "Liabilitas",
    EQUITY: "Ekuitas",
    REVENUE: "Pendapatan",
    EXPENSE: "Beban",
    OTHER_INCOME: "Pendapatan Lain",
    OTHER_EXPENSE: "Beban Lain",
  };
  return labels[type];
}
