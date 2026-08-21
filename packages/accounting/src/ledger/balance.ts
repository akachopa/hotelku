import type { AccountType } from "@neraca/shared";
import { money, type MoneyInput } from "@neraca/shared";

const DEBIT_NORMAL: AccountType[] = ["ASSET", "EXPENSE", "OTHER_EXPENSE"];

export function signedBalance(accountType: AccountType, debit: MoneyInput, credit: MoneyInput) {
  const delta = money(debit).minus(money(credit));
  return DEBIT_NORMAL.includes(accountType) ? delta : delta.negated();
}

export function isPnlAccount(accountType: AccountType) {
  return accountType === "REVENUE" || accountType === "EXPENSE" || accountType === "OTHER_INCOME" || accountType === "OTHER_EXPENSE";
}

export function isBalanceSheetAccount(accountType: AccountType) {
  return accountType === "ASSET" || accountType === "LIABILITY" || accountType === "EQUITY";
}

export type LedgerLine = {
  accountId: string;
  accountCode: string;
  accountName: string;
  accountType: AccountType;
  reportGroup: string | null;
  cashFlowCategory: string | null;
  debit: string;
  credit: string;
  journalDate: string;
  journalId: string;
  journalNumber: string;
  sourceTransactionId: string | null;
  description: string | null;
  official: boolean;
};

export type AccountBalance = {
  accountId: string;
  accountCode: string;
  accountName: string;
  accountType: AccountType;
  reportGroup: string;
  debit: string;
  credit: string;
  balance: string;
};

export function aggregateBalances(lines: LedgerLine[]): AccountBalance[] {
  const map = new Map<string, AccountBalance>();
  for (const line of lines) {
    const current = map.get(line.accountId) ?? {
      accountId: line.accountId,
      accountCode: line.accountCode,
      accountName: line.accountName,
      accountType: line.accountType,
      reportGroup: line.reportGroup ?? line.accountType,
      debit: "0",
      credit: "0",
      balance: "0",
    };
    const debit = money(current.debit).plus(money(line.debit));
    const credit = money(current.credit).plus(money(line.credit));
    current.debit = debit.toFixed(4);
    current.credit = credit.toFixed(4);
    current.balance = signedBalance(line.accountType, debit, credit).toFixed(4);
    map.set(line.accountId, current);
  }
  return [...map.values()].sort((a, b) => a.accountCode.localeCompare(b.accountCode));
}

export function sumGroup(balances: AccountBalance[], group: string | ((row: AccountBalance) => boolean)) {
  return balances
    .filter((row) => (typeof group === "string" ? row.reportGroup === group : group(row)))
    .reduce((total, row) => total.plus(money(row.balance)), money(0));
}
