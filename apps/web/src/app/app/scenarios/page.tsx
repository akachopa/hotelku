import Link from "next/link";
import { reportsBundle, scenarioList } from "@/server/queries";
import { Card, PageHeader, formatMoney } from "@/components/ui";
import { money } from "@neraca/shared";

export default async function ScenariosPage() {
  const { rows } = await scenarioList();
  const official = await reportsBundle(null);
  const b = await reportsBundle("bbbbbbb1-bbbb-7bbb-8bbb-bbbbbbbbbbb1");
  const profitVar = money(b.pnl.netProfit).minus(money(official.pnl.netProfit));
  const assetVar = money(b.bs.assets).minus(money(official.bs.assets));
  return (
    <div>
      <PageHeader
        title="Scenario Reporting"
        description="Overlay di atas buku resmi. Transaksi mentah dan jurnal posted tidak disalin."
      />
      <div className="grid gap-3 md:grid-cols-3">
        <Card>
          <div className="text-xs text-slate-500">Laba Official</div>
          <div className="tabular text-xl font-semibold">{formatMoney(official.pnl.netProfit)}</div>
        </Card>
        <Card>
          <div className="text-xs text-slate-500">Laba Scenario B</div>
          <div className="tabular text-xl font-semibold">{formatMoney(b.pnl.netProfit)}</div>
        </Card>
        <Card>
          <div className="text-xs text-slate-500">Variance laba</div>
          <div className="tabular text-xl font-semibold text-emerald-700">{formatMoney(profitVar.toString())}</div>
          <div className="mt-1 text-xs text-slate-500">Aset +{formatMoney(assetVar.toString())} · Kas tidak berubah</div>
        </Card>
      </div>
      <Card className="mt-4">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-slate-500">
            <tr>
              <th className="py-2">Akun</th>
              <th className="text-right">Official</th>
              <th className="text-right">Scenario B</th>
              <th className="text-right">Variance</th>
            </tr>
          </thead>
          <tbody>
            {["Pendapatan", "Beban", "Laba", "Aset", "Liabilitas"].map((label) => {
              const officialValue =
                label === "Pendapatan"
                  ? official.pnl.revenue
                  : label === "Beban"
                    ? official.pnl.operatingExpense
                    : label === "Laba"
                      ? official.pnl.netProfit
                      : label === "Aset"
                        ? official.bs.assets
                        : official.bs.liabilities;
              const scenarioValue =
                label === "Pendapatan"
                  ? b.pnl.revenue
                  : label === "Beban"
                    ? b.pnl.operatingExpense
                    : label === "Laba"
                      ? b.pnl.netProfit
                      : label === "Aset"
                        ? b.bs.assets
                        : b.bs.liabilities;
              const variance = money(scenarioValue).minus(money(officialValue));
              return (
                <tr key={label} className="border-t border-slate-100">
                  <td className="py-2">
                    <Link href={label === "Beban" ? "/app/transactions/ccccccc1-cccc-7ccc-8ccc-ccccccccccc5" : "/app/reports/profit-loss?scenario=bbbbbbb1-bbbb-7bbb-8bbb-bbbbbbbbbbb1"}>
                      {label}
                    </Link>
                  </td>
                  <td className="text-right tabular">{formatMoney(officialValue)}</td>
                  <td className="text-right tabular">{formatMoney(scenarioValue)}</td>
                  <td className="text-right tabular">{formatMoney(variance.toString())}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-4 text-sm text-slate-600">
          Scenario B mereklasifikasi Rp90 juta beban pengembangan menjadi aset takberwujud. Buku resmi tetap mencatat
          seluruh Rp120 juta sebagai beban.
        </p>
      </Card>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {rows.map((row) => (
          <Card key={row.id}>
            <div className="font-semibold">{row.name}</div>
            <p className="mt-1 text-sm text-slate-600">{row.description}</p>
            <div className="mt-2 text-xs text-slate-500">{row.status}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
