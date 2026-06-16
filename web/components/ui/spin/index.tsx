'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';

type SpinSize = 'sm' | 'md' | 'lg';

export type SpinProps = {
  spinning?: boolean;
  fullscreen?: boolean;
  tip?: ReactNode;
  size?: SpinSize;
  children?: ReactNode;
  className?: string;
  overlayClassName?: string;
  indicatorClassName?: string;
  delay?: number;
  minDuration?: number;
};

const sizeClasses: Record<SpinSize, string> = {
  sm: 'h-5 w-5 border-2',
  md: 'h-8 w-8 border-[3px]',
  lg: 'h-11 w-11 border-4',
};

export function Spin({
  spinning = true,
  fullscreen = false,
  tip = 'Loading...',
  size = 'md',
  children,
  className,
  overlayClassName,
  indicatorClassName,
  delay = 120,
  minDuration = 180,
}: SpinProps) {
  const visible = useSpinVisible(spinning, delay, minDuration);
  const indicator = (
    <div className="grid place-items-center gap-3 text-center">
      <span
        aria-hidden="true"
        className={clsx(
          'inline-block animate-spin rounded-full border-slate-300 border-t-slate-950',
          sizeClasses[size],
          indicatorClassName,
        )}
      />
      {tip ? (
        <span className="text-sm font-medium leading-6 text-slate-600">
          {tip}
        </span>
      ) : null}
    </div>
  );

  if (fullscreen) {
    if (!visible) {
      return children ? <>{children}</> : null;
    }

    return (
      <>
        {children}
        <div
          aria-busy="true"
          aria-live="polite"
          className={clsx(
            'fixed inset-0 z-[9999] grid cursor-wait place-items-center bg-white/75 p-4 backdrop-blur-sm',
            overlayClassName,
          )}
          role="status"
        >
          {indicator}
        </div>
      </>
    );
  }

  if (!children) {
    if (!visible) {
      return null;
    }

    return (
      <div
        aria-busy="true"
        aria-live="polite"
        className={clsx(
          'grid min-h-24 place-items-center rounded-lg bg-transparent p-4',
          className,
        )}
        role="status"
      >
        {indicator}
      </div>
    );
  }

  if (!visible) {
    return <>{children}</>;
  }

  return (
    <div
      aria-busy="true"
      className={clsx('relative', fullscreen ? 'contents' : className)}
    >
      {children}
      <div
        className={clsx(
          'z-50 grid place-items-center bg-white/75 p-4 backdrop-blur-sm',
          fullscreen ? 'fixed inset-0' : 'absolute inset-0 rounded-lg',
          overlayClassName,
        )}
        role="status"
      >
        {indicator}
      </div>
    </div>
  );
}

function useSpinVisible(spinning: boolean, delay: number, minDuration: number) {
  const [visible, setVisible] = useState(() => spinning && delay <= 0);
  const visibleSinceRef = useRef<number | null>(visible ? Date.now() : null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (spinning) {
      if (visible) {
        return undefined;
      }

      timer = setTimeout(
        () => {
          visibleSinceRef.current = Date.now();
          setVisible(true);
        },
        Math.max(0, delay),
      );

      return () => {
        clearTimeout(timer);
      };
    }

    if (!visible) {
      return undefined;
    }

    const visibleFor = visibleSinceRef.current
      ? Date.now() - visibleSinceRef.current
      : minDuration;
    const remaining = Math.max(0, minDuration - visibleFor);

    timer = setTimeout(() => {
      visibleSinceRef.current = null;
      setVisible(false);
    }, remaining);

    return () => {
      clearTimeout(timer);
    };
  }, [delay, minDuration, spinning, visible]);

  return visible;
}
