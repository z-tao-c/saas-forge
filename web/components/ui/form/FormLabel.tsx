import type { ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';

export type FormLabelProps = ComponentPropsWithoutRef<'label'>;

export function FormLabel({ className, ...props }: FormLabelProps) {
  return (
    <label
      className={clsx(
        'text-sm font-semibold text-[var(--text-secondary)]',
        className,
      )}
      {...props}
    />
  );
}
