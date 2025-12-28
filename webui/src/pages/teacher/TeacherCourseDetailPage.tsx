import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../modules/toast/ToastProvider';
import { getCourseById, type Course } from '../../services/course.service';
import { TeacherMaterialsPanel } from './course/TeacherMaterialsPanel';
import { TeacherStudentsPanel } from './course/TeacherStudentsPanel';
import { TeacherExamsPanel } from './course/TeacherExamsPanel';

type Tab = 'overview' | 'materials' | 'students' | 'exams';

export function TeacherCourseDetailPage() {
  const { courseId } = useParams();
  const { notify } = useToast();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('overview');

  useEffect(() => {
    if (!courseId) return;
    setLoading(true);
    getCourseById(courseId)
      .then(setCourse)
      .catch((e: any) => notify(e.message || 'Failed to load course', 'error'))
      .finally(() => setLoading(false));
  }, [courseId]);

  const tabs = useMemo(
    () => [
      { id: 'overview' as const, label: 'Overview' },
      { id: 'materials' as const, label: 'Materials' },
      { id: 'students' as const, label: 'Students' },
      { id: 'exams' as const, label: 'Exams' },
    ],
    []
  );

  if (loading) return <div className="text-sm text-zinc-300">Loading…</div>;
  if (!course) return <div className="text-sm text-zinc-300">Course not found.</div>;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-zinc-400">{course.code}</div>
          <div className="mt-1 text-2xl font-semibold text-zinc-50">{course.name}</div>
          {course.description && <div className="mt-1 text-sm text-zinc-300">{course.description}</div>}
        </div>
        <Link to="/teacher/exam/create">
          <Button variant="outline">Create Exam</Button>
        </Link>
      </div>

      <Card className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={[
              'rounded-xl px-3 py-2 text-sm font-semibold transition',
              tab === t.id ? 'bg-white/10 text-white' : 'text-zinc-300 hover:bg-white/5 hover:text-white',
            ].join(' ')}
          >
            {t.label}
          </button>
        ))}
      </Card>

      {tab === 'overview' && (
        <Card>
          <div className="text-sm font-semibold text-zinc-100">Overview</div>
          <div className="mt-2 text-sm text-zinc-300">
            Use the tabs to manage materials, enroll students, and generate exams for this course.
          </div>
        </Card>
      )}

      {tab === 'materials' && <TeacherMaterialsPanel courseId={course.id} />}
      {tab === 'students' && <TeacherStudentsPanel courseId={course.id} />}
      {tab === 'exams' && <TeacherExamsPanel courseId={course.id} />}
    </div>
  );
}

