import { listTransactions } from "@/server/queries";
import { approveAndPostAction, classifyTransactionAction } from "@/server/actions";
import { Card, PageHeader, StatusBadge, formatMoney } from "@/components/ui";

export default async function ReviewPage() {
  const rows = await listTransactions();
  const queue = rows.filter((row) =>
    ["UNCLASSIFIED", "AI_SUGGESTED", "NEEDS_REVIEW"].includes(row.tx.classificationStatus),
  );
  return (
    <div>
      <PageHeader
        title="AI Classification Review"
        description="A = approve setelah akun dipilih. AI tidak auto-post."
      />
      <div className="space-y-4">
        {queue.map((row) => (
          <Card key={row.tx.id}>
            <div className="grid gap-4 lg:grid-cols-3">
              <div>
                <div className="text-xs text-slate-500">{row.tx.transactionDate} · {row.tx.sourceType}</div>
                <div className="mt-1 font-semibold">{row.tx.descriptionRaw}</div>
                <div className="tabular text-lg">{formatMoney(row.tx.amountBase)}</div>
                <StatusBadge status={row.tx.classificationStatus} />
              </div>
              <div>
                <div className="text-sm font-medium">Rekomendasi</div>
                <p className="mt-1 text-sm text-slate-600">{row.tx.suggestionReason || "Belum dianalisis."}</p>
                <p className="mt-2 text-sm">
                  {row.accountCode} {row.accountName} · {row.tx.confidence ? `${Math.round(Number(row.tx.confidence) * 100)}%` : "—"}
                </p>
                <form
                  action={async () => {
                    "use server";
                    await classifyTransactionAction(row.tx.id);
                  }}
                  className="mt-2"
                >
                  <button className="text-xs text-blue-600">Analisis ulang</button>
                </form>
              </div>
              <form action={approveAndPostAction} className="space-y-2">
                <input type="hidden" name="id" value={row.tx.id} />
                <input type="hidden" name="accountId" value={row.tx.suggestedAccountId ?? ""} />
                <input type="hidden" name="treatment" value={row.tx.suggestedTreatment ?? "EXPENSE"} />
                <button
                  disabled={!row.tx.suggestedAccountId}
                  className="w-full rounded-xl bg-blue-600 py-2 text-sm font-medium text-white disabled:bg-slate-200"
                >
                  Approve & Post
                </button>
              </form>
            </div>
          </Card>
        ))}
        {queue.length === 0 ? <Card>Tidak ada transaksi yang menunggu review.</Card> : null}
      </div>
    </div>
  );
}
