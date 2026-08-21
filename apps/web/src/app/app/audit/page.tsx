import { auditPage } from "@/server/queries";
import { Card, PageHeader } from "@/components/ui";

export default async function AuditPage() {
  const { rows } = await auditPage();
  return (
    <div>
      <PageHeader title="Audit Trail" description="Setiap keputusan keuangan tercatat: siapa, kapan, sebelum/sesudah." />
      <Card>
        <div className="space-y-3">
          {rows.map((row) => (
            <div key={row.id} className="rounded-lg border border-slate-100 p-3 text-sm">
              <div className="font-medium">{row.action}</div>
              <div className="text-xs text-slate-500">
                {row.createdAt?.toISOString?.() ?? String(row.createdAt)} · {row.entityType} · {row.entityId}
              </div>
              {row.reason ? <div className="mt-1 text-xs">Alasan: {row.reason}</div> : null}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
