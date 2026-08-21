export function normalizeDescription(raw: string): string {
  return raw
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, " ")
    .replace(/\b(TRF|TRANSFER|PEMBAYARAN|BYR|QRIS|DEBIT|KREDIT|FT)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function fingerprint(parts: Array<string | number | null | undefined>): string {
  return parts
    .map((part) => String(part ?? "").trim().toUpperCase())
    .join("|");
}

export function parseIdrNumber(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "0";
  const negative = /^\(.*\)$/.test(trimmed) || trimmed.startsWith("-");
  const cleaned = trimmed.replace(/[^\d,.-]/g, "");
  let normalized = cleaned;
  if (cleaned.includes(",") && cleaned.includes(".")) {
    const lastComma = cleaned.lastIndexOf(",");
    const lastDot = cleaned.lastIndexOf(".");
    if (lastComma > lastDot) {
      normalized = cleaned.replace(/\./g, "").replace(",", ".");
    } else {
      normalized = cleaned.replace(/,/g, "");
    }
  } else if (cleaned.includes(",")) {
    const decimals = cleaned.split(",")[1];
    normalized =
      decimals && decimals.length <= 2
        ? cleaned.replace(/\./g, "").replace(",", ".")
        : cleaned.replace(/,/g, "");
  }
  const value = normalized.replace(/-/g, "");
  return negative ? `-${value || "0"}` : value || "0";
}

export function dateKey(value: Date | string): string {
  if (typeof value === "string") return value.slice(0, 10);
  return value.toISOString().slice(0, 10);
}
