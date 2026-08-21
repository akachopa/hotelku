import { accountsList } from "@/server/queries";
import { Card, PageHeader } from "@/components/ui";

export default async function AccountsPage() {
  const rows = await accountsList();
  return (
    <div>
      <PageHeader title="Bagan Akun" description="Template jasa profesional, dapat dikustomisasi." />
      <Card>
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-slate-500">
            <tr>
              <th className="py-2">Kode</th>
              <th>Nama</th>
              <th>Tipe</th>
              <th>Normal</th>
              <th>Arus kas</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-slate-100">
                <td className="py-2 font-medium">{row.code}</td>
                <td>{row.name}</td>
                <td>{row.accountType}</td>
                <td>{row.normalBalance}</td>
                <td>{row.cashFlowCategory || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
