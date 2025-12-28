import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../modules/auth/useAuth';
import { useToast } from '../../modules/toast/ToastProvider';
import { useState } from 'react';

export function SettingsEditProfilePage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [name, setName] = useState(user?.role === 'teacher' ? user.name : '');

  return (
    <Card className="grid gap-4">
      <div className="text-sm font-semibold text-zinc-100">Edit Profile</div>
      <Input label="Display name" value={name} onChange={(e) => setName(e.target.value)} />
      <div className="flex justify-end">
        <Button
          variant="outline"
          onClick={() => notify('Profile update wiring is next (Supabase update teachers table).', 'info')}
        >
          Save
        </Button>
      </div>
    </Card>
  );
}

