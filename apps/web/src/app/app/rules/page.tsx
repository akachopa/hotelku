import { rulesPage } from "@/server/queries";
import { Card, PageHeader } from "@/components/ui";

export default async function RulesPage() {
  const { rows } = await rulesPage();
  return (
    <div>
      <PageHeader title="Rule Engine" description="Rule dijalankan sebelum LLM. Konflik ditampilkan, tidak dipilih diam-diam." />
      <div className="space-y-3">
        {rows.map((row) => (
          <Card key={row.id}>
            <div className="flex items-center justify-between">
              <div className="font-medium">{row.name}</div>
              <div className="text-xs text-slate-500">Prioritas {row.priority}</div>
            </div>
            <div className="mt-1 text-sm text-slate-600">{row.isActive ? "Aktif" : "Nonaktif"} · {row.skipAi ? "Skip AI jika cocok" : "Tetap AI"}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
