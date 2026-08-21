import { assetsPage } from "@/server/queries";
import { Card, PageHeader, formatMoney } from "@/components/ui";

export default async function AssetsPage() {
  const { rows } = await assetsPage();
  return (
    <div>
      <PageHeader title="Asset Register" description="MVP memakai metode garis lurus." />
      <Card>
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-slate-500">
            <tr>
              <th className="py-2">Kode</th>
              <th>Nama</th>
              <th>Perolehan</th>
              <th className="text-right">Harga</th>
              <th>Manfaat</th>
              <th>Metode</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-slate-100">
                <td className="py-2">{row.assetCode}</td>
                <td>{row.name}</td>
                <td>{row.acquisitionDate}</td>
                <td className="text-right tabular">{formatMoney(row.acquisitionCost)}</td>
                <td>{row.usefulLifeMonths} bln</td>
                <td>{row.depreciationMethod}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
