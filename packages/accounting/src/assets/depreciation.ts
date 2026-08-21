import { money, moneyString } from "@neraca/shared";
import { AppError } from "@neraca/shared";

export function straightLineSchedule(input: {
  acquisitionCost: string;
  salvageValue: string;
  usefulLifeMonths: number;
  startMonth: string;
}) {
  if (input.usefulLifeMonths <= 0) {
    throw new AppError("INVALID_USEFUL_LIFE", "Masa manfaat harus lebih dari 0.");
  }
  const depreciable = money(input.acquisitionCost).minus(money(input.salvageValue));
  if (depreciable.isNegative()) {
    throw new AppError("INVALID_SALVAGE", "Nilai sisa tidak boleh melebihi harga perolehan.");
  }
  const monthly = depreciable.div(input.usefulLifeMonths);
  const [yearStr, monthStr] = input.startMonth.split("-");
  let year = Number(yearStr);
  let month = Number(monthStr);
  const rows: { periodMonth: string; amount: string }[] = [];
  let remaining = depreciable;
  for (let i = 0; i < input.usefulLifeMonths; i++) {
    const isLast = i === input.usefulLifeMonths - 1;
    const amount = isLast ? remaining : monthly.toDecimalPlaces(4);
    remaining = remaining.minus(amount);
    rows.push({
      periodMonth: `${year}-${String(month).padStart(2, "0")}`,
      amount: moneyString(amount),
    });
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return rows;
}

export function budgetVariance(budget: string, actual: string) {
  const b = money(budget);
  const a = money(actual);
  const variance = b.minus(a);
  const pct = b.isZero() ? money(0) : variance.div(b).times(100);
  let health: "healthy" | "warning" | "over" = "healthy";
  if (a.gt(b)) health = "over";
  else if (!b.isZero() && a.div(b).gte("0.8")) health = "warning";
  return {
    budget: moneyString(b),
    actual: moneyString(a),
    variance: moneyString(variance),
    percent: pct.toFixed(2),
    health,
  };
}
