import { currentContext } from "@/server/session";
import { Card, PageHeader } from "@/components/ui";

export default async function SettingsPage() {
  const ctx = await currentContext();
  return (
    <div>
      <PageHeader title="Pengaturan Perusahaan" />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Identitas</h2>
          <dl className="mt-3 space-y-1 text-sm">
            <div>Nama: {ctx.company.name}</div>
            <div>Legal: {ctx.company.legalName}</div>
            <div>NPWP: {ctx.company.npwp || "—"}</div>
            <div>Zona waktu: {ctx.company.timezone}</div>
            <div>Mata uang: {ctx.company.baseCurrency}</div>
          </dl>
        </Card>
        <Card>
          <h2 className="font-semibold">Kebijakan</h2>
          <dl className="mt-3 space-y-1 text-sm">
            <div>Ambang kapitalisasi: Rp 10.000.000</div>
            <div>AI tidak auto-post</div>
            <div>Jurnal posted immutable</div>
            <div>RLS + cek permission aplikasi</div>
          </dl>
        </Card>
      </div>
    </div>
  );
}
