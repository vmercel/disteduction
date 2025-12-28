import { Card } from '../../components/ui/Card';

export function SettingsTermsPage() {
  return (
    <Card className="grid gap-2">
      <div className="text-sm font-semibold text-zinc-100">Terms & Privacy</div>
      <div className="text-sm text-zinc-300">Terms and privacy content will be mirrored from the mobile app.</div>
    </Card>
  );
}

