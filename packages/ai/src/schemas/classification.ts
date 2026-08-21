import { z } from "zod";

export const classificationSchema = z.object({
  transactionType: z.enum([
    "EXPENSE",
    "ASSET",
    "PREPAID",
    "RECEIVABLE",
    "PAYABLE",
    "ADVANCE",
    "REVENUE",
    "DEFERRED_REVENUE",
    "ACCRUAL",
    "EQUITY",
    "TRANSFER",
    "TAX",
    "OTHER",
  ]),
  suggestedAccountCode: z.string(),
  partyName: z.string().nullable(),
  project: z.string().nullable(),
  confidence: z.number().min(0).max(1),
  reason: z.string(),
  requiresReview: z.boolean(),
});

export type Classification = z.infer<typeof classificationSchema>;

export const invoiceExtractionSchema = z.object({
  documentType: z.enum(["INVOICE", "RECEIPT", "BILL", "OTHER"]),
  invoiceNumber: z.string().nullable(),
  invoiceDate: z.string().nullable(),
  dueDate: z.string().nullable(),
  seller: z.string().nullable(),
  buyer: z.string().nullable(),
  lineItems: z.array(
    z.object({
      description: z.string(),
      amount: z.string(),
    }),
  ),
  subtotal: z.string().nullable(),
  discount: z.string().nullable(),
  tax: z.string().nullable(),
  total: z.string().nullable(),
  currency: z.string().default("IDR"),
  bankAccount: z.string().nullable(),
  paymentReference: z.string().nullable(),
});

export type InvoiceExtraction = z.infer<typeof invoiceExtractionSchema>;

export interface AIProvider {
  classifyTransaction(input: {
    description: string;
    amount: string;
    direction: string;
    party?: string | null;
    accounts: Array<{ code: string; name: string }>;
  }): Promise<Classification>;
  extractDocument(input: { text: string }): Promise<InvoiceExtraction>;
  recommendTreatment(input: {
    description: string;
    amount: string;
    capitalizationThreshold: string;
  }): Promise<Classification>;
  explainDecision(input: { question: string; facts: Record<string, string> }): Promise<string>;
  answerFinancialQuestion(input: { question: string; facts: string }): Promise<string>;
}

export const CLASSIFY_PROMPT = {
  name: "classify-transaction",
  version: "1.0.0",
  system:
    "Anda adalah asisten akuntansi. Klasifikasikan transaksi ke akun yang paling tepat. Jangan menghitung angka sendiri. Balas sesuai schema.",
};

export const EXTRACT_PROMPT = {
  name: "extract-invoice",
  version: "1.0.0",
  system: "Ekstrak field invoice/nota dari teks. Jika tidak yakin, isi null. Jangan mengarang nomor.",
};

export const TREATMENT_PROMPT = {
  name: "recommend-treatment",
  version: "1.0.0",
  system:
    "Sarankan perlakuan akuntansi (beban, aset, prepaid, dll) berdasarkan deskripsi, nilai, dan ambang kapitalisasi. Jangan auto-post.",
};
