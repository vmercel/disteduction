import { Card } from '../../components/ui/Card';
import { useAuth } from '../../modules/auth/useAuth';

export function StudentProfilePage() {
  const { user } = useAuth();
  return (
    <div className="grid gap-6">
      <div>
        <div className="text-xs font-semibold text-zinc-400">Student</div>
        <div className="mt-1 text-2xl font-semibold text-zinc-50">Profile</div>
      </div>
      <Card>
        {user?.role === 'student' ? (
          <div className="grid gap-1">
            <div className="text-sm font-semibold text-zinc-100">{user.name}</div>
            <div className="text-sm text-zinc-300">Student Number: {user.student_number}</div>
            <div className="text-sm text-zinc-300">Phone: {user.phone}</div>
          </div>
        ) : (
          <div className="text-sm text-zinc-300">No student session.</div>
        )}
      </Card>
    </div>
  );
}

