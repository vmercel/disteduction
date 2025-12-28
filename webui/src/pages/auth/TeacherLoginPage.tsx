import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useToast } from '../../modules/toast/ToastProvider';
import { signInTeacher, getCurrentTeacher } from '../../modules/auth/auth.service';
import { useAuth } from '../../modules/auth/useAuth';

export function TeacherLoginPage() {
  const { notify } = useToast();
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await signInTeacher(email, password);
      const teacher = await getCurrentTeacher();
      setUser(teacher);
      navigate('/teacher', { replace: true });
    } catch (err: any) {
      notify(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="text-sm font-semibold text-zinc-100">Teacher Login</div>
      <div className="mt-1 text-sm text-zinc-300">Sign in to manage your courses and exams.</div>
      <form className="mt-6 grid gap-3" onSubmit={onSubmit}>
        <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" loading={loading} className="mt-2">
          Sign In
        </Button>
      </form>
      <div className="mt-4 text-xs text-zinc-400">
        No account?{' '}
        <Link className="text-zinc-200 underline" to="/auth/teacher/register">
          Create one
        </Link>
      </div>
    </Card>
  );
}

