import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { useToast } from '../../modules/toast/ToastProvider';
import { useAuth } from '../../modules/auth/useAuth';
import { getStudentExams, type Exam } from '../../services/exam.service';

export function StudentExamsPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const studentId = user?.role === 'student' ? user.id : null;
    if (!studentId) return;
    setLoading(true);
    getStudentExams(studentId)
      .then(setExams)
      .catch((e: any) => notify(e.message || 'Failed to load exams', 'error'))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="grid gap-6">
      <div>
        <div className="text-xs font-semibold text-zinc-400">Student</div>
        <div className="mt-1 text-2xl font-semibold text-zinc-50">Exams</div>
      </div>
      <Card className="grid gap-2">
        {loading ? (
          <div className="text-sm text-zinc-400">Loading…</div>
        ) : exams.length === 0 ? (
          <div className="text-sm text-zinc-400">No exams available.</div>
        ) : (
          exams.map((e) => (
            <Link
              key={e.id}
              to={`/exam/${e.id}/instructions`}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 hover:bg-white/10"
            >
              <div className="text-sm font-semibold text-zinc-100">{e.title}</div>
              <div className="text-xs text-zinc-400">{e.status} • {e.time_limit_minutes} min</div>
            </Link>
          ))
        )}
      </Card>
    </div>
  );
}
