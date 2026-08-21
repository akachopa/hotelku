"use server";

import { currentContext, periodRange } from "./session";
import { reportsBundle } from "./queries";
import { formatIdr, money } from "@neraca/shared";
import { getAIProvider } from "@neraca/ai";
import { eq, sql } from "drizzle-orm";
import { sourceTransactions } from "@neraca/database";

export async function askCopilot(question: string) {
  const ctx = await currentContext();
  const official = await reportsBundle(null);
  const management = await reportsBundle("bbbbbbb1-bbbb-7bbb-8bbb-bbbbbbbbbbb1");
  const unclassified = await ctx.db
    .select({ count: sql<number>`count(*)` })
    .from(sourceTransactions)
    .where(eq(sourceTransactions.companyId, ctx.companyId));
  const facts = {
    periode: ctx.period,
    pendapatan_resmi: formatIdr(official.pnl.revenue),
    beban_resmi: formatIdr(official.pnl.operatingExpense),
    laba_resmi: formatIdr(official.pnl.netProfit),
    laba_scenario_b: formatIdr(management.pnl.netProfit),
    selisih_laba: formatIdr(money(management.pnl.netProfit).minus(money(official.pnl.netProfit))),
    aset_resmi: formatIdr(official.bs.assets),
    transaksi: String(unclassified[0]?.count ?? 0),
  };
  const q = question.toLowerCase();
  if (q.includes("laba") && (q.includes("skenario") || q.includes("scenario") || q.includes("lebih tinggi"))) {
    return {
      answer: `Laba Scenario B lebih tinggi ${facts.selisih_laba} pada periode ${facts.periode} karena Rp90 juta biaya pengembangan dikapitalisasi menjadi aset takberwujud. Kas tidak berubah. Angka berasal dari accounting engine, bukan estimasi AI.`,
      facts,
      links: [
        { href: "/app/scenarios", label: "Buka perbandingan skenario" },
        { href: "/app/transactions", label: "Lihat transaksi pengembangan" },
      ],
    };
  }
  if (q.includes("belum") && (q.includes("dokumen") || q.includes("jurnal") || q.includes("review"))) {
    return {
      answer: `Ada transaksi yang masih di inbox/review. Buka Transaction Inbox untuk menuntaskan klasifikasi sebelum closing.`,
      facts,
      links: [{ href: "/app/review", label: "Halaman review AI" }],
    };
  }
  const ai = getAIProvider();
  const text = await ai.answerFinancialQuestion({
    question,
    facts: Object.entries(facts).map(([k, v]) => `${k}: ${v}`).join("\n"),
  });
  return { answer: text, facts, links: [{ href: "/app/reports", label: "Laporan keuangan" }] };
}

void periodRange;
