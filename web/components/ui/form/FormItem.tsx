import type { ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';

export type FormItemProps = ComponentPropsWithoutRef<'div'>;

export function FormItem({ className, ...props }: FormItemProps) {
  return <div className={clsx('grid gap-2', className)} {...props} />;
}
