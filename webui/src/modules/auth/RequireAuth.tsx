import { Navigate, useLocation } from 'react-router-dom';
import type { UserRole } from './types';
import { useAuth } from './useAuth';

export function RequireAuth({ role, children }: { role: UserRole; children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="grid min-h-screen place-items-center text-sm text-zinc-300">Loading…</div>;

  if (!user) {
    return <Navigate to="/auth/role" replace state={{ from: location.pathname }} />;
  }

  if (user.role !== role) {
    return <Navigate to={user.role === 'teacher' ? '/teacher' : '/student'} replace />;
  }

  return <>{children}</>;
}

