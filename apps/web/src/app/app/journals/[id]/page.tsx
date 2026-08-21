import { notFound } from "next/navigation";
import { journalDetail } from "@/server/queries";
import { reverseJournalAction } from "@/server/actions";
import { Card, PageHeader, StatusBadge, formatMoney } from "@/components/ui";
import { money } from "@neraca/shared";

export default async function JournalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await journalDetail(id);
  if (!data.journal) notFound();
  const debit = data.lines.reduce((sum, row) => sum.plus(money(row.line.baseDebit)), money(0));
  const credit = data.lines.reduce((sum, row) => sum.plus(money(row.line.baseCredit)), money(0));
  const posted = data.journal.status === "POSTED" || data.journal.status === "REVERSED";
  return (
    <div>
      <PageHeader
        title={data.journal.journalNumber}
        description={`${data.journal.journalDate} · ${data.journal.journalType}`}
      />
      <Card>
        <div className="mb-4 flex items-center gap-2 text-sm">
          <StatusBadge status={data.journal.status} />
          <span>{data.journal.description}</span>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-slate-500">
            <tr>
              <th className="py-2">Akun</th>
              <th>Deskripsi</th>
              <th className="text-right">Debit</th>
              <th className="text-right">Kredit</th>
            </tr>
          </thead>
          <tbody>
            {data.lines.map((row) => (
              <tr key={row.line.id} className="border-t border-slate-100">
                <td className="py-2">
                  {row.accountCode} {row.accountName}
                </td>
                <td>{row.line.description}</td>
                <td className="text-right tabular">{Number(row.line.baseDebit) ? formatMoney(row.line.baseDebit) : ""}</td>
                <td className="text-right tabular">{Number(row.line.baseCredit) ? formatMoney(row.line.baseCredit) : ""}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-slate-200 font-semibold">
              <td className="py-2" colSpan={2}>
                Total
              </td>
              <td className="text-right tabular">{formatMoney(debit.toString())}</td>
              <td className="text-right tabular">{formatMoney(credit.toString())}</td>
            </tr>
            <tr>
              <td colSpan={4} className="pt-2 text-xs text-slate-500">
                Selisih: {formatMoney(debit.minus(credit).toString())}
              </td>
            </tr>
          </tfoot>
        </table>
        {data.journal.status === "POSTED" ? (
          <form action={reverseJournalAction} className="mt-6 flex flex-col gap-2 sm:flex-row">
            <input type="hidden" name="id" value={data.journal.id} />
            <input name="reason" required placeholder="Alasan reversal" className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <button className="rounded-xl bg-red-600 px-4 py-2 text-sm text-white">Buat jurnal reversal</button>
          </form>
        ) : null}
        {posted ? <p className="mt-3 text-xs text-slate-500">Edit dan hapus dinonaktifkan untuk jurnal posted.</p> : null}
      </Card>
    </div>
  );
}
