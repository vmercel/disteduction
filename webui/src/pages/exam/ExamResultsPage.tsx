import { Card } from '../../components/ui/Card';

export function ExamResultsPage() {
  return (
    <div className="grid gap-6">
      <div>
        <div className="text-xs font-semibold text-zinc-400">Exam</div>
        <div className="mt-1 text-2xl font-semibold text-zinc-50">Results</div>
      </div>
      <Card>
        <div className="text-sm text-zinc-300">
          Results rendering (grading + feedback) will be wired to the existing backend next.
        </div>
      </Card>
    </div>
  );
}

