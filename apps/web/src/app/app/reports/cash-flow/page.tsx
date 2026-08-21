import { reportsBundle } from "@/server/queries";
import { Card, PageHeader, formatMoney } from "@/components/ui";

export default async function CashFlowPage() {
  const data = await reportsBundle(null);
  return (
    <div>
      <PageHeader title="Arus Kas (tidak langsung)" description="Mapping akun ke Operating / Investing / Financing" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <div className="text-xs text-slate-500">Laba bersih</div>
          <div className="tabular text-lg font-semibold">{formatMoney(data.cf.netProfit)}</div>
        </Card>
        <Card>
          <div className="text-xs text-slate-500">Operasi</div>
          <div className="tabular text-lg font-semibold">{formatMoney(data.cf.operating)}</div>
        </Card>
        <Card>
          <div className="text-xs text-slate-500">Investasi</div>
          <div className="tabular text-lg font-semibold">{formatMoney(data.cf.investing)}</div>
        </Card>
        <Card>
          <div className="text-xs text-slate-500">Pendanaan</div>
          <div className="tabular text-lg font-semibold">{formatMoney(data.cf.financing)}</div>
        </Card>
      </div>
    </div>
  );
}
