import React from 'react';
import { cn } from '../../lib/cn';

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={cn(
        'rounded-2xl border border-zinc-800 bg-zinc-950/40 p-5 shadow-[0_1px_0_0_rgba(255,255,255,0.06)_inset]',
        className
      )}
    />
  );
}

