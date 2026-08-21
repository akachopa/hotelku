import { AppError } from "@neraca/shared";
import { addMoney, isEqual, money, moneyString, type MoneyInput } from "@neraca/shared";

export type DraftLine = {
  accountId: string;
  debit: MoneyInput;
  credit: MoneyInput;
  description?: string;
};

export function assertNonNegativeLines(lines: DraftLine[]) {
  for (const line of lines) {
    if (money(line.debit).isNegative() || money(line.credit).isNegative()) {
      throw new AppError("INVALID_LINE_AMOUNT", "Debit dan credit tidak boleh negatif.");
    }
    if (!money(line.debit).isZero() && !money(line.credit).isZero()) {
      throw new AppError("INVALID_LINE_AMOUNT", "Satu baris tidak boleh debit dan credit sekaligus.");
    }
  }
}

export function totals(lines: DraftLine[]) {
  const debit = addMoney(...lines.map((line) => line.debit));
  const credit = addMoney(...lines.map((line) => line.credit));
  return {
    debit,
    credit,
    difference: debit.minus(credit),
    balanced: isEqual(debit, credit) && !debit.isZero(),
  };
}

export function assertBalanced(lines: DraftLine[]) {
  if (lines.length < 2) {
    throw new AppError("JOURNAL_EMPTY", "Jurnal minimal dua baris.");
  }
  assertNonNegativeLines(lines);
  const result = totals(lines);
  if (!isEqual(result.debit, result.credit)) {
    throw new AppError("JOURNAL_NOT_BALANCED", "Total debit dan credit harus sama.", 400, {
      debit: moneyString(result.debit),
      credit: moneyString(result.credit),
      difference: moneyString(result.difference),
    });
  }
  if (result.debit.isZero()) {
    throw new AppError("JOURNAL_EMPTY", "Jurnal tidak boleh bernilai nol.");
  }
  return result;
}

export function reverseLines(lines: DraftLine[]): DraftLine[] {
  return lines.map((line) => ({
    accountId: line.accountId,
    debit: moneyString(line.credit),
    credit: moneyString(line.debit),
    description: line.description ? `Reversal: ${line.description}` : "Reversal",
  }));
}

export function assertAllocationsMatch(sourceAmount: MoneyInput, allocations: MoneyInput[]) {
  const total = addMoney(...allocations).abs();
  if (!isEqual(total, money(sourceAmount).abs())) {
    throw new AppError(
      "ALLOCATION_MISMATCH",
      "Jumlah alokasi harus sama dengan nilai transaksi sumber.",
      400,
      { allocated: moneyString(total), source: moneyString(sourceAmount) },
    );
  }
}
