import { Card } from '../../components/ui/Card';
import { useAuth } from '../../modules/auth/useAuth';
import { Link } from 'react-router-dom';

export function TeacherProfilePage() {
  const { user } = useAuth();
  return (
    <div className="grid gap-6">
      <div>
        <div className="text-xs font-semibold text-zinc-400">Teacher</div>
        <div className="mt-1 text-2xl font-semibold text-zinc-50">Profile</div>
      </div>
      <Card>
        <div className="text-sm font-semibold text-zinc-100">{user?.name}</div>
        <div className="mt-1 text-sm text-zinc-300">{user?.email}</div>
        <div className="mt-4">
          <Link className="text-xs text-zinc-200 underline" to="/settings/edit-profile">
            Settings →
          </Link>
        </div>
      </Card>
    </div>
  );
}
