import { reconPage } from "@/server/queries";
import { Card, PageHeader, StatusBadge, formatMoney } from "@/components/ui";

export default async function ReconPage() {
  const data = await reconPage();
  return (
    <div>
      <PageHeader title="Bank Reconciliation" description="Sisi bank vs sisi buku. Match tidak menghapus sumber." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">BANK</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {data.bank.slice(0, 20).map((row) => (
              <li key={row.id} className="flex items-center justify-between border-b border-slate-100 py-2">
                <div>
                  <div>{row.transactionDate}</div>
                  <div className="text-xs text-slate-500">{row.descriptionRaw}</div>
                </div>
                <div className="text-right">
                  <div className="tabular">{formatMoney(row.amountBase)}</div>
                  <StatusBadge status={row.reconciliationStatus} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="font-semibold">BOOK</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {data.books.slice(0, 20).map((row) => (
              <li key={row.line.id} className="flex items-center justify-between border-b border-slate-100 py-2">
                <div>
                  <div>{row.journal.journalDate}</div>
                  <div className="text-xs text-slate-500">
                    {row.journal.journalNumber} · {row.account}
                  </div>
                </div>
                <div className="tabular text-right">
                  {formatMoney(Number(row.line.baseDebit) ? row.line.baseDebit : row.line.baseCredit)}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
