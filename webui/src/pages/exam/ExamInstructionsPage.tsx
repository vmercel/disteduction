import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../modules/toast/ToastProvider';
import { useAuth } from '../../modules/auth/useAuth';
import { getExamById, getStudentAttempt, startExamAttempt, type ExamAttempt, type Exam } from '../../services/exam.service';

export function ExamInstructionsPage() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { notify } = useToast();
  const { user } = useAuth();

  const studentId = user?.role === 'student' ? user.id : null;
  const [exam, setExam] = useState<Exam | null>(null);
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (!examId || !studentId) return;
    setLoading(true);
    Promise.all([getExamById(examId), getStudentAttempt(studentId, examId)])
      .then(([ex, at]) => {
        setExam(ex);
        setAttempt(at);
      })
      .catch((e: any) => notify(e.message || 'Failed to load exam', 'error'))
      .finally(() => setLoading(false));
  }, [examId, studentId]);

  const start = async () => {
    if (!examId || !studentId) return;
    try {
      setStarting(true);
      const currentAttempt = attempt && attempt.status === 'in_progress' ? attempt : await startExamAttempt(studentId, examId);
      navigate(`/exam/${examId}/session?attemptId=${currentAttempt.id}`, { replace: true });
    } catch (e: any) {
      notify(e.message || 'Failed to start exam', 'error');
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="grid gap-6">
      <div>
        <div className="text-xs font-semibold text-zinc-400">Exam</div>
        <div className="mt-1 text-2xl font-semibold text-zinc-50">Instructions</div>
      </div>

      <Card>
        {loading ? (
          <div className="text-sm text-zinc-300">Loading…</div>
        ) : !exam ? (
          <div className="text-sm text-zinc-300">Exam not found.</div>
        ) : (
          <div className="grid gap-3">
            <div>
              <div className="text-sm font-semibold text-zinc-100">{exam.title}</div>
              <div className="mt-1 text-sm text-zinc-300">
                Time limit: {exam.time_limit_minutes} minutes
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-zinc-300">
              Answer all questions to the best of your ability. Your progress is saved as you type.
            </div>

            <div className="flex justify-end">
              <Button onClick={start} loading={starting}>
                {attempt?.status === 'in_progress' ? 'Resume Exam' : 'Start Exam'}
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

