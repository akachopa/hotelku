import { money, moneyString } from "@neraca/shared";
import { assertBalanced, type DraftLine } from "../journal/balance";

export type ScenarioOverlayInput = {
  officialExpenseAccountId: string;
  assetAccountId: string;
  capitalizeAmount: string;
  remainingExpenseAmount: string;
};

export function capitalizationAdjustment(input: {
  expenseAccountId: string;
  assetAccountId: string;
  amount: string;
}): DraftLine[] {
  const lines: DraftLine[] = [
    { accountId: input.assetAccountId, debit: input.amount, credit: "0", description: "Kapitalisasi aset" },
    { accountId: input.expenseAccountId, debit: "0", credit: input.amount, description: "Reverse beban" },
  ];
  assertBalanced(lines);
  return lines;
}

export function applyOverlayToBalance(official: string, overlayDelta: string) {
  return moneyString(money(official).plus(money(overlayDelta)));
}

export function scenarioProfitImpact(params: { officialExpense: string; capitalizeAmount: string }) {
  const scenarioExpense = money(params.officialExpense).minus(money(params.capitalizeAmount));
  return {
    officialExpense: moneyString(params.officialExpense),
    scenarioExpense: moneyString(scenarioExpense),
    scenarioAsset: moneyString(params.capitalizeAmount),
    profitUplift: moneyString(params.capitalizeAmount),
  };
}
