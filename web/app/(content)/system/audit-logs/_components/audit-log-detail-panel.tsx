'use client';

import type { AuditLogItemDto } from '@saas-forge/contracts/audit';
import { useI18n } from '@/i18n';
import { formatDateTime } from '@/lib/utils/date-time';
import { FileText, X } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  formatCodeLabel,
  getAuditActionI18nKey,
} from '../_utils/audit-log-options';
import { AuditCodeBadge, AuditOutcomeBadge } from './audit-log-badges';

export function AuditLogDetailPanel({
  log,
  onClose,
}: {
  log?: AuditLogItemDto | undefined;
  onClose: () => void;
}) {
  const { t } = useI18n();

  return (
    <aside className="theme-card grid min-h-0 max-h-full grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-lg">
      <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-6 py-5">
        <h2 className="text-lg font-semibold">{t('audit.detail.title')}</h2>
        <button
          type="button"
          className="theme-button-secondary inline-flex h-10 w-10 items-center justify-center rounded-lg transition"
          aria-label={t('common.actions.close')}
          onClick={onClose}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {!log ? (
        <div className="flex items-center justify-center text-sm theme-text-muted">
          {t('audit.detail.selectLog')}
        </div>
      ) : (
        <div className="min-h-0 overflow-auto px-6 py-5">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--color-primary)]">
              <FileText className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-xl font-semibold">
                  {t(
                    getAuditActionI18nKey(log.action),
                    {},
                    formatCodeLabel(log.action),
                  )}
                </h3>
                <AuditOutcomeBadge
                  outcome={log.outcome}
                  label={t(`audit.outcomes.${log.outcome}`)}
                />
              </div>
              <p className="mt-1 break-all text-sm theme-text-muted">
                {log.id}
              </p>
            </div>
          </div>

          <section className="space-y-3 py-5">
            <h4 className="font-semibold">{t('audit.detail.basicInfo')}</h4>
            <DetailRow
              label={t('audit.createdAt')}
              value={formatDateTime(log.createdAt)}
            />
            <DetailRow
              label={t('audit.actorType')}
              value={t(
                `audit.actorTypes.${log.actorType}`,
                {},
                formatCodeLabel(log.actorType),
              )}
            />
            <DetailRow label={t('audit.actorId')} value={log.actorId ?? '-'} />
            <DetailRow
              label={t('audit.actionLabel')}
              value={
                <AuditCodeBadge
                  value={t(
                    getAuditActionI18nKey(log.action),
                    {},
                    formatCodeLabel(log.action),
                  )}
                />
              }
            />
            <DetailRow
              label={t('audit.resourceType')}
              value={t(
                `audit.resourceTypes.${log.resourceType}`,
                {},
                formatCodeLabel(log.resourceType),
              )}
            />
            <DetailRow
              label={t('audit.resourceId')}
              value={log.resourceId ?? '-'}
            />
            <DetailRow label={t('audit.reason')} value={log.reason ?? '-'} />
            <DetailRow label={t('audit.message')} value={log.message ?? '-'} />
          </section>

          <section className="border-t border-[var(--border-soft)] py-5">
            <h4 className="mb-3 font-semibold">
              {t('audit.detail.requestInfo')}
            </h4>
            <div className="space-y-3">
              <DetailRow
                label={t('audit.traceId')}
                value={log.traceId ?? '-'}
              />
              <DetailRow
                label={t('audit.ipAddress')}
                value={log.ipAddress ?? '-'}
              />
              <DetailRow
                label={t('audit.userAgent')}
                value={log.userAgent ?? '-'}
              />
            </div>
          </section>

          <section className="border-t border-[var(--border-soft)] py-5">
            <h4 className="mb-3 font-semibold">{t('audit.metadata')}</h4>
            <pre className="max-h-72 overflow-auto rounded-lg border border-[var(--border-soft)] bg-[var(--bg-elevated)] p-3 text-xs leading-5 theme-text-muted">
              {formatMetadata(log.metadata)}
            </pre>
          </section>
        </div>
      )}
    </aside>
  );
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid grid-cols-[112px_minmax(0,1fr)] gap-4 text-sm">
      <span className="theme-text-muted">{label}:</span>
      <span className="min-w-0 break-words">{value}</span>
    </div>
  );
}

function formatMetadata(metadata: AuditLogItemDto['metadata']) {
  if (!metadata || Object.keys(metadata).length === 0) {
    return '{}';
  }

  return JSON.stringify(metadata, null, 2);
}
