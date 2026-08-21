import Link from "next/link";
import { reportsBundle } from "@/server/queries";
import { Card, PageHeader, formatMoney } from "@/components/ui";

export default async function BalanceSheetPage({
  searchParams,
}: {
  searchParams: Promise<{ scenario?: string }>;
}) {
  const params = await searchParams;
  const data = await reportsBundle(params.scenario || null);
  const groups = [
    { title: "Aset", type: "ASSET", total: data.bs.assets },
    { title: "Liabilitas", type: "LIABILITY", total: data.bs.liabilities },
    { title: "Ekuitas", type: "EQUITY", total: data.bs.equityWithEarnings },
  ];
  return (
    <div>
      <PageHeader title="Neraca" description={data.bs.balanced ? "Aset = Liabilitas + Ekuitas (termasuk laba berjalan)" : "Tidak seimbang"} />
      <div className="grid gap-4 lg:grid-cols-3">
        {groups.map((group) => (
          <Card key={group.title}>
            <div className="flex justify-between">
              <h2 className="font-semibold">{group.title}</h2>
              <span className="tabular font-semibold">{formatMoney(group.total)}</span>
            </div>
            <ul className="mt-3 space-y-1 text-sm">
              {data.bs.rows
                .filter((row) => row.accountType === group.type)
                .map((row) => (
                  <li key={row.accountId} className="flex justify-between">
                    <Link href={`/app/ledger?account=${row.accountId}`}>{row.accountCode} {row.accountName}</Link>
                    <span className="tabular">{formatMoney(row.balance)}</span>
                  </li>
                ))}
              {group.type === "EQUITY" ? (
                <li className="flex justify-between text-slate-500">
                  <span>Laba berjalan</span>
                  <span className="tabular">{formatMoney(data.bs.netProfit)}</span>
                </li>
              ) : null}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
