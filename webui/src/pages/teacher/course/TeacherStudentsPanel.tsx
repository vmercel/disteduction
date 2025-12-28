import { useEffect, useMemo, useState } from 'react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { useToast } from '../../../modules/toast/ToastProvider';
import { enrollStudent, getCourseStudents, removeStudentFromCourse, type EnrollmentWithStudent } from '../../../services/student.service';

export function TeacherStudentsPanel({ courseId }: { courseId: string }) {
  const { notify } = useToast();
  const [students, setStudents] = useState<EnrollmentWithStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [form, setForm] = useState({ studentNumber: '', name: '', phone: '', email: '' });

  const canEnroll = useMemo(() => !!form.studentNumber && !!form.name && !!form.phone, [form]);

  const refresh = async () => {
    setLoading(true);
    try {
      setStudents(await getCourseStudents(courseId));
    } catch (e: any) {
      notify(e.message || 'Failed to load students', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, [courseId]);

  const onEnroll = async () => {
    if (!canEnroll) return;
    try {
      setEnrolling(true);
      const res = await enrollStudent(courseId, form.studentNumber, form.name, form.phone, form.email || undefined);
      notify(`Student enrolled. PIN: ${res.pin}`, 'success');
      setForm({ studentNumber: '', name: '', phone: '', email: '' });
      await refresh();
    } catch (e: any) {
      notify(e.message || 'Enrollment failed', 'error');
    } finally {
      setEnrolling(false);
    }
  };

  const onRemove = async (studentId: string) => {
    try {
      await removeStudentFromCourse(courseId, studentId);
      notify('Student removed', 'success');
      await refresh();
    } catch (e: any) {
      notify(e.message || 'Remove failed', 'error');
    }
  };

  return (
    <Card className="grid gap-4">
      <div className="text-sm font-semibold text-zinc-100">Students</div>

      <Card className="grid gap-3 bg-white/5">
        <div className="text-sm font-semibold text-zinc-100">Enroll student</div>
        <div className="grid gap-3 md:grid-cols-2">
          <Input label="Student Number" value={form.studentNumber} onChange={(e) => setForm({ ...form, studentNumber: e.target.value })} />
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Email (optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="flex justify-end">
          <Button onClick={onEnroll} loading={enrolling} disabled={!canEnroll}>
            Enroll
          </Button>
        </div>
      </Card>

      {loading ? (
        <div className="text-sm text-zinc-400">Loading…</div>
      ) : students.length === 0 ? (
        <div className="text-sm text-zinc-400">No enrolled students yet.</div>
      ) : (
        <div className="grid gap-2">
          {students.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-zinc-100">{s.name}</div>
                <div className="text-xs text-zinc-400">{s.student_number} • {s.phone}</div>
              </div>
              <button className="text-xs text-rose-200 underline" onClick={() => onRemove(s.id)}>
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

