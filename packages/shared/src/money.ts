import { Decimal } from "decimal.js";

Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

export type MoneyInput = string | number | Decimal;

export function money(value: MoneyInput = "0"): Decimal {
  if (value instanceof Decimal) return value;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new Error("Nilai uang tidak valid");
    }
    return new Decimal(value.toString());
  }
  const normalized = value.trim() === "" ? "0" : value.replaceAll(",", "");
  return new Decimal(normalized);
}

export function moneyString(value: MoneyInput, scale = 4): string {
  return money(value).toFixed(scale);
}

export function addMoney(...values: MoneyInput[]): Decimal {
  return values.reduce<Decimal>((sum, value) => sum.plus(money(value)), money(0));
}

export function isZero(value: MoneyInput): boolean {
  return money(value).isZero();
}

export function isEqual(a: MoneyInput, b: MoneyInput): boolean {
  return money(a).eq(money(b));
}

export function absMoney(value: MoneyInput): Decimal {
  return money(value).abs();
}

export function formatIdr(
  value: MoneyInput,
  options: { withSymbol?: boolean; fractionDigits?: number; negativeStyle?: "minus" | "paren" } = {},
): string {
  const { withSymbol = true, fractionDigits = 0, negativeStyle = "minus" } = options;
  const amount = money(value);
  const negative = amount.isNegative();
  const formatted = amount.abs().toFixed(fractionDigits);
  const [intPart, frac] = formatted.split(".");
  const grouped = (intPart ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const body = frac && fractionDigits > 0 ? `${grouped},${frac}` : grouped;
  const signed =
    negative && negativeStyle === "paren"
      ? `(${withSymbol ? "Rp " : ""}${body})`
      : `${negative ? "-" : ""}${withSymbol ? "Rp " : ""}${body}`;
  if (!negative && withSymbol) return `Rp ${body}`;
  if (!negative) return body;
  return signed;
}

export const ZERO = "0.0000";
