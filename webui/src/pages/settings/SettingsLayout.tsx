import { Link, NavLink, Outlet } from 'react-router-dom';
import { Card } from '../../components/ui/Card';

const items = [
  { to: '/settings/edit-profile', label: 'Edit Profile' },
  { to: '/settings/change-password', label: 'Change Password' },
  { to: '/settings/notifications', label: 'Notifications' },
  { to: '/settings/help', label: 'Help' },
  { to: '/settings/terms', label: 'Terms' },
];

export function SettingsLayout() {
  return (
    <div className="grid gap-6">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-xs font-semibold text-zinc-400">Settings</div>
          <div className="mt-1 text-2xl font-semibold text-zinc-50">Account & App</div>
        </div>
        <Link className="text-xs text-zinc-300 underline" to="/teacher/profile">
          Back to profile
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="grid gap-1 p-3">
          {items.map((i) => (
            <NavLink
              key={i.to}
              to={i.to}
              className={({ isActive }) =>
                [
                  'rounded-xl px-3 py-2 text-sm font-semibold transition',
                  isActive ? 'bg-white/10 text-white' : 'text-zinc-300 hover:bg-white/5 hover:text-white',
                ].join(' ')
              }
            >
              {i.label}
            </NavLink>
          ))}
        </Card>
        <Outlet />
      </div>
    </div>
  );
}

