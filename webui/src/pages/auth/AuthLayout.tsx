import { Outlet, Link } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="min-h-screen">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(1200px_600px_at_20%_10%,rgba(99,102,241,0.25),transparent),radial-gradient(1000px_500px_at_80%_20%,rgba(16,185,129,0.18),transparent)]" />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link to="/" className="text-sm font-semibold text-zinc-100">
          Distance Education System
        </Link>
        <div className="text-xs text-zinc-400">Secure sign-in powered by Supabase</div>
      </header>
      <main className="mx-auto max-w-6xl px-6 pb-16">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <div className="text-xs font-semibold text-zinc-300">Welcome</div>
            <div className="mt-2 text-2xl font-semibold text-zinc-50">Sign in to continue</div>
            <div className="mt-2 text-sm text-zinc-300">
              Choose your role. Teachers manage courses and exams. Students login with a PIN.
            </div>
            <div className="mt-6 text-xs text-zinc-400">
              Tip: Use the same backend configuration as `mobileui` via `.env`.
            </div>
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  );
}

