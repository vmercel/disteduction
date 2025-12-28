import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../../components/ui/Card';
import { getCourseExams, type Exam } from '../../../services/exam.service';
import { useToast } from '../../../modules/toast/ToastProvider';

export function TeacherExamsPanel({ courseId }: { courseId: string }) {
  const { notify } = useToast();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getCourseExams(courseId)
      .then(setExams)
      .catch((e: any) => notify(e.message || 'Failed to load exams', 'error'))
      .finally(() => setLoading(false));
  }, [courseId]);

  return (
    <Card className="grid gap-3">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold text-zinc-100">Exams</div>
        <Link to="/teacher/exam/create" className="text-xs text-zinc-200 underline">
          Create exam
        </Link>
      </div>
      {loading ? (
        <div className="text-sm text-zinc-400">Loading…</div>
      ) : exams.length === 0 ? (
        <div className="text-sm text-zinc-400">No exams yet.</div>
      ) : (
        <div className="grid gap-2">
          {exams.map((e) => (
            <div key={e.id} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <div className="text-sm font-semibold text-zinc-100">{e.title}</div>
              <div className="text-xs text-zinc-400">{e.status}</div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

