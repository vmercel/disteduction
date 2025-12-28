import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useToast } from '../../modules/toast/ToastProvider';
import { useAuth } from '../../modules/auth/useAuth';
import { createCourse, getTeacherCourses, type Course } from '../../services/course.service';

export function TeacherCoursesPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const teacherId = user?.role === 'teacher' ? user.id : null;

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', code: '', academic_year: '2024/2025', description: '' });

  const canCreate = useMemo(() => !!form.name && !!form.code && !!form.academic_year, [form]);

  const refresh = async () => {
    if (!teacherId) return;
    setLoading(true);
    try {
      setCourses(await getTeacherCourses(teacherId));
    } catch (e: any) {
      notify(e.message || 'Failed to load courses', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, [teacherId]);

  const onCreate = async () => {
    if (!teacherId || !canCreate) return;
    try {
      setCreating(true);
      await createCourse(teacherId, {
        name: form.name,
        code: form.code,
        academic_year: form.academic_year,
        description: form.description || undefined,
      });
      setForm({ name: '', code: '', academic_year: '2024/2025', description: '' });
      notify('Course created', 'success');
      await refresh();
    } catch (e: any) {
      notify(e.message || 'Failed to create course', 'error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="grid gap-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-zinc-400">Teacher</div>
          <div className="mt-1 text-2xl font-semibold text-zinc-50">Courses</div>
        </div>
      </div>

      <Card className="grid gap-3">
        <div className="text-sm font-semibold text-zinc-100">Create a course</div>
        <div className="grid gap-3 md:grid-cols-2">
          <Input label="Course Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Course Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          <Input
            label="Academic Year"
            value={form.academic_year}
            onChange={(e) => setForm({ ...form, academic_year: e.target.value })}
          />
          <Input
            label="Description (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <div className="flex justify-end">
          <Button onClick={onCreate} loading={creating} disabled={!canCreate}>
            Create Course
          </Button>
        </div>
      </Card>

      <Card>
        <div className="text-sm font-semibold text-zinc-100">Your courses</div>
        <div className="mt-3 grid gap-2">
          {loading ? (
            <div className="text-sm text-zinc-400">Loading…</div>
          ) : courses.length === 0 ? (
            <div className="text-sm text-zinc-400">No courses yet.</div>
          ) : (
            courses.map((c) => (
              <Link
                key={c.id}
                to={`/teacher/course/${c.id}`}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 hover:bg-white/10"
              >
                <div className="text-sm font-semibold text-zinc-100">{c.name}</div>
                <div className="text-xs text-zinc-400">{c.code} • {c.academic_year}</div>
              </Link>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}

