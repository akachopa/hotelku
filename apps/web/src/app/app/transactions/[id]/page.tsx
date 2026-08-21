import { notFound } from "next/navigation";
import { transactionDetail } from "@/server/queries";
import { approveAndPostAction, classifyTransactionAction } from "@/server/actions";
import { Card, PageHeader, StatusBadge, formatMoney } from "@/components/ui";
import { TREATMENT_TYPES } from "@neraca/shared";

export default async function TransactionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await transactionDetail(id);
  if (!data.tx) notFound();
  const tx = data.tx;
  return (
    <div>
      <PageHeader title={tx.descriptionRaw} description="Sumber mentah immutable · perlakuan akuntansi dapat diubah" />
      <div className="grid gap-4 xl:grid-cols-3">
        <Card>
          <h2 className="text-sm font-semibold">Sumber</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div>Tanggal: {tx.transactionDate}</div>
            <div>Nominal: <span className="tabular font-medium">{formatMoney(tx.amountBase)}</span></div>
            <div>Arah: {tx.direction}</div>
            <div>Deskripsi mentah: {tx.descriptionRaw}</div>
            <div>Normalisasi: {tx.descriptionNormalized}</div>
            <div>Pihak: {tx.counterpartyRaw || "—"}</div>
            <div>
              Status: <StatusBadge status={tx.classificationStatus} />
            </div>
          </dl>
        </Card>
        <Card>
          <h2 className="text-sm font-semibold">Saran AI / Rule</h2>
          <p className="mt-2 text-sm text-slate-600">{tx.suggestionReason || "Belum ada saran."}</p>
          <p className="mt-2 text-sm">Confidence: {tx.confidence ? `${Math.round(Number(tx.confidence) * 100)}%` : "—"}</p>
          <form
            action={async () => {
              "use server";
              await classifyTransactionAction(tx.id);
            }}
            className="mt-4"
          >
            <button className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm">Jalankan AI</button>
          </form>
        </Card>
        <Card>
          <h2 className="text-sm font-semibold">Perlakuan & posting</h2>
          {tx.classificationStatus === "CLASSIFIED" ? (
            <p className="mt-2 text-sm text-slate-600">Transaksi ini sudah masuk buku resmi. Koreksi memakai reversal.</p>
          ) : (
            <form action={approveAndPostAction} className="mt-3 space-y-3">
              <input type="hidden" name="id" value={tx.id} />
              <label className="block text-sm">
                Akun
                <select name="accountId" defaultValue={tx.suggestedAccountId ?? ""} className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-2 text-sm" required>
                  {data.accounts.filter((a) => a.isPostable).map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.code} {account.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm">
                Treatment
                <select name="treatment" defaultValue={tx.suggestedTreatment ?? "EXPENSE"} className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-2 text-sm">
                  {TREATMENT_TYPES.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm">
                Alasan
                <input name="reason" className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-2 text-sm" defaultValue="Disetujui reviewer" />
              </label>
              <button className="w-full rounded-xl bg-blue-600 py-2 text-sm font-medium text-white">Approve & Post</button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
