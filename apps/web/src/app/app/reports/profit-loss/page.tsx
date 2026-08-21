import Link from "next/link";
import { reportsBundle } from "@/server/queries";
import { Card, PageHeader, formatMoney } from "@/components/ui";

export default async function ProfitLossPage({
  searchParams,
}: {
  searchParams: Promise<{ scenario?: string }>;
}) {
  const params = await searchParams;
  const data = await reportsBundle(params.scenario || null);
  return (
    <div>
      <PageHeader title="Laba Rugi" description={params.scenario ? "Termasuk overlay skenario" : "Buku resmi"} />
      <Card>
        <div className="grid gap-3 sm:grid-cols-4">
          <Kpi label="Pendapatan" value={data.pnl.revenue} />
          <Kpi label="HPP" value={data.pnl.cogs} />
          <Kpi label="Beban Operasional" value={data.pnl.operatingExpense} />
          <Kpi label="Laba Bersih" value={data.pnl.netProfit} />
        </div>
        <table className="mt-6 w-full text-left text-sm">
          <thead className="text-xs text-slate-500">
            <tr>
              <th className="py-2">Akun</th>
              <th className="text-right">Saldo</th>
            </tr>
          </thead>
          <tbody>
            {data.pnl.rows.map((row) => (
              <tr key={row.accountId} className="border-t border-slate-100">
                <td className="py-2">
                  <Link href={`/app/ledger?account=${row.accountId}`} className="hover:text-blue-700">
                    {row.accountCode} {row.accountName}
                  </Link>
                </td>
                <td className="text-right tabular">{formatMoney(row.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="tabular text-lg font-semibold">{formatMoney(value)}</div>
    </div>
  );
}
