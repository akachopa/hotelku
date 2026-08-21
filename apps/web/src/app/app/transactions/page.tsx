import Link from "next/link";
import { listTransactions } from "@/server/queries";
import { Card, PageHeader, StatusBadge, formatMoney } from "@/components/ui";

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const params = await searchParams;
  const rows = await listTransactions({ status: params.status, q: params.q });
  return (
    <div>
      <PageHeader title="Transaction Inbox" description="Data mentah tidak berubah saat klasifikasi berubah." />
      <form className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input name="q" defaultValue={params.q} placeholder="Cari deskripsi, pihak, akun" className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        <select name="status" defaultValue={params.status ?? "ALL"} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
          <option value="ALL">Semua status</option>
          <option value="UNCLASSIFIED">Belum klasifikasi</option>
          <option value="AI_SUGGESTED">Saran AI</option>
          <option value="NEEDS_REVIEW">Perlu review</option>
          <option value="CLASSIFIED">Selesai</option>
        </select>
        <button className="rounded-xl bg-navy-950 px-4 py-2 text-sm text-white">Filter</button>
      </form>
      <Card>
        <div className="hidden md:block">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2">Tanggal</th>
                <th>Sumber</th>
                <th>Pihak</th>
                <th>Deskripsi</th>
                <th className="text-right">Nominal</th>
                <th>Akun saran</th>
                <th>Confidence</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.tx.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="py-2">{row.tx.transactionDate}</td>
                  <td>{row.tx.sourceType}</td>
                  <td>{row.tx.counterpartyRaw || row.partyName || "—"}</td>
                  <td>
                    <Link href={`/app/transactions/${row.tx.id}`} className="font-medium text-navy-950">
                      {row.tx.descriptionRaw}
                    </Link>
                  </td>
                  <td className="text-right tabular">
                    {row.tx.direction === "OUT" ? "-" : ""}
                    {formatMoney(row.tx.amountBase)}
                  </td>
                  <td>{row.accountCode ? `${row.accountCode} ${row.accountName}` : "—"}</td>
                  <td>{row.tx.confidence ? `${Number(row.tx.confidence) * 100}%` : "—"}</td>
                  <td>
                    <StatusBadge status={row.tx.classificationStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="space-y-3 md:hidden">
          {rows.map((row) => (
            <Link key={row.tx.id} href={`/app/transactions/${row.tx.id}`} className="block rounded-xl border border-slate-100 p-3">
              <div className="text-xs text-slate-500">{row.tx.transactionDate}</div>
              <div className="font-medium">{row.tx.counterpartyRaw || row.tx.descriptionRaw}</div>
              <div className="text-xs text-slate-500">{row.tx.descriptionRaw}</div>
              <div className="mt-2 flex items-center justify-between">
                <span className="tabular font-semibold">{formatMoney(row.tx.amountBase)}</span>
                <StatusBadge status={row.tx.classificationStatus} />
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Saran: {row.accountName || "belum ada"} {row.tx.confidence ? `· ${Math.round(Number(row.tx.confidence) * 100)}%` : ""}
              </div>
            </Link>
          ))}
        </div>
        {rows.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Belum ada transaksi. Upload rekening koran atau import data untuk memulai.
          </div>
        ) : null}
      </Card>
    </div>
  );
}
