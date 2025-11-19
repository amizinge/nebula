import { cva, type VariantProps } from 'class-variance-authority';
import { clsx } from 'clsx';
import type { ButtonHTMLAttributes, ReactElement } from 'react';

const buttonStyles = cva(
  'inline-flex items-center justify-center rounded-full border border-transparent font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        primary: 'bg-gradient-to-r from-nebula-500 to-purple-600 text-white shadow-lg shadow-purple-900/40',
        outline: 'bg-transparent border-nebula-500 text-nebula-100',
        ghost: 'bg-white/5 text-white hover:bg-white/10'
      },
      size: {
        sm: 'text-xs px-3 py-1.5',
        md: 'text-sm px-4 py-2',
        lg: 'text-base px-5 py-2.5'
      }
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md'
    }
  }
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonStyles>;

export function Button({ className, variant, size, ...props }: ButtonProps): ReactElement {
  return <button className={clsx(buttonStyles({ variant, size }), className)} {...props} />;
}
