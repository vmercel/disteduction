import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { useAuth } from '../../modules/auth/useAuth';
import { getTeacherCourses } from '../../services/course.service';
import type { Course } from '../../services/course.service';

export function TeacherDashboardPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const teacherId = user?.role === 'teacher' ? user.id : null;
    if (!teacherId) return;
    setLoading(true);
    getTeacherCourses(teacherId)
      .then(setCourses)
      .finally(() => setLoading(false));
  }, [user]);

  const stats = useMemo(() => {
    return [
      { label: 'Total Courses', value: courses.length },
      { label: 'Active Exams', value: 0 },
      { label: 'Total Students', value: 0 },
      { label: 'Pending Grades', value: 0 },
    ];
  }, [courses.length]);

  return (
    <div className="grid gap-6">
      <div>
        <div className="text-xs font-semibold text-zinc-400">Welcome back</div>
        <div className="mt-1 text-2xl font-semibold text-zinc-50">{user?.name}</div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <div className="text-xs font-semibold text-zinc-400">{s.label}</div>
            <div className="mt-2 text-2xl font-semibold text-zinc-100">{s.value}</div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <div className="text-sm font-semibold text-zinc-100">Quick Actions</div>
          <div className="mt-3 grid gap-2">
            <Link className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200 hover:bg-white/10" to="/teacher/courses">
              Create / Manage Courses →
            </Link>
            <Link className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200 hover:bg-white/10" to="/teacher/exam/create">
              Create Exam →
            </Link>
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-zinc-100">Recent Courses</div>
            <Link to="/teacher/courses" className="text-xs text-zinc-300 underline">
              View all
            </Link>
          </div>
          <div className="mt-3 grid gap-2">
            {loading ? (
              <div className="text-sm text-zinc-400">Loading…</div>
            ) : courses.length === 0 ? (
              <div className="text-sm text-zinc-400">No courses yet.</div>
            ) : (
              courses.slice(0, 3).map((c) => (
                <Link
                  key={c.id}
                  to={`/teacher/course/${c.id}`}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200 hover:bg-white/10"
                >
                  <div className="font-semibold">{c.name}</div>
                  <div className="text-xs text-zinc-400">{c.code}</div>
                </Link>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

