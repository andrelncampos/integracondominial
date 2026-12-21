import * as React from 'react';
import { cn } from '@/lib/utils';

/** Área de texto do Design System (shadcn/ui adaptado). */
export function Textarea({
  className,
  rows = 4,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={rows}
      className={cn(
        'flex min-h-24 w-full rounded-sm border border-border-strong bg-surface px-3.5 py-2.5 font-sans text-[0.9375rem] text-foreground transition-colors placeholder:text-muted-foreground/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-error',
        className,
      )}
      {...props}
    />
  );
}
