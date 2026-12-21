import * as React from 'react';
import { cn } from '@/lib/utils';

/** Campo de texto do Design System (shadcn/ui adaptado). */
export function Input({ className, type = 'text', ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={type}
      className={cn(
        'flex h-11 w-full rounded-sm border border-border-strong bg-surface px-3.5 py-2 font-sans text-[0.9375rem] text-foreground transition-colors placeholder:text-muted-foreground/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-error',
        className,
      )}
      {...props}
    />
  );
}
