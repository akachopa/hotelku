import Link from "next/link";
import { reportsBundle } from "@/server/queries";
import { Card, PageHeader, formatMoney } from "@/components/ui";

export default async function LedgerPage({
  searchParams,
}: {
  searchParams: Promise<{ account?: string }>;
}) {
  const params = await searchParams;
  const data = await reportsBundle(null);
  const lines = params.account ? data.gl.filter((line) => line.accountId === params.account) : data.gl;
  return (
    <div>
      <PageHeader title="Buku Besar" description="Setiap baris tertaut ke jurnal dan transaksi sumber." />
      <Card>
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-slate-500">
            <tr>
              <th className="py-2">Tanggal</th>
              <th>Jurnal</th>
              <th>Akun</th>
              <th>Deskripsi</th>
              <th className="text-right">Debit</th>
              <th className="text-right">Kredit</th>
            </tr>
          </thead>
          <tbody>
            {lines.slice(0, 200).map((line, index) => (
              <tr key={`${line.journalId}-${index}`} className="border-t border-slate-100">
                <td className="py-2">{line.journalDate}</td>
                <td>
                  <Link href={`/app/journals/${line.journalId}`} className="text-blue-700">
                    {line.journalNumber}
                  </Link>
                </td>
                <td>
                  {line.accountCode} {line.accountName}
                </td>
                <td>
                  {line.sourceTransactionId ? (
                    <Link href={`/app/transactions/${line.sourceTransactionId}`}>{line.description}</Link>
                  ) : (
                    line.description
                  )}
                </td>
                <td className="text-right tabular">{Number(line.debit) ? formatMoney(line.debit) : ""}</td>
                <td className="text-right tabular">{Number(line.credit) ? formatMoney(line.credit) : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
