import { cn } from '../../lib/cn';
import type { ToastItem } from './ToastProvider';

const tone: Record<string, string> = {
  success: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-100',
  error: 'border-rose-400/30 bg-rose-500/10 text-rose-100',
  warning: 'border-amber-400/30 bg-amber-500/10 text-amber-100',
  info: 'border-sky-400/30 bg-sky-500/10 text-sky-100',
};

export function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div className="fixed right-4 top-4 z-50 flex w-[min(420px,calc(100vw-2rem))] flex-col gap-2">
      {toasts.map((t) => (
        <button
          key={t.id}
          onClick={() => onDismiss(t.id)}
          className={cn(
            'rounded-2xl border px-4 py-3 text-left shadow-lg backdrop-blur transition hover:opacity-90',
            tone[t.type] ?? tone.info
          )}
        >
          <div className="text-sm font-semibold capitalize">{t.type}</div>
          <div className="text-sm opacity-90">{t.message}</div>
        </button>
      ))}
    </div>
  );
}

