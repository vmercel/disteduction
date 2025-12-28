import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useToast } from '../../modules/toast/ToastProvider';
import { signUpTeacher, getCurrentTeacher } from '../../modules/auth/auth.service';
import { useAuth } from '../../modules/auth/useAuth';

export function TeacherRegisterPage() {
  const { notify } = useToast();
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [institution, setInstitution] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await signUpTeacher(email, password, name, undefined, institution || undefined);
      const teacher = await getCurrentTeacher();
      setUser(teacher);
      navigate('/teacher', { replace: true });
    } catch (err: any) {
      notify(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="text-sm font-semibold text-zinc-100">Create Teacher Account</div>
      <div className="mt-1 text-sm text-zinc-300">Get started in under a minute.</div>
      <form className="mt-6 grid gap-3" onSubmit={onSubmit}>
        <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input label="Institution" value={institution} onChange={(e) => setInstitution(e.target.value)} />
        <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" loading={loading} className="mt-2">
          Create Account
        </Button>
      </form>
      <div className="mt-4 text-xs text-zinc-400">
        Already have an account?{' '}
        <Link className="text-zinc-200 underline" to="/auth/teacher/login">
          Sign in
        </Link>
      </div>
    </Card>
  );
}

