import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useToast } from '../../modules/toast/ToastProvider';
import { signInStudent } from '../../modules/auth/auth.service';
import { useAuth } from '../../modules/auth/useAuth';

export function StudentLoginPage() {
  const { notify } = useToast();
  const { setStudent } = useAuth();
  const navigate = useNavigate();
  const [studentNumber, setStudentNumber] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      const student = await signInStudent(studentNumber, pin);
      setStudent(student);
      navigate('/student', { replace: true });
    } catch (err: any) {
      notify(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="text-sm font-semibold text-zinc-100">Student Login</div>
      <div className="mt-1 text-sm text-zinc-300">Enter your student number and 6-digit PIN.</div>
      <form className="mt-6 grid gap-3" onSubmit={onSubmit}>
        <Input label="Student Number" value={studentNumber} onChange={(e) => setStudentNumber(e.target.value)} />
        <Input label="PIN" value={pin} onChange={(e) => setPin(e.target.value)} />
        <Button type="submit" loading={loading} className="mt-2">
          Sign In
        </Button>
      </form>
      <div className="mt-4 text-xs text-zinc-400">
        Your PIN is provided by your teacher during enrollment.
      </div>
    </Card>
  );
}

