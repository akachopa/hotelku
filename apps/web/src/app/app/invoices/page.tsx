import { arApPage } from "@/server/queries";
import { Card, PageHeader, StatusBadge, formatMoney } from "@/components/ui";

export default async function InvoicesPage() {
  const data = await arApPage();
  return (
    <div>
      <PageHeader title="Piutang & Hutang" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Invoice (AR)</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {data.invoices.map((row) => (
              <li key={row.id} className="flex justify-between border-b border-slate-100 py-2">
                <span>
                  {row.number} · {row.invoiceDate}
                  <div>
                    <StatusBadge status={row.status} />
                  </div>
                </span>
                <span className="tabular">{formatMoney(row.total)}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="font-semibold">Bill (AP)</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {data.bills.map((row) => (
              <li key={row.id} className="flex justify-between border-b border-slate-100 py-2">
                <span>
                  {row.number} · {row.billDate}
                  <div>
                    <StatusBadge status={row.status} />
                  </div>
                </span>
                <span className="tabular">{formatMoney(row.total)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
