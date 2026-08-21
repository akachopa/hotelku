import { normalizeDescription } from "@neraca/shared";
import type { AIProvider, Classification, InvoiceExtraction } from "../schemas/classification";

const KEYWORDS: Array<{ pattern: RegExp; account: string; type: Classification["transactionType"]; confidence: number; reason: string }> = [
  { pattern: /\bPLN\b|LISTRIK/, account: "6103", type: "EXPENSE", confidence: 0.99, reason: "Deskripsi menunjukkan tagihan listrik." },
  { pattern: /PAYROLL|GAJI|SALARY/, account: "6101", type: "EXPENSE", confidence: 0.98, reason: "Pola payroll." },
  { pattern: /META ADS|FACEBOOK ADS|GOOGLE ADS|IKLAN/, account: "6105", type: "EXPENSE", confidence: 0.96, reason: "Pengeluaran iklan." },
  { pattern: /INTERNET|BIZNET|INDIHOME/, account: "6104", type: "EXPENSE", confidence: 0.98, reason: "Tagihan internet." },
  { pattern: /SEWA|RENT/, account: "6102", type: "EXPENSE", confidence: 0.97, reason: "Pembayaran sewa." },
  { pattern: /GRAB|GOJEK|TRANSPORT|BENSIN|SPBU/, account: "6106", type: "EXPENSE", confidence: 0.88, reason: "Transportasi/operasional." },
  { pattern: /TIKET|HOTEL|PERJALANAN|DINAS/, account: "6107", type: "EXPENSE", confidence: 0.8, reason: "Perjalanan dinas, perlu cek proyek." },
  { pattern: /DIGITALOCEAN|AWS|SERVER|SOFTWARE|SAAS|GITHUB/, account: "6108", type: "EXPENSE", confidence: 0.86, reason: "Langganan software/infrastruktur." },
  { pattern: /ATK|GRAMEDIA|PERLENGKAPAN/, account: "6110", type: "EXPENSE", confidence: 0.84, reason: "Perlengkapan kantor." },
  { pattern: /PENGEMBANGAN|SOFTWARE DEVELOPMENT|KONSULTAN SISTEM/, account: "6901", type: "EXPENSE", confidence: 0.62, reason: "Pengembangan sistem: pertimbangkan kapitalisasi jika memenuhi kebijakan." },
  { pattern: /PERALATAN|LAPTOP|KOMPUTER|PRINTER/, account: "1301", type: "ASSET", confidence: 0.91, reason: "Pembelian aset peralatan." },
  { pattern: /INVOICE|PENDAPATAN|TERMIN|TRF DARI/, account: "4001", type: "REVENUE", confidence: 0.9, reason: "Penerimaan dari klien." },
];

export class HeuristicProvider implements AIProvider {
  async classifyTransaction(input: {
    description: string;
    amount: string;
    direction: string;
    party?: string | null;
    accounts: Array<{ code: string; name: string }>;
  }): Promise<Classification> {
    const text = normalizeDescription(`${input.description} ${input.party ?? ""} ${input.direction}`);
    const hit = KEYWORDS.find((item) => item.pattern.test(text));
    if (hit) {
      return {
        transactionType: hit.type,
        suggestedAccountCode: hit.account,
        partyName: input.party ?? null,
        project: text.includes("PROYEK X") || text.includes("PROJECT X") ? "Project X" : null,
        confidence: hit.confidence,
        reason: hit.reason,
        requiresReview: hit.confidence < 0.8 || Number(input.amount) >= 50_000_000,
      };
    }
    if (input.direction === "IN") {
      return {
        transactionType: "REVENUE",
        suggestedAccountCode: "4001",
        partyName: input.party ?? null,
        project: null,
        confidence: 0.55,
        reason: "Penerimaan belum dikenali. Perlu review akun pendapatan/liabilitas.",
        requiresReview: true,
      };
    }
    return {
      transactionType: "EXPENSE",
      suggestedAccountCode: "6110",
      partyName: input.party ?? null,
      project: null,
      confidence: 0.4,
      reason: "Tidak ada rule/histori yang cukup. Perlu klasifikasi manual.",
      requiresReview: true,
    };
  }

  async extractDocument(input: { text: string }): Promise<InvoiceExtraction> {
    const number = input.text.match(/(INV|FAKTUR)[^\s]*/i)?.[0] ?? null;
    const total = input.text.match(/(\d[\d.,]+)/)?.[1] ?? null;
    return {
      documentType: /kwitansi|nota/i.test(input.text) ? "RECEIPT" : "INVOICE",
      invoiceNumber: number,
      invoiceDate: null,
      dueDate: null,
      seller: null,
      buyer: null,
      lineItems: [],
      subtotal: total,
      discount: null,
      tax: null,
      total,
      currency: "IDR",
      bankAccount: null,
      paymentReference: number,
    };
  }

  async recommendTreatment(input: {
    description: string;
    amount: string;
    capitalizationThreshold: string;
  }): Promise<Classification> {
    const amount = Number(input.amount);
    const threshold = Number(input.capitalizationThreshold);
    const dev = /PENGEMBANGAN|SOFTWARE|ASET/i.test(input.description);
    if (dev && amount >= threshold) {
      return {
        transactionType: "ASSET",
        suggestedAccountCode: "1401",
        partyName: null,
        project: null,
        confidence: 0.7,
        reason: `Nilai di atas ambang kapitalisasi (${threshold}). Pertimbangkan aset takberwujud, atau split beban vs aset.`,
        requiresReview: true,
      };
    }
    return this.classifyTransaction({
      description: input.description,
      amount: input.amount,
      direction: "OUT",
      accounts: [],
    });
  }

  async explainDecision(input: { question: string; facts: Record<string, string> }): Promise<string> {
    const facts = Object.entries(input.facts)
      .map(([key, value]) => `${key}: ${value}`)
      .join("; ");
    return `Berdasarkan angka mesin akuntansi (${facts}), ${input.question} dijawab dari data terstruktur, bukan estimasi model.`;
  }

  async answerFinancialQuestion(input: { question: string; facts: string }): Promise<string> {
    return `${input.facts}\n\nPertanyaan: ${input.question}\nJawaban disusun dari hasil query terkontrol, bukan SQL bebas.`;
  }
}

export function confidenceBand(value: number) {
  if (value >= 0.95) return "high" as const;
  if (value >= 0.8) return "medium" as const;
  return "low" as const;
}
