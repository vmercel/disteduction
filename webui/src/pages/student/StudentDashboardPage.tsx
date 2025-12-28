import { Card } from '../../components/ui/Card';
import { useAuth } from '../../modules/auth/useAuth';

export function StudentDashboardPage() {
  const { user } = useAuth();
  return (
    <div className="grid gap-6">
      <div>
        <div className="text-xs font-semibold text-zinc-400">Welcome back</div>
        <div className="mt-1 text-2xl font-semibold text-zinc-50">{user?.role === 'student' ? user.name : 'Student'}</div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <div className="text-xs font-semibold text-zinc-400">Available Exams</div>
          <div className="mt-2 text-2xl font-semibold text-zinc-100">—</div>
        </Card>
        <Card>
          <div className="text-xs font-semibold text-zinc-400">Completed</div>
          <div className="mt-2 text-2xl font-semibold text-zinc-100">—</div>
        </Card>
        <Card>
          <div className="text-xs font-semibold text-zinc-400">Average Score</div>
          <div className="mt-2 text-2xl font-semibold text-zinc-100">—</div>
        </Card>
      </div>
      <Card>
        <div className="text-sm font-semibold text-zinc-100">Quick links</div>
        <div className="mt-2 text-sm text-zinc-300">Use the sidebar to view exams and results.</div>
      </Card>
    </div>
  );
}

