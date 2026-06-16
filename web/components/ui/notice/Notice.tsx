'use client';

import clsx from 'clsx';

export type NoticeTone = 'success' | 'error' | 'info' | 'warn';

export type NoticeOptions = {
  duration?: number | undefined;
};

export type NoticeApi = {
  success: (message: string, options?: NoticeOptions) => void;
  error: (message: string, options?: NoticeOptions) => void;
  info: (message: string, options?: NoticeOptions) => void;
  warn: (message: string, options?: NoticeOptions) => void;
  clear: () => void;
};

type NoticeItem = {
  id: number;
  tone: NoticeTone;
  message: string;
  duration: number;
};

const DEFAULT_DURATION = 3;
let nextNoticeId = 1;

export const notice: NoticeApi = {
  success: (message, options) => showNotice('success', message, options),
  error: (message, options) => showNotice('error', message, options),
  info: (message, options) => showNotice('info', message, options),
  warn: (message, options) => showNotice('warn', message, options),
  clear: clearNotices,
};

function showNotice(
  tone: NoticeTone,
  message: string,
  options?: NoticeOptions,
) {
  if (typeof window === 'undefined') {
    return;
  }

  const item: NoticeItem = {
    id: nextNoticeId,
    tone,
    message,
    duration: options?.duration ?? DEFAULT_DURATION,
  };
  nextNoticeId += 1;

  const container = getNoticeContainer();
  const element = createNoticeElement(item);
  container.appendChild(element);

  if (item.duration > 0) {
    window.setTimeout(() => removeNoticeElement(element), item.duration * 1000);
  }
}

function clearNotices() {
  if (typeof window === 'undefined') {
    return;
  }

  getNoticeContainer().replaceChildren();
}

function getNoticeContainer() {
  const existing = document.getElementById('saas-forge-notice-root');
  if (existing) {
    return existing;
  }

  const container = document.createElement('div');
  container.id = 'saas-forge-notice-root';
  container.className =
    'fixed right-4 top-4 z-[10000] grid w-[min(calc(100vw-2rem),24rem)] gap-3';
  document.body.appendChild(container);
  return container;
}

function createNoticeElement(item: NoticeItem) {
  const element = document.createElement('div');
  element.dataset.noticeId = String(item.id);
  element.setAttribute('role', 'status');
  element.setAttribute('aria-live', 'polite');
  element.className = clsx(
    'flex items-start justify-between gap-4 rounded-md border px-4 py-3 text-sm shadow-lg',
    item.tone === 'success' &&
      'border-emerald-200 bg-emerald-50 text-emerald-700',
    item.tone === 'error' && 'border-rose-200 bg-rose-50 text-rose-700',
    item.tone === 'info' && 'border-sky-200 bg-sky-50 text-sky-700',
    item.tone === 'warn' && 'border-amber-200 bg-amber-50 text-amber-700',
  );

  const content = document.createElement('span');
  content.className = 'min-w-0 break-words leading-6';
  content.textContent = item.message;

  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Dismiss notice');
  button.className = 'shrink-0 opacity-70 transition hover:opacity-100';
  button.textContent = 'x';
  button.addEventListener('click', () => removeNoticeElement(element));

  element.append(content, button);
  return element;
}

function removeNoticeElement(element: HTMLElement) {
  if (!element.isConnected) {
    return;
  }

  element.remove();
}
