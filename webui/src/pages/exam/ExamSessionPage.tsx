import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useToast } from '../../modules/toast/ToastProvider';
import { getExamQuestions, saveAnswer, type Question } from '../../services/exam.service';

export function ExamSessionPage() {
  const { examId } = useParams();
  const [params] = useSearchParams();
  const attemptId = params.get('attemptId');
  const navigate = useNavigate();
  const { notify } = useToast();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    if (!examId) return;
    setLoading(true);
    getExamQuestions(examId)
      .then(setQuestions)
      .catch((e: any) => notify(e.message || 'Failed to load questions', 'error'))
      .finally(() => setLoading(false));
  }, [examId]);

  const unanswered = useMemo(() => {
    return questions.filter((q) => !(answers[q.id] || '').trim()).length;
  }, [questions, answers]);

  const setAnswer = async (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    if (!attemptId) return;
    try {
      setSaving(questionId);
      await saveAnswer(attemptId, questionId, value);
    } catch (e: any) {
      notify(e.message || 'Failed to save answer', 'error');
    } finally {
      setSaving(null);
    }
  };

  const goReview = () => {
    if (!examId || !attemptId) return;
    navigate(`/exam/${examId}/review?attemptId=${attemptId}`);
  };

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-zinc-400">Exam</div>
          <div className="mt-1 text-2xl font-semibold text-zinc-50">Session</div>
        </div>
        <div className="text-sm text-zinc-300">
          Unanswered: <span className="font-semibold text-white">{unanswered}</span>
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-zinc-300">Loading…</div>
      ) : questions.length === 0 ? (
        <Card>
          <div className="text-sm text-zinc-300">No questions found for this exam.</div>
        </Card>
      ) : (
        <div className="grid gap-3">
          {questions.map((q, idx) => (
            <Card key={q.id} className="grid gap-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-semibold text-zinc-400">
                  Question {idx + 1} • {q.type.toUpperCase()} • {q.points} pts
                </div>
                {saving === q.id && <div className="text-xs text-zinc-400">Saving…</div>}
              </div>
              <div className="text-sm font-semibold text-zinc-100">{q.text}</div>

              {q.type === 'mcq' && Array.isArray(q.options) ? (
                <div className="grid gap-2">
                  {q.options.map((opt, i) => (
                    <label
                      key={i}
                      className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200 hover:bg-white/10"
                    >
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        checked={answers[q.id] === String(i)}
                        onChange={() => setAnswer(q.id, String(i))}
                      />
                      <span className="min-w-0">{opt}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <Input
                  label={q.type === 'fill_blank' ? 'Answer' : 'Your response'}
                  value={answers[q.id] ?? ''}
                  onChange={(e) => setAnswer(q.id, e.target.value)}
                />
              )}
            </Card>
          ))}

          <div className="flex justify-end">
            <Button onClick={goReview} variant="outline">
              Review & Submit
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

