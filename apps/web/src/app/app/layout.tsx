import { logoutAction, setPeriodAction } from "@/server/actions";
import { currentContext } from "@/server/session";
import Link from "next/link";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/app", label: "Dashboard" },
  { href: "/app/transactions", label: "Inbox" },
  { href: "/app/imports", label: "Import" },
  { href: "/app/reconciliation", label: "Rekonsiliasi" },
  { href: "/app/review", label: "Review AI" },
  { href: "/app/journals", label: "Jurnal" },
  { href: "/app/ledger", label: "Buku Besar" },
  { href: "/app/accounts", label: "Bagan Akun" },
  { href: "/app/budget", label: "Anggaran" },
  { href: "/app/scenarios", label: "Skenario" },
  { href: "/app/assets", label: "Aset" },
  { href: "/app/reports", label: "Laporan" },
  { href: "/app/invoices", label: "AR / AP" },
  { href: "/app/closing", label: "Closing" },
  { href: "/app/rules", label: "Rules" },
  { href: "/app/audit", label: "Audit" },
  { href: "/app/copilot", label: "Copilot" },
  { href: "/app/settings", label: "Pengaturan" },
];

const MOBILE = [
  { href: "/app", label: "Home" },
  { href: "/app/transactions", label: "Inbox" },
  { href: "/app/review", label: "Review" },
  { href: "/app/reports", label: "Laporan" },
  { href: "/app/copilot", label: "Lainnya" },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await currentContext();
  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-slate-200 bg-white lg:flex lg:flex-col">
        <div className="px-5 py-5">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">Neraca</div>
          <div className="mt-1 text-sm font-semibold text-navy-950">{ctx.company.name}</div>
          <div className="text-xs text-slate-500">{ctx.role}</div>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-8">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-navy-950"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur">
          <div>
            <div className="text-sm font-semibold text-navy-950">{ctx.user.name}</div>
            <div className="text-xs text-slate-500">Periode {ctx.period}</div>
          </div>
          <div className="flex items-center gap-2">
            <form action={setPeriodAction}>
              <select
                name="period"
                defaultValue={ctx.period}
                className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
              >
                {["2026-06", "2026-07", "2026-08", "2026-09"].map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <button className="ml-1 rounded-lg bg-slate-100 px-2 py-1.5 text-xs">OK</button>
            </form>
            <Link href="/app/copilot" className="hidden rounded-lg bg-navy-950 px-3 py-1.5 text-xs font-medium text-white sm:inline">
              Tanya AI
            </Link>
            <form action={logoutAction}>
              <button className="text-xs text-slate-500">Keluar</button>
            </form>
          </div>
        </header>
        <main className="px-4 py-6 pb-24 lg:px-8">{children}</main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-slate-200 bg-white lg:hidden">
        {MOBILE.map((item) => (
          <Link key={item.href} href={item.href} className="py-3 text-center text-[11px] text-slate-600">
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
