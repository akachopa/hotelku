import Papa from "papaparse";
import ExcelJS from "exceljs";
import { fingerprint, normalizeDescription, parseIdrNumber } from "@neraca/shared";

export type RawRow = Record<string, string>;

export type ColumnMapping = {
  transactionDate: string;
  description: string;
  amount?: string;
  debit?: string;
  credit?: string;
  externalReference?: string;
  party?: string;
};

export async function parseCsv(content: string): Promise<{ headers: string[]; rows: RawRow[] }> {
  const parsed = Papa.parse<RawRow>(content, { header: true, skipEmptyLines: true });
  const headers = parsed.meta.fields ?? [];
  return { headers, rows: parsed.data.map(stringifyRow) };
}

export async function parseXlsx(buffer: ArrayBuffer | Buffer): Promise<{ headers: string[]; rows: RawRow[] }> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer as unknown as ExcelJS.Buffer);
  const sheet = workbook.worksheets[0];
  if (!sheet) return { headers: [], rows: [] };
  const headerRow = sheet.getRow(1);
  const headers: string[] = [];
  headerRow.eachCell((cell, col) => {
    headers[col - 1] = String(cell.value ?? `col_${col}`);
  });
  const rows: RawRow[] = [];
  sheet.eachRow((row, index) => {
    if (index === 1) return;
    const record: RawRow = {};
    headers.forEach((header, i) => {
      record[header] = stringifyCell(row.getCell(i + 1).value);
    });
    if (Object.values(record).some((value) => value.trim())) rows.push(record);
  });
  return { headers: headers.filter(Boolean), rows };
}

function stringifyCell(value: unknown): string {
  if (value == null) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "object" && value && "text" in value) return String((value as { text: string }).text);
  if (typeof value === "object" && value && "result" in value) return String((value as { result: unknown }).result ?? "");
  return String(value);
}

function stringifyRow(row: RawRow): RawRow {
  const next: RawRow = {};
  for (const [key, value] of Object.entries(row)) next[key] = String(value ?? "");
  return next;
}

export function applyMapping(row: RawRow, mapping: ColumnMapping) {
  const debit = mapping.debit ? parseIdrNumber(row[mapping.debit] ?? "0") : "0";
  const credit = mapping.credit ? parseIdrNumber(row[mapping.credit] ?? "0") : "0";
  let amount = mapping.amount ? parseIdrNumber(row[mapping.amount] ?? "0") : "0";
  let direction: "IN" | "OUT" = "OUT";
  if (mapping.debit || mapping.credit) {
    const d = Number(debit);
    const c = Number(credit);
    if (d > 0) {
      amount = debit;
      direction = "IN";
    } else {
      amount = credit;
      direction = "OUT";
    }
  } else if (Number(amount) < 0) {
    amount = String(Math.abs(Number(amount)));
    direction = "OUT";
  }
  const description = row[mapping.description] ?? "";
  const dateRaw = row[mapping.transactionDate] ?? "";
  const transactionDate = normalizeDate(dateRaw);
  return {
    transactionDate,
    descriptionRaw: description,
    descriptionNormalized: normalizeDescription(description),
    amount,
    direction,
    externalReference: mapping.externalReference ? row[mapping.externalReference] : undefined,
    counterpartyRaw: mapping.party ? row[mapping.party] : undefined,
    original: row,
  };
}

export function normalizeDate(raw: string): string {
  const value = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  const dmy = value.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    const [, d, m, y] = dmy;
    return `${y}-${m!.padStart(2, "0")}-${d!.padStart(2, "0")}`;
  }
  const serial = Number(value);
  if (Number.isFinite(serial) && serial > 20000) {
    const date = new Date(Math.round((serial - 25569) * 86400 * 1000));
    return date.toISOString().slice(0, 10);
  }
  return value;
}

export function rowDedupeHash(companyId: string, mapped: ReturnType<typeof applyMapping>, bankAccountId?: string) {
  return fingerprint([companyId, mapped.transactionDate, mapped.amount, mapped.descriptionNormalized, bankAccountId]);
}

export function guessMapping(headers: string[]): Partial<ColumnMapping> {
  const lower = headers.map((header) => header.toLowerCase());
  const find = (...keys: string[]) => headers[lower.findIndex((header) => keys.some((key) => header.includes(key)))];
  return {
    transactionDate: find("tanggal", "date", "tgl"),
    description: find("keterangan", "deskripsi", "description", "narasi"),
    amount: find("nominal", "amount", "jumlah"),
    debit: find("debit", "debet"),
    credit: find("credit", "kredit"),
    externalReference: find("referensi", "ref", "no"),
    party: find("lawan", "vendor", "customer", "nama"),
  };
}
