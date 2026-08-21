export function formatMoney(value: string | number) {
  const amount = Number(value);
  const negative = amount < 0;
  const abs = Math.abs(amount).toLocaleString("id-ID", { maximumFractionDigits: 0 });
  return negative ? `-Rp ${abs}` : `Rp ${abs}`;
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    POSTED: "bg-emerald-50 text-emerald-700",
    CLASSIFIED: "bg-emerald-50 text-emerald-700",
    RULE_MATCHED: "bg-emerald-50 text-emerald-700",
    AI_SUGGESTED: "bg-blue-50 text-blue-700",
    NEEDS_REVIEW: "bg-amber-50 text-amber-700",
    UNCLASSIFIED: "bg-slate-100 text-slate-600",
    REVIEW_REQUIRED: "bg-amber-50 text-amber-700",
    APPROVED: "bg-blue-50 text-blue-700",
    REVERSED: "bg-slate-200 text-slate-700",
    DRAFT: "bg-slate-100 text-slate-600",
    FAILED: "bg-red-50 text-red-700",
    PAID: "bg-emerald-50 text-emerald-700",
    OPEN: "bg-blue-50 text-blue-700",
    CLOSED: "bg-slate-200 text-slate-700",
    MATCHED: "bg-emerald-50 text-emerald-700",
    UNMATCHED: "bg-amber-50 text-amber-700",
  };
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${map[status] ?? "bg-slate-100 text-slate-600"}`}>
      {status.replaceAll("_", " ")}
    </span>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[28px] font-semibold leading-tight text-navy-950">{title}</h1>
        {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
      </div>
      {actions}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${className}`}>{children}</section>;
}
