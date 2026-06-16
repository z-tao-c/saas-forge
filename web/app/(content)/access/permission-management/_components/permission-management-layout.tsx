import type { ReactNode } from 'react';

export function PermissionManagementLayout({
  filterBar,
  table,
  detailPanel,
  detailOpen,
}: {
  filterBar: ReactNode;
  table: ReactNode;
  detailPanel: ReactNode;
  detailOpen: boolean;
}) {
  return (
    <div
      className={
        detailOpen
          ? 'grid h-[calc(100dvh-8.5rem)] min-h-0 grid-cols-[minmax(0,1fr)_420px] gap-5 overflow-hidden max-[1180px]:grid-cols-1'
          : 'grid h-[calc(100dvh-8.5rem)] min-h-0 overflow-hidden'
      }
    >
      <section className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-4 overflow-hidden">
        {filterBar}
        {table}
      </section>
      {detailOpen ? detailPanel : null}
    </div>
  );
}

