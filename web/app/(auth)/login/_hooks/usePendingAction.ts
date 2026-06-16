'use client';

import { notice } from '@/components/ui/notice';
import { useState } from 'react';

export function usePendingAction() {
  const [pendingAction, setPendingAction] = useState<string | null>(null);

  async function runAction<T>(action: string, task: () => Promise<T>) {
    setPendingAction(action);
    notice.clear();

    try {
      return await task();
    } finally {
      setPendingAction(null);
    }
  }

  function isPending(action: string) {
    return pendingAction === action;
  }

  return {
    pendingAction,
    isPending,
    runAction,
  };
}
