import type { InputHTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import {
  Controller,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import { FormControl } from './FormControl';
import { FormItem } from './FormItem';
import { FormLabel } from './FormLabel';
import { FormMessage } from './FormMessage';

type DefaultControlProps = {
  className?: string;
  disabled?: boolean;
  max?: string | number;
  maxLength?: number;
  min?: string | number;
  minLength?: number;
  multiline?: boolean;
  placeholder?: string;
  rows?: number;
  step?: string | number;
  type?: InputHTMLAttributes<HTMLInputElement>['type'];
};

export type FormFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = Omit<ControllerProps<TFieldValues, TName>, 'render'> &
  DefaultControlProps & {
    label?: ReactNode;
    description?: ReactNode;
    itemClassName?: string;
    labelClassName?: string;
    messageClassName?: string;
    showCharacterCount?: boolean;
    render?: ControllerProps<TFieldValues, TName>['render'];
  };

export function FormField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  label,
  description,
  itemClassName,
  labelClassName,
  messageClassName,
  showCharacterCount,
  render,
  ...props
}: FormFieldProps<TFieldValues, TName>) {
  const {
    className,
    disabled,
    max,
    maxLength,
    min,
    minLength,
    multiline,
    placeholder,
    rows,
    step,
    type = 'text',
    ...controllerProps
  } = props;

  return (
    <Controller
      {...controllerProps}
      render={(renderProps) => {
        const { field, fieldState } = renderProps;
        const errorMessage = fieldState.error?.message;
        const controlId = field.name;
        const value =
          typeof field.value === 'string' || typeof field.value === 'number'
            ? String(field.value)
            : '';
        const characterCount =
          showCharacterCount && typeof maxLength === 'number'
            ? `${value.length}/${maxLength}`
            : undefined;

        const commonControlProps = {
          className,
          error: Boolean(errorMessage),
          id: controlId,
          ...(disabled !== undefined ? { disabled } : {}),
          ...(max !== undefined ? { max } : {}),
          ...(maxLength !== undefined ? { maxLength } : {}),
          ...(min !== undefined ? { min } : {}),
          ...(minLength !== undefined ? { minLength } : {}),
          ...(placeholder !== undefined ? { placeholder } : {}),
          ...(step !== undefined ? { step } : {}),
        };

        return (
          <FormItem className={itemClassName}>
            {label ? (
              <FormLabel className={labelClassName} htmlFor={controlId}>
                {label}
              </FormLabel>
            ) : null}
            {render ? (
              render(renderProps)
            ) : multiline ? (
              <FormControl
                {...field}
                {...commonControlProps}
                multiline
                {...(rows !== undefined ? { rows } : {})}
                value={field.value ?? ''}
              />
            ) : (
              <FormControl
                {...field}
                {...commonControlProps}
                type={type}
                value={field.value ?? ''}
              />
            )}
            {description || characterCount ? (
              <div className="flex items-start justify-between gap-3 text-xs leading-5 text-[var(--text-muted)]">
                {description ? <span>{description}</span> : <span />}
                {characterCount ? (
                  <span
                    className={clsx(
                      'shrink-0',
                      errorMessage && 'text-rose-500',
                    )}
                  >
                    {characterCount}
                  </span>
                ) : null}
              </div>
            ) : null}
            <FormMessage className={messageClassName}>
              {errorMessage}
            </FormMessage>
          </FormItem>
        );
      }}
    />
  );
}
