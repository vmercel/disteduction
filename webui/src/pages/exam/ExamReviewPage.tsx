import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../modules/toast/ToastProvider';
import { getExamQuestions, submitExamAttempt, type Question } from '../../services/exam.service';

export function ExamReviewPage() {
  const { examId } = useParams();
  const [params] = useSearchParams();
  const attemptId = params.get('attemptId');
  const navigate = useNavigate();
  const { notify } = useToast();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!examId) return;
    setLoading(true);
    getExamQuestions(examId)
      .then(setQuestions)
      .catch((e: any) => notify(e.message || 'Failed to load questions', 'error'))
      .finally(() => setLoading(false));
  }, [examId]);

  const submit = async () => {
    if (!examId || !attemptId) return;
    try {
      setSubmitting(true);
      await submitExamAttempt(attemptId);
      notify('Exam submitted', 'success');
      navigate(`/exam/${examId}/results?attemptId=${attemptId}`, { replace: true });
    } catch (e: any) {
      notify(e.message || 'Submit failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6">
      <div>
        <div className="text-xs font-semibold text-zinc-400">Exam</div>
        <div className="mt-1 text-2xl font-semibold text-zinc-50">Review</div>
      </div>

      <Card className="grid gap-3">
        {loading ? (
          <div className="text-sm text-zinc-300">Loading…</div>
        ) : (
          <>
            <div className="text-sm font-semibold text-zinc-100">Ready to submit?</div>
            <div className="text-sm text-zinc-300">
              This will submit your attempt. You answered {questions.length} question(s).
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => navigate(-1)}>
                Back
              </Button>
              <Button onClick={submit} loading={submitting}>
                Submit
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

