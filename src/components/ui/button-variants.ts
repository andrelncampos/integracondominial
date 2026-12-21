import { cva, type VariantProps } from 'class-variance-authority';

/**
 * Variantes do Button (estilo shadcn/ui) adaptadas ao Design System da Íntegra.
 * Exportado separadamente para ser reutilizado por `Button.tsx` (React) e
 * `ButtonLink.astro` (link estático, sem JavaScript).
 */
export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-sans text-sm font-semibold transition-colors duration-200 disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-navy-800 text-white hover:bg-navy-700 active:bg-navy-900',
        accent: 'bg-champagne-500 text-navy-900 hover:bg-champagne-200 active:bg-champagne-500',
        outline: 'border border-border-strong text-foreground hover:bg-muted',
        ghost: 'text-foreground hover:bg-muted',
      },
      size: {
        sm: 'h-9 px-3.5 text-[0.8125rem]',
        md: 'h-11 px-5',
        lg: 'h-12 px-6 text-[0.9375rem]',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
