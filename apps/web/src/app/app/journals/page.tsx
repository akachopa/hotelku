import Link from "next/link";
import { listJournals } from "@/server/queries";
import { Card, PageHeader, StatusBadge } from "@/components/ui";

export default async function JournalsPage() {
  const rows = await listJournals();
  return (
    <div>
      <PageHeader title="Journal Review" description="Posted journal immutable. Koreksi hanya melalui reversal." />
      <Card>
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-slate-500">
            <tr>
              <th className="py-2">Nomor</th>
              <th>Tanggal</th>
              <th>Deskripsi</th>
              <th>Tipe</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-slate-100">
                <td className="py-2">
                  <Link href={`/app/journals/${row.id}`} className="font-medium text-blue-700">
                    {row.journalNumber}
                  </Link>
                </td>
                <td>{row.journalDate}</td>
                <td>{row.description}</td>
                <td>{row.journalType}</td>
                <td>
                  <StatusBadge status={row.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
