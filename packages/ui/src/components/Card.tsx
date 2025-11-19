import type { HTMLAttributes, ReactElement } from 'react';
import { clsx } from 'clsx';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>): ReactElement {
  return <div className={clsx('glass-panel rounded-3xl border border-white/5 p-6', className)} {...props} />;
}
