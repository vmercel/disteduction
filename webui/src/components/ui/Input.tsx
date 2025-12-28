import React from 'react';
import { cn } from '../../lib/cn';

export function Input({
  label,
  error,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
}) {
  return (
    <label className="block">
      {label && <div className="mb-1 text-xs font-semibold text-zinc-300">{label}</div>}
      <input
        {...props}
        className={cn(
          'h-11 w-full rounded-xl border bg-zinc-950/40 px-3 text-sm text-zinc-100 outline-none ring-brand-500/30 placeholder:text-zinc-500 focus:ring-4',
          error ? 'border-rose-500/60' : 'border-zinc-800',
          className
        )}
      />
      {error && <div className="mt-1 text-xs text-rose-300">{error}</div>}
    </label>
  );
}

