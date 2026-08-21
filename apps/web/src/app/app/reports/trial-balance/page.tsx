import { reportsBundle } from "@/server/queries";
import { Card, PageHeader, formatMoney } from "@/components/ui";

export default async function TrialBalancePage() {
  const data = await reportsBundle(null);
  return (
    <div>
      <PageHeader title="Neraca Saldo" description={data.tb.balanced ? "Debit = Credit" : "Tidak seimbang"} />
      <Card>
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-slate-500">
            <tr>
              <th className="py-2">Akun</th>
              <th className="text-right">Debit</th>
              <th className="text-right">Kredit</th>
              <th className="text-right">Saldo</th>
            </tr>
          </thead>
          <tbody>
            {data.tb.rows.map((row) => (
              <tr key={row.accountId} className="border-t border-slate-100">
                <td className="py-2">
                  {row.accountCode} {row.accountName}
                </td>
                <td className="text-right tabular">{formatMoney(row.debit)}</td>
                <td className="text-right tabular">{formatMoney(row.credit)}</td>
                <td className="text-right tabular">{formatMoney(row.balance)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t font-semibold">
              <td className="py-2">Total</td>
              <td className="text-right tabular">{formatMoney(data.tb.totalDebit)}</td>
              <td className="text-right tabular">{formatMoney(data.tb.totalCredit)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </Card>
    </div>
  );
}
