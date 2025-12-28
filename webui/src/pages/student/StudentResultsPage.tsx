import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { useToast } from '../../modules/toast/ToastProvider';
import { useAuth } from '../../modules/auth/useAuth';
import { apiClient } from '../../lib/apiClient';

export function StudentResultsPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const studentId = user?.role === 'student' ? user.id : null;
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    if (!studentId) return;
    setLoading(true);
    apiClient
      .get(`/students/${studentId}/results`)
      .then((res) => setResults(res.data?.data || []))
      .catch((e: any) => notify(e.message || 'Failed to load results', 'error'))
      .finally(() => setLoading(false));
  }, [studentId]);

  return (
    <div className="grid gap-6">
      <div>
        <div className="text-xs font-semibold text-zinc-400">Student</div>
        <div className="mt-1 text-2xl font-semibold text-zinc-50">Results</div>
      </div>
      <Card>
        {loading ? (
          <div className="text-sm text-zinc-300">Loading…</div>
        ) : results.length === 0 ? (
          <div className="text-sm text-zinc-300">No results yet.</div>
        ) : (
          <div className="grid gap-2">
            {results.map((r: any) => (
              <div key={r.attempt_id ?? `${r.exam_id}-${r.submitted_at}`} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <div className="text-sm font-semibold text-zinc-100">{r.exam_title ?? 'Exam'}</div>
                <div className="text-xs text-zinc-400">
                  {typeof r.percentage === 'number' ? `${r.percentage.toFixed(1)}%` : '—'} • {r.course_name ?? 'Course'}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
