import { NavLink, Outlet } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../modules/auth/useAuth';

const nav = [
  { to: '/student', label: 'Dashboard' },
  { to: '/student/exams', label: 'Exams' },
  { to: '/student/results', label: 'Results' },
  { to: '/student/profile', label: 'Profile' },
];

export function StudentLayout() {
  const { user, signOut } = useAuth();
  return (
    <div className="min-h-screen">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-[260px_1fr]">
        <aside className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
          <div className="flex items-center gap-3 px-2 py-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-sky-500 text-white">
              S
            </div>
            <div>
              <div className="text-sm font-semibold text-zinc-100">Student</div>
              <div className="text-xs text-zinc-400">{user?.role === 'student' ? user.name : ''}</div>
            </div>
          </div>

          <nav className="mt-3 grid gap-1">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/student'}
                className={({ isActive }) =>
                  [
                    'rounded-2xl px-3 py-2 text-sm font-semibold transition',
                    isActive ? 'bg-white/10 text-white' : 'text-zinc-300 hover:bg-white/5 hover:text-white',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-6 border-t border-white/10 pt-4">
            <Button variant="outline" className="w-full" onClick={() => signOut()}>
              Sign Out
            </Button>
          </div>
        </aside>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

