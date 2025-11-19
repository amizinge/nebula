import Image from 'next/image';
import type { HTMLAttributes, ReactElement } from 'react';
import { clsx } from 'clsx';

export type AvatarProps = HTMLAttributes<HTMLDivElement> & {
  name: string;
  src?: string;
  size?: number;
};

export function Avatar({ name, src, size = 48, className, ...props }: AvatarProps): ReactElement {
  return (
    <div
      className={clsx('relative flex items-center justify-center rounded-full bg-gradient-to-br from-nebula-500 to-purple-700 text-sm font-semibold uppercase', className)}
      style={{ width: size, height: size }}
      {...props}
    >
      {src ? (
        <Image src={src} alt={name} fill className="rounded-full object-cover" />
      ) : (
        name
          .split(' ')
          .map((chunk) => chunk[0])
          .slice(0, 2)
          .join('')
      )}
    </div>
  );
}
