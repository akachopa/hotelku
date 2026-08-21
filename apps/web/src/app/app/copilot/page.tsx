import { askCopilot } from "@/server/copilot";
import { Card, PageHeader } from "@/components/ui";

export default async function CopilotPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const result = params.q ? await askCopilot(params.q) : null;
  return (
    <div>
      <PageHeader
        title="AI Accounting Copilot"
        description="Copilot memakai tool keuangan terkontrol. Tidak bisa post, hapus, atau reopen periode sendiri."
      />
      <Card>
        <form className="flex flex-col gap-2 sm:flex-row">
          <input
            name="q"
            defaultValue={params.q}
            placeholder="Kenapa laba Scenario B lebih tinggi?"
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <button className="rounded-xl bg-blue-600 px-4 py-2 text-sm text-white">Tanya</button>
        </form>
        {result ? (
          <div className="mt-6 space-y-3">
            <p className="text-sm leading-6 text-slate-700">{result.answer}</p>
            <dl className="grid gap-2 text-xs text-slate-500 sm:grid-cols-2">
              {Object.entries(result.facts).map(([key, value]) => (
                <div key={key} className="rounded-lg bg-slate-50 px-3 py-2">
                  <div className="uppercase">{key.replaceAll("_", " ")}</div>
                  <div className="tabular text-sm text-navy-950">{value}</div>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-2">
              {result.links.map((link) => (
                <a key={link.href} href={link.href} className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs text-blue-700">
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        ) : (
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-600">
            <li>Kenapa laba turun bulan ini?</li>
            <li>Kenapa laba Scenario B lebih tinggi?</li>
            <li>Transaksi apa yang belum punya dokumen?</li>
          </ul>
        )}
      </Card>
    </div>
  );
}
