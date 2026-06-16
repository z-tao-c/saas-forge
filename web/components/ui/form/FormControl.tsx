import type {
  ChangeEventHandler,
  InputHTMLAttributes,
  Ref,
  TextareaHTMLAttributes,
} from 'react';
import clsx from 'clsx';

type SharedControlProps = {
  error?: boolean;
  multiline?: boolean;
};

type InputControlProps = SharedControlProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
    multiline?: false;
    onChange?: ChangeEventHandler<HTMLInputElement>;
    ref?: Ref<HTMLInputElement>;
  };

type TextareaControlProps = SharedControlProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> & {
    multiline: true;
    onChange?: ChangeEventHandler<HTMLTextAreaElement>;
    ref?: Ref<HTMLTextAreaElement>;
  };

export type FormControlProps = InputControlProps | TextareaControlProps;

const baseControlClass =
  'theme-input w-full rounded-md px-3 text-sm font-normal outline-none transition placeholder:text-[var(--text-muted)] focus:ring-4 focus:ring-[var(--accent-ring)] disabled:cursor-not-allowed disabled:opacity-55';

export function FormControl(props: FormControlProps) {
  const { className, error, multiline, ...controlProps } = props;
  const controlClassName = clsx(
    baseControlClass,
    multiline ? 'min-h-24 py-2 leading-6' : 'h-10',
    error
      ? 'border-rose-400/45 focus:border-rose-400 focus:ring-rose-500/15'
      : 'focus:border-[var(--border-strong)]',
    className,
  );

  if (multiline) {
    return (
      <textarea
        className={controlClassName}
        {...(controlProps as TextareaControlProps)}
      />
    );
  }

  return (
    <input
      className={controlClassName}
      {...(controlProps as InputControlProps)}
    />
  );
}
