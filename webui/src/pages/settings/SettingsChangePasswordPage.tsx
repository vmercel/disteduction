import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../modules/toast/ToastProvider';
import { useState } from 'react';

export function SettingsChangePasswordPage() {
  const { notify } = useToast();
  const [password, setPassword] = useState('');

  return (
    <Card className="grid gap-4">
      <div className="text-sm font-semibold text-zinc-100">Change Password</div>
      <Input label="New password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <div className="flex justify-end">
        <Button variant="outline" onClick={() => notify('Password reset wiring is next (Supabase auth).', 'info')}>
          Update Password
        </Button>
      </div>
    </Card>
  );
}

