import { loginAction } from "@/server/actions";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(160deg,#071C42,#0b2a5c_45%,#1e3a8a)] px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">Neraca</p>
        <h1 className="mt-2 text-[28px] font-semibold text-navy-950">Masuk ke buku pintar</h1>
        <p className="mt-2 text-sm text-slate-500">
          Accounting Intelligence Platform. Data mentah tetap utuh, jurnal resmi berimbang.
        </p>
        <form action={loginAction} className="mt-8 space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Email
            <input
              name="email"
              type="email"
              required
              defaultValue="owner@solusi.digital"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Kata sandi
            <input
              name="password"
              type="password"
              required
              defaultValue="Demo1234!"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Masuk
          </button>
        </form>
        <p className="mt-6 text-xs text-slate-400">Demo: PT Solusi Digital Indonesia · periode Agustus 2026</p>
      </div>
    </main>
  );
}
