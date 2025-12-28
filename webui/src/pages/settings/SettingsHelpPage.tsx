import { Card } from '../../components/ui/Card';

export function SettingsHelpPage() {
  return (
    <Card className="grid gap-2">
      <div className="text-sm font-semibold text-zinc-100">Help</div>
      <div className="text-sm text-zinc-300">
        For support, contact your administrator or check the project docs.
      </div>
    </Card>
  );
}

