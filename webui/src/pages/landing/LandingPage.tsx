import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export function LandingPage() {
  return (
    <div className="min-h-screen">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(1200px_600px_at_20%_10%,rgba(99,102,241,0.35),transparent),radial-gradient(1000px_500px_at_80%_20%,rgba(16,185,129,0.22),transparent),radial-gradient(1000px_600px_at_40%_90%,rgba(236,72,153,0.18),transparent)]" />

      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-fuchsia-600 text-white shadow-lg shadow-brand-900/30">
            D
          </div>
          <div className="text-sm font-semibold tracking-tight text-zinc-100">
            Distance Education System
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/auth/role">
            <Button variant="outline" size="sm">
              Sign In
            </Button>
          </Link>
          <Link to="/auth/teacher/register">
            <Button size="sm">Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-16 pt-8">
        <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Built for modern teaching workflows
            </div>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-zinc-50 md:text-5xl">
              Create, deliver, and evaluate exams with a clean, ultra-modern web experience.
            </h1>
            <p className="mt-4 max-w-xl text-base text-zinc-300">
              Manage courses, upload materials, enroll students, generate exams, and track outcomes — all
              connected to the same backend as the mobile app.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/auth/teacher/register">
                <Button size="lg">Create a Teacher Account</Button>
              </Link>
              <Link to="/auth/student/login">
                <Button variant="outline" size="lg">
                  Student Login
                </Button>
              </Link>
            </div>
            <div className="mt-6 flex items-center gap-6 text-xs text-zinc-400">
              <div>Supabase Auth + Storage</div>
              <div>Teacher + Student flows</div>
              <div>Responsive dashboards</div>
            </div>
          </div>

          <Card className="relative overflow-hidden p-0">
            <div className="absolute inset-0 bg-[radial-gradient(500px_200px_at_20%_20%,rgba(99,102,241,0.35),transparent),radial-gradient(500px_200px_at_80%_40%,rgba(16,185,129,0.18),transparent)]" />
            <div className="relative p-6">
              <div className="text-xs font-semibold text-zinc-300">Preview</div>
              <div className="mt-3 grid gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-sm font-semibold text-zinc-100">Teacher Dashboard</div>
                  <div className="mt-2 text-xs text-zinc-300">
                    Courses, materials, students, exams, analytics — one workspace.
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-sm font-semibold text-zinc-100">Student Portal</div>
                  <div className="mt-2 text-xs text-zinc-300">
                    Login with PIN, take exams, view results and feedback.
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-sm font-semibold text-zinc-100">Exam Wizard</div>
                  <div className="mt-2 text-xs text-zinc-300">
                    Configure question counts, settings, generate and publish.
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </section>

        <section className="mt-14 grid gap-4 md:grid-cols-3">
          {[
            { title: 'Fast Course Setup', desc: 'Create courses, codes, academic years, and organize content.' },
            { title: 'Material Upload', desc: 'Upload PDFs to Supabase Storage and attach to a course.' },
            { title: 'Exam Lifecycle', desc: 'Generate, save, and publish exams; keep drafts for later.' },
          ].map((f) => (
            <Card key={f.title}>
              <div className="text-sm font-semibold text-zinc-100">{f.title}</div>
              <div className="mt-2 text-sm text-zinc-300">{f.desc}</div>
            </Card>
          ))}
        </section>

        <footer className="mt-14 border-t border-white/10 pt-8 text-xs text-zinc-500">
          © {new Date().getFullYear()} Distance Education System
        </footer>
      </main>
    </div>
  );
}

