import { useMemo, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useToast } from '../../modules/toast/ToastProvider';
import { createExam, createQuestion, publishExam } from '../../services/exam.service';
import { getTeacherCourses, type Course } from '../../services/course.service';
import { getCourseMaterials, type Material } from '../../services/material.service';
import { useAuth } from '../../modules/auth/useAuth';

type QuestionType = 'mcq' | 'fillBlank' | 'openEnded';

interface GeneratedQuestion {
  type: QuestionType;
  question: string;
  points: number;
  options?: string[];
  correctAnswer: any;
  explanation?: string;
  rubric?: Array<{ criterion: string; points: number }>;
}

export function TeacherExamCreatePage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const teacherId = user?.role === 'teacher' ? user.id : null;

  const [courses, setCourses] = useState<Course[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [loadingMaterials, setLoadingMaterials] = useState(false);
  const [saving, setSaving] = useState(false);

  const [courseId, setCourseId] = useState('');
  const [materialId, setMaterialId] = useState('');
  const [examTitle, setExamTitle] = useState('');
  const [pageStart, setPageStart] = useState('1');
  const [pageEnd, setPageEnd] = useState('1');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [publishOnline, setPublishOnline] = useState(true);

  const [counts, setCounts] = useState({ mcq: 5, fillBlank: 3, openEnded: 2 });
  const [points, setPoints] = useState({ mcq: 2, fillBlank: 3, openEnded: 5 });
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);

  const totalQuestions = counts.mcq + counts.fillBlank + counts.openEnded;

  const loadCourses = async () => {
    if (!teacherId) return;
    try {
      setLoadingCourses(true);
      const data = await getTeacherCourses(teacherId);
      setCourses(data);
    } catch (e: any) {
      notify(e.message || 'Failed to load courses', 'error');
    } finally {
      setLoadingCourses(false);
    }
  };

  const loadMaterials = async (cid: string) => {
    try {
      setLoadingMaterials(true);
      const data = await getCourseMaterials(cid);
      setMaterials(data.filter((m) => m.processing_status === 'ready'));
    } catch (e: any) {
      notify(e.message || 'Failed to load materials', 'error');
    } finally {
      setLoadingMaterials(false);
    }
  };

  const canGenerate = useMemo(() => !!courseId && !!materialId && !!examTitle && totalQuestions > 0, [courseId, materialId, examTitle, totalQuestions]);
  const canSave = useMemo(() => canGenerate && questions.length === totalQuestions, [canGenerate, questions.length, totalQuestions]);

  const generate = () => {
    if (!canGenerate) return;
    const out: GeneratedQuestion[] = [];
    for (let i = 0; i < counts.mcq; i++) {
      out.push({
        type: 'mcq',
        question: `MCQ ${i + 1}: Sample question about ${examTitle}?`,
        points: points.mcq,
        options: ['A', 'B', 'C', 'D'],
        correctAnswer: 1,
        explanation: 'B is correct.',
      });
    }
    for (let i = 0; i < counts.fillBlank; i++) {
      out.push({
        type: 'fillBlank',
        question: `Fill blank ${i + 1}: The _____ is important in ${examTitle}.`,
        points: points.fillBlank,
        correctAnswer: 'answer',
      });
    }
    for (let i = 0; i < counts.openEnded; i++) {
      out.push({
        type: 'openEnded',
        question: `Open-ended ${i + 1}: Explain a key idea from ${examTitle}.`,
        points: points.openEnded,
        correctAnswer: 'Model answer...',
        rubric: [
          { criterion: 'Clarity', points: points.openEnded * 0.4 },
          { criterion: 'Completeness', points: points.openEnded * 0.6 },
        ],
      });
    }
    setQuestions(out);
    notify(`Generated ${out.length} questions`, 'success');
  };

  const save = async () => {
    try {
      if (!canSave) return;
      setSaving(true);

      const exam = await createExam({
        course_id: courseId,
        material_id: materialId,
        title: examTitle,
        time_limit_minutes: durationMinutes,
        start_datetime: new Date().toISOString(),
        end_datetime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        settings: {
          shuffle_questions: true,
          shuffle_options: true,
          allow_retakes: false,
          max_attempts: 1,
          show_correct_answers: true,
          show_results_immediately: true,
        },
      });

      await Promise.all(
        questions.map((q, index) =>
          createQuestion({
            exam_id: exam.id,
            type: q.type === 'fillBlank' ? 'fill_blank' : q.type === 'openEnded' ? 'open_ended' : 'mcq',
            text: q.question,
            options: q.options,
            correct_answer: q.correctAnswer,
            points: q.points,
            grading_rubric: q.rubric,
            order_index: index + 1,
          })
        )
      );

      if (publishOnline) {
        await publishExam(exam.id);
      }

      notify('Exam created', 'success');
      setQuestions([]);
    } catch (e: any) {
      notify(e.message || 'Failed to create exam', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6">
      <div>
        <div className="text-xs font-semibold text-zinc-400">Teacher</div>
        <div className="mt-1 text-2xl font-semibold text-zinc-50">Create Exam</div>
      </div>

      <Card className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-semibold text-zinc-100">Basic</div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={loadCourses} disabled={loadingCourses}>
              {loadingCourses ? 'Loading…' : 'Load Courses'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadMaterials(courseId)}
              disabled={!courseId || loadingMaterials}
            >
              {loadingMaterials ? 'Loading…' : 'Load Materials'}
            </Button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <label className="block">
            <div className="mb-1 text-xs font-semibold text-zinc-300">Course</div>
            <select
              value={courseId}
              onChange={(e) => {
                setCourseId(e.target.value);
                setMaterialId('');
                setMaterials([]);
              }}
              className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950/40 px-3 text-sm text-zinc-100"
            >
              <option value="">Select course…</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <div className="mb-1 text-xs font-semibold text-zinc-300">Material</div>
            <select
              value={materialId}
              onChange={(e) => setMaterialId(e.target.value)}
              className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950/40 px-3 text-sm text-zinc-100"
            >
              <option value="">Select material…</option>
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </label>

          <Input label="Exam Title" value={examTitle} onChange={(e) => setExamTitle(e.target.value)} className="md:col-span-2" />

          <Input label="From Page" value={pageStart} onChange={(e) => setPageStart(e.target.value)} />
          <Input label="To Page" value={pageEnd} onChange={(e) => setPageEnd(e.target.value)} />

          <Input
            label="Duration (minutes)"
            type="number"
            value={String(durationMinutes)}
            onChange={(e) => setDurationMinutes(Math.max(1, parseInt(e.target.value || '60', 10)))}
          />
          <label className="flex items-center gap-2 text-sm text-zinc-200">
            <input type="checkbox" checked={publishOnline} onChange={(e) => setPublishOnline(e.target.checked)} />
            Publish online after creation
          </label>
        </div>
      </Card>

      <Card className="grid gap-4">
        <div className="text-sm font-semibold text-zinc-100">Question counts</div>
        <div className="grid gap-3 md:grid-cols-3">
          <Input label="MCQ" type="number" value={String(counts.mcq)} onChange={(e) => setCounts({ ...counts, mcq: Math.max(0, parseInt(e.target.value || '0', 10)) })} />
          <Input label="Fill Blank" type="number" value={String(counts.fillBlank)} onChange={(e) => setCounts({ ...counts, fillBlank: Math.max(0, parseInt(e.target.value || '0', 10)) })} />
          <Input label="Open Ended" type="number" value={String(counts.openEnded)} onChange={(e) => setCounts({ ...counts, openEnded: Math.max(0, parseInt(e.target.value || '0', 10)) })} />
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <Input label="MCQ Points" type="number" value={String(points.mcq)} onChange={(e) => setPoints({ ...points, mcq: Math.max(1, parseInt(e.target.value || '1', 10)) })} />
          <Input label="Fill Blank Points" type="number" value={String(points.fillBlank)} onChange={(e) => setPoints({ ...points, fillBlank: Math.max(1, parseInt(e.target.value || '1', 10)) })} />
          <Input label="Open Ended Points" type="number" value={String(points.openEnded)} onChange={(e) => setPoints({ ...points, openEnded: Math.max(1, parseInt(e.target.value || '1', 10)) })} />
        </div>
        <div className="flex items-center justify-between">
          <div className="text-sm text-zinc-300">Total requested: {totalQuestions}</div>
          <Button onClick={generate} disabled={!canGenerate}>
            Generate
          </Button>
        </div>
      </Card>

      <Card className="grid gap-3">
        <div className="text-sm font-semibold text-zinc-100">Generated questions</div>
        {questions.length === 0 ? (
          <div className="text-sm text-zinc-400">Generate questions to preview and save.</div>
        ) : (
          <div className="grid gap-2">
            {questions.slice(0, 8).map((q, i) => (
              <div key={i} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <div className="text-xs font-semibold text-zinc-400">{q.type.toUpperCase()} • {q.points} pts</div>
                <div className="mt-1 text-sm text-zinc-100">{q.question}</div>
              </div>
            ))}
            {questions.length > 8 && <div className="text-xs text-zinc-400">…and {questions.length - 8} more</div>}
          </div>
        )}
        <div className="flex justify-end">
          <Button onClick={save} loading={saving} disabled={!canSave}>
            Create Exam
          </Button>
        </div>
      </Card>
    </div>
  );
}
