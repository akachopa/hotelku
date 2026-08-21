import { importStatementAction } from "@/server/actions";
import { Card, PageHeader } from "@/components/ui";

export default function ImportsPage() {
  return (
    <div>
      <PageHeader
        title="Data Import Center"
        description="CSV/XLSX rekening koran, payroll, atau transaksi. Duplikat tidak dihapus otomatis."
      />
      <Card>
        <form action={importStatementAction} className="space-y-4">
          <input type="file" name="file" accept=".csv,.xlsx,.xls" required className="block w-full text-sm" />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              Kolom tanggal
              <input name="transactionDate" placeholder="Tanggal" className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-2" />
            </label>
            <label className="text-sm">
              Kolom keterangan
              <input name="description" placeholder="Keterangan" className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-2" />
            </label>
            <label className="text-sm">
              Kolom nominal
              <input name="amount" placeholder="Nominal" className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-2" />
            </label>
            <label className="text-sm">
              Debit / Kredit (opsional)
              <div className="mt-1 flex gap-2">
                <input name="debit" placeholder="Debit" className="w-full rounded-lg border border-slate-200 px-2 py-2" />
                <input name="credit" placeholder="Kredit" className="w-full rounded-lg border border-slate-200 px-2 py-2" />
              </div>
            </label>
          </div>
          <p className="text-xs text-slate-500">
            Kosongkan mapping untuk deteksi otomatis header Indonesia (Tanggal, Keterangan, Debit, Kredit, Nominal).
          </p>
          <button className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white">Import & proses</button>
        </form>
      </Card>
      <Card className="mt-4">
        <h2 className="text-sm font-semibold">Contoh CSV</h2>
        <pre className="mt-2 overflow-auto rounded-lg bg-slate-50 p-3 text-xs">
{`Tanggal,Keterangan,Debit,Kredit,Referensi
21/08/2026,PEMBAYARAN VENDOR BARU,,3500000,TRF-991
21/08/2026,TRF DARI PT SINAR JAYA,15000000,,INV-009`}
        </pre>
      </Card>
    </div>
  );
}
