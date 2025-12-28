import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';

export function RoleSelectPage() {
  return (
    <div className="grid gap-4">
      <div className="text-sm font-semibold text-zinc-100">Choose a role</div>
      <div className="grid gap-4 md:grid-cols-2">
        <Link to="/auth/teacher/login">
          <Card className="group cursor-pointer hover:border-brand-500/50">
            <div className="text-sm font-semibold text-zinc-100">Teacher</div>
            <div className="mt-1 text-sm text-zinc-300">Manage courses, materials, students, exams.</div>
            <div className="mt-4 text-xs text-zinc-400 group-hover:text-zinc-300">Continue →</div>
          </Card>
        </Link>
        <Link to="/auth/student/login">
          <Card className="group cursor-pointer hover:border-emerald-500/40">
            <div className="text-sm font-semibold text-zinc-100">Student</div>
            <div className="mt-1 text-sm text-zinc-300">Login with student number + PIN.</div>
            <div className="mt-4 text-xs text-zinc-400 group-hover:text-zinc-300">Continue →</div>
          </Card>
        </Link>
      </div>
    </div>
  );
}

