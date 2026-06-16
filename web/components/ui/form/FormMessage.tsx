import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import clsx from 'clsx';

export type FormMessageProps = ComponentPropsWithoutRef<'p'> & {
  children?: ReactNode;
};

export function FormMessage({
  children,
  className,
  ...props
}: FormMessageProps) {
  if (!children) {
    return null;
  }

  return (
    <p
      className={clsx('text-xs font-semibold text-rose-500', className)}
      {...props}
    >
      {children}
    </p>
  );
}
