'use client';

import clsx from 'clsx';
import { Check, ChevronDown } from 'lucide-react';
import {
  Children,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

type SelectOptionElement = ReactElement<{
  children?: ReactNode;
  disabled?: boolean;
  value?: string | number;
}>;

type ParsedOption = {
  disabled: boolean;
  label: ReactNode;
  text: string;
  value: string;
};

export type SelectProps = {
  ariaLabel?: string;
  children: ReactNode;
  className?: string | undefined;
  disabled?: boolean | undefined;
  onValueChange: (value: string) => void;
  placeholder?: string | undefined;
  tone?: 'app' | 'auth' | undefined;
  value: string | number;
};

export function Select({
  ariaLabel,
  children,
  className,
  disabled,
  onValueChange,
  placeholder,
  tone = 'app',
  value,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<CSSProperties>();
  const rootRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const options = useMemo(() => parseOptions(children), [children]);
  const stringValue = String(value);
  const selectedOption = options.find((option) => option.value === stringValue);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;

      if (
        !rootRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open) {
      setMenuPosition(undefined);
      return;
    }

    function updatePosition() {
      const rect = buttonRef.current?.getBoundingClientRect();

      if (!rect) {
        return;
      }

      const offset = 8;
      const maxMenuHeight = 288;
      const availableBelow = window.innerHeight - rect.bottom - offset;
      const availableAbove = rect.top - offset;
      const openUp = availableBelow < 180 && availableAbove > availableBelow;
      const availableHeight = openUp ? availableAbove : availableBelow;
      const menuHeight = Math.max(
        96,
        Math.min(maxMenuHeight, availableHeight),
      );
      const left = Math.max(
        offset,
        Math.min(rect.left, window.innerWidth - rect.width - offset),
      );

      setMenuPosition({
        left,
        maxHeight: menuHeight,
        top: openUp
          ? Math.max(offset, rect.top - menuHeight - offset)
          : rect.bottom + offset,
        width: rect.width,
      });
    }

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  function selectOption(option: ParsedOption) {
    if (option.disabled) {
      return;
    }

    onValueChange(option.value);
    setOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) {
      return;
    }

    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setOpen((current) => !current);
      return;
    }

    const currentIndex = Math.max(
      0,
      options.findIndex((option) => option.value === stringValue),
    );
    const direction = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;

    if (direction === 0) {
      return;
    }

    event.preventDefault();

    const nextOption = findNextEnabledOption(options, currentIndex, direction);

    if (nextOption) {
      onValueChange(nextOption.value);
      setOpen(true);
    }
  }

  return (
    <span ref={rootRef} className="relative block min-w-0">
      <button
        ref={buttonRef}
        aria-expanded={open}
        aria-label={ariaLabel}
        className={clsx(
          'flex w-full items-center justify-between gap-2 rounded-2xl border px-4 pr-3 text-left text-sm font-semibold outline-none transition disabled:cursor-not-allowed disabled:opacity-55',
          tone === 'auth'
            ? 'h-[46px] border-white/10 bg-white/5 text-white focus:border-violet-400/60 focus:bg-white/[0.07] focus:ring-4 focus:ring-violet-500/15'
            : 'theme-input h-10 text-[var(--text-primary)] hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-[var(--accent-ring)]',
          className,
        )}
        disabled={disabled}
        type="button"
        onClick={() => setOpen((current) => !current)}
        onKeyDown={handleKeyDown}
      >
        <span className="min-w-0 flex-1 truncate">
          {selectedOption?.label ?? placeholder ?? ''}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={clsx(
            'h-4 w-4 shrink-0 transition',
            open ? 'rotate-180' : null,
            tone === 'auth' ? 'text-white/72' : 'text-[var(--text-muted)]',
          )}
        />
      </button>

      {open && !disabled && menuPosition
        ? createPortal(
            <div
              ref={menuRef}
              style={menuPosition}
              className={clsx(
                'ui-select-menu fixed z-[1000] max-h-72 overflow-y-auto rounded-2xl border p-1.5 shadow-[0_28px_70px_-28px_rgba(0,0,0,0.72)] backdrop-blur-xl',
                tone === 'auth'
                  ? 'border-white/12 bg-[#080b19] text-white'
                  : 'border-[var(--border-soft)] bg-[var(--color-surface-elevated)] text-[var(--text-primary)]',
              )}
            >
              {options.map((option) => {
                const active = option.value === stringValue;

                return (
                  <button
                    key={option.value}
                    className={clsx(
                      'flex min-h-10 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-45',
                      tone === 'auth'
                        ? active
                          ? 'bg-white/12 text-white'
                          : 'text-white/78 hover:bg-white/[0.08] hover:text-white'
                        : active
                          ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]',
                    )}
                    disabled={option.disabled}
                    title={option.text}
                    type="button"
                    onClick={() => selectOption(option)}
                  >
                    <span className="min-w-0 truncate">{option.label}</span>
                    {active ? <Check className="h-4 w-4 shrink-0" /> : null}
                  </button>
                );
              })}
            </div>,
          document.body,
        )
        : null}
    </span>
  );
}

function parseOptions(children: ReactNode): ParsedOption[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement(child) || child.type !== 'option') {
      return [];
    }

    const option = child as SelectOptionElement;
    const text = getText(option.props.children);
    const value =
      option.props.value === undefined ? text : String(option.props.value);

    return [
      {
        disabled: Boolean(option.props.disabled),
        label: option.props.children,
        text,
        value,
      },
    ];
  });
}

function getText(value: ReactNode): string {
  if (value === null || value === undefined || typeof value === 'boolean') {
    return '';
  }

  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.map(getText).join('');
  }

  if (isValidElement(value)) {
    return getText((value as ReactElement<{ children?: ReactNode }>).props.children);
  }

  return '';
}

function findNextEnabledOption(
  options: ParsedOption[],
  currentIndex: number,
  direction: 1 | -1,
) {
  for (let offset = 1; offset <= options.length; offset += 1) {
    const nextIndex =
      (currentIndex + direction * offset + options.length) % options.length;
    const option = options[nextIndex];

    if (option && !option.disabled) {
      return option;
    }
  }

  return undefined;
}
