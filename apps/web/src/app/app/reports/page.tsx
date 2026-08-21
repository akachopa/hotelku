import Link from "next/link";
import { reportsBundle } from "@/server/queries";
import { Card, PageHeader, formatMoney } from "@/components/ui";

export default async function ReportsHome({
  searchParams,
}: {
  searchParams: Promise<{ scenario?: string }>;
}) {
  const params = await searchParams;
  const data = await reportsBundle(params.scenario || null);
  const cards = [
    { href: "/app/reports/profit-loss", title: "Laba Rugi", value: formatMoney(data.pnl.netProfit) },
    { href: "/app/reports/balance-sheet", title: "Neraca", value: formatMoney(data.bs.assets) },
    { href: "/app/reports/trial-balance", title: "Neraca Saldo", value: data.tb.balanced ? "Seimbang" : "Tidak seimbang" },
    { href: "/app/reports/cash-flow", title: "Arus Kas", value: formatMoney(data.cf.netChange) },
    { href: "/app/ledger", title: "Buku Besar", value: `${data.gl.length} baris` },
    { href: "/app/scenarios", title: "Skenario", value: "Official vs overlay" },
  ];
  return (
    <div>
      <PageHeader title="Laporan" description={`Periode ${data.range.from} – ${data.range.to}. Klik angka untuk drilldown.`} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <Link key={card.href} href={card.href}>
            <Card>
              <div className="text-sm text-slate-500">{card.title}</div>
              <div className="mt-2 text-xl font-semibold tabular text-navy-950">{card.value}</div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
