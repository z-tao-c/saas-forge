'use client';

import type { ReactNode } from 'react';

export function UserManagementLayout({
  filterBar,
  batchActions,
  table,
  detailPanel,
  dialogs,
}: {
  filterBar: ReactNode;
  batchActions: ReactNode;
  table: ReactNode;
  detailPanel: ReactNode;
  dialogs?: ReactNode;
}) {
  return (
    <div className="grid h-[calc(100dvh-10rem)] min-h-0 grid-cols-[minmax(0,1fr)_420px] gap-5 overflow-hidden">
      <section className="grid min-h-0 grid-rows-[auto_auto_minmax(0,1fr)] gap-4 overflow-hidden">
        {filterBar}
        {batchActions}
        {table}
      </section>
      {detailPanel}
      {dialogs}
    </div>
  );
}
