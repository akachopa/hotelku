import { closingPage } from "@/server/queries";
import { closePeriodAction, reopenPeriodAction } from "@/server/actions";
import { Card, PageHeader, StatusBadge } from "@/components/ui";

export default async function ClosingPage() {
  const data = await closingPage();
  return (
    <div>
      <PageHeader title="Month-End Closing Center" description={`${data.score}% ready to close · ${data.ctx.period}`} />
      <Card>
        <div className="mb-4 text-3xl font-semibold text-navy-950">{data.score}%</div>
        <ul className="space-y-2 text-sm">
          {data.items.map((item) => (
            <li key={item.name} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span>{item.name}</span>
              <span className={item.done ? "text-emerald-700" : "text-amber-700"}>{item.detail}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4">
          Status periode: <StatusBadge status={data.period?.status ?? "OPEN"} />
        </div>
        <form action={closePeriodAction} className="mt-6 space-y-2">
          <input name="reason" placeholder="Alasan close" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <button className="rounded-xl bg-navy-950 px-4 py-2 text-sm text-white">Tutup periode</button>
        </form>
        <form action={reopenPeriodAction} className="mt-4 space-y-2">
          <input name="reason" required placeholder="Alasan reopen (wajib)" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <button className="rounded-xl border border-slate-200 px-4 py-2 text-sm">Reopen periode</button>
        </form>
      </Card>
    </div>
  );
}
