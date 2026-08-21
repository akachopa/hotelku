import Link from "next/link";
import { dashboardData } from "@/server/queries";
import { Card, PageHeader, StatusBadge, formatMoney } from "@/components/ui";

export default async function DashboardPage() {
  const data = await dashboardData();
  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={`${data.ctx.company.name} · ${data.range.from} s.d. ${data.range.to}`}
        actions={
          <Link href="/app/imports" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white">
            Upload data
          </Link>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {data.kpis.map((kpi) => (
          <Card key={kpi.label}>
            <div className="text-xs text-slate-500">{kpi.label}</div>
            <div
              className={`mt-2 text-xl font-semibold tabular ${
                kpi.tone === "danger" ? "text-red-600" : kpi.tone === "success" ? "text-emerald-600" : "text-navy-950"
              }`}
            >
              {kpi.value}
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-navy-950">Transaksi terkini</h2>
            <Link href="/app/transactions" className="text-xs text-blue-600">
              Lihat inbox
            </Link>
          </div>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-slate-500">
                <tr>
                  <th className="py-2">Tanggal</th>
                  <th>Deskripsi</th>
                  <th className="text-right">Nominal</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recent.map((tx) => (
                  <tr key={tx.id} className="border-t border-slate-100">
                    <td className="py-2">{tx.transactionDate}</td>
                    <td>{tx.descriptionRaw}</td>
                    <td className="text-right tabular">{formatMoney(tx.amountBase)}</td>
                    <td>
                      <StatusBadge status={tx.classificationStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-2 md:hidden">
            {data.recent.map((tx) => (
              <div key={tx.id} className="rounded-lg border border-slate-100 p-3">
                <div className="text-xs text-slate-500">{tx.transactionDate}</div>
                <div className="text-sm font-medium">{tx.descriptionRaw}</div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="tabular text-sm">{formatMoney(tx.amountBase)}</span>
                  <StatusBadge status={tx.classificationStatus} />
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="text-sm font-semibold text-navy-950">Perlu perhatian</h2>
          <p className="mt-2 text-sm text-slate-600">
            {data.pendingReview} transaksi menunggu review. AI tidak mem-posting otomatis.
          </p>
          <Link href="/app/review" className="mt-4 inline-block rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Buka antrian review
          </Link>
          <div className="mt-6 space-y-2">
            {data.notes.map((note) => (
              <Link key={note.id} href={note.href || "/app"} className="block rounded-lg bg-slate-50 p-3">
                <div className="text-sm font-medium">{note.title}</div>
                <div className="text-xs text-slate-500">{note.body}</div>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
