'use client';

import clsx from 'clsx';
import { Check, Languages } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { LOCALES, localeLabels } from './config';
import { useI18n } from './index';

type LanguageSelectorProps = {
  compact?: boolean;
  align?: 'left' | 'right';
  placement?: 'bottom' | 'top';
  tone?: 'app' | 'auth';
};

export function LanguageSelector({
  compact = false,
  align = 'right',
  placement = 'bottom',
  tone = 'app',
}: LanguageSelectorProps) {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [fixedPosition, setFixedPosition] = useState<CSSProperties>();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuPlacementClass =
    placement === 'top'
      ? 'origin-bottom'
      : 'top-full mt-2 origin-top';

  useLayoutEffect(() => {
    if (!open || placement !== 'top') {
      setFixedPosition(undefined);
      return;
    }

    function updatePosition() {
      const rect = buttonRef.current?.getBoundingClientRect();

      if (!rect) {
        return;
      }

      setFixedPosition({
        bottom: window.innerHeight - rect.top + 8,
        ...(align === 'right'
          ? { right: window.innerWidth - rect.right }
          : { left: rect.left }),
      });
    }

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [align, open, placement]);

  return (
    <div className="relative inline-flex">
      <button
        ref={buttonRef}
        aria-expanded={open}
        aria-label={t('common.language.select')}
        className={clsx(
          'inline-flex items-center gap-2 rounded-2xl border text-sm font-semibold shadow-[var(--shadow-card)] transition',
          compact ? 'h-10 px-3' : 'h-11 px-4',
          tone === 'auth'
            ? 'border-white/10 bg-white/[0.06] text-white/86 hover:border-white/20 hover:bg-white/[0.1]'
            : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]',
        )}
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        <Languages className="h-4 w-4" />
        {!compact ? <span>{localeLabels[locale]}</span> : null}
      </button>

      {open ? (
        <div
          data-placement={placement}
          style={fixedPosition}
          className={clsx(
            'z-50 min-w-44 overflow-hidden rounded-2xl border p-1.5 shadow-[0_28px_70px_-28px_rgba(0,0,0,0.65)] backdrop-blur-xl',
            placement === 'top' ? 'fixed' : 'absolute',
            align === 'right' ? 'right-0' : 'left-0',
            menuPlacementClass,
            tone === 'auth'
              ? 'border-white/10 bg-[#101326]/95'
              : 'border-[var(--border-soft)] bg-[var(--bg-elevated)]',
          )}
        >
          {LOCALES.map((option) => {
            const active = option === locale;

            return (
              <button
                key={option}
                className={clsx(
                  'flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition',
                  tone === 'auth'
                    ? active
                      ? 'bg-white/10 text-white'
                      : 'text-white/68 hover:bg-white/[0.07] hover:text-white'
                    : active
                      ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]',
                )}
                type="button"
                onClick={() => {
                  setLocale(option);
                  setOpen(false);
                }}
              >
                <span>{localeLabels[option]}</span>
                {active ? <Check className="h-4 w-4" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
