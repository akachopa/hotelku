import { budgetPage } from "@/server/queries";
import { Card, PageHeader, formatMoney } from "@/components/ui";

export default async function BudgetPage() {
  const data = await budgetPage();
  return (
    <div>
      <PageHeader title="Budget vs Realisasi" description="Hijau sehat, amber mendekati limit, merah over budget. Nilai negatif tidak otomatis hijau." />
      <Card>
        {data.table.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada anggaran untuk periode ini.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-500">
              <tr>
                <th className="py-2">Akun</th>
                <th className="text-right">Budget</th>
                <th className="text-right">Actual</th>
                <th className="text-right">Variance</th>
              </tr>
            </thead>
            <tbody>
              {data.table.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="py-2">
                    {row.account?.code} {row.account?.name}
                  </td>
                  <td className="text-right tabular">{formatMoney(row.amount)}</td>
                  <td className="text-right tabular">{formatMoney(row.actual)}</td>
                  <td
                    className={`text-right tabular ${
                      row.variance.health === "over"
                        ? "text-red-600"
                        : row.variance.health === "warning"
                          ? "text-amber-600"
                          : "text-emerald-700"
                    }`}
                  >
                    {formatMoney(row.variance.variance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
