'use client';

import { Select } from '@/components/ui';
import { useI18n } from '@/i18n';
import {
  ChevronDown,
  Filter,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useState } from 'react';
import type {
  AuditActionFilter,
  AuditActorTypeFilter,
  AuditOutcomeFilter,
  AuditResourceTypeFilter,
} from '../_types/audit-log.types';
import {
  AUDIT_ACTION_OPTIONS,
  AUDIT_ACTOR_TYPE_OPTIONS,
  AUDIT_OUTCOME_OPTIONS,
  AUDIT_RESOURCE_TYPE_OPTIONS,
  formatCodeLabel,
  getAuditActionI18nKey,
} from '../_utils/audit-log-options';

const filterInputClass =
  'theme-input h-11 rounded-lg px-3 text-sm outline-none transition placeholder:text-[var(--text-muted)]';

const textButtonClass =
  'theme-button-secondary inline-flex h-11 min-w-24 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50';

export function AuditLogFilterBar({
  keyword,
  actorType,
  action,
  resourceType,
  outcome,
  loading,
  onKeywordChange,
  onActorTypeChange,
  onActionChange,
  onResourceTypeChange,
  onOutcomeChange,
  onReset,
  onRefresh,
}: {
  keyword: string;
  actorType: AuditActorTypeFilter;
  action: AuditActionFilter;
  resourceType: AuditResourceTypeFilter;
  outcome: AuditOutcomeFilter;
  loading: boolean;
  onKeywordChange: (keyword: string) => void;
  onActorTypeChange: (actorType: AuditActorTypeFilter) => void;
  onActionChange: (action: AuditActionFilter) => void;
  onResourceTypeChange: (resourceType: AuditResourceTypeFilter) => void;
  onOutcomeChange: (outcome: AuditOutcomeFilter) => void;
  onReset: () => void;
  onRefresh: () => void;
}) {
  const { t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const advancedFilterCount = [actorType, action, resourceType].filter(
    Boolean,
  ).length;

  return (
    <div className="theme-card rounded-lg p-5">
      <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[minmax(260px,1fr)_minmax(150px,190px)_auto_auto_auto]">
        <label className="grid min-w-0 gap-2 text-sm font-medium theme-text-muted">
          <span>{t('common.actions.search')}</span>
          <span className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 theme-text-dim" />
            <input
              value={keyword}
              onChange={(event) => onKeywordChange(event.target.value)}
              placeholder={t('audit.filters.searchPlaceholder')}
              className={`${filterInputClass} w-full pl-9`}
            />
          </span>
        </label>

        <label className="grid min-w-0 gap-2 text-sm font-medium theme-text-muted">
          <span>{t('audit.outcome')}</span>
          <Select
            value={outcome}
            onValueChange={(next) =>
              onOutcomeChange(next as AuditOutcomeFilter)
            }
            className="h-11 rounded-lg"
          >
            <option value="">{t('audit.filters.allOutcomes')}</option>
            {AUDIT_OUTCOME_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {t(`audit.outcomes.${option}`)}
              </option>
            ))}
          </Select>
        </label>

        <button
          type="button"
          className={textButtonClass}
          aria-expanded={expanded}
          onClick={() => setExpanded((current) => !current)}
        >
          <Filter className="h-4 w-4" />
          {advancedFilterCount > 0
            ? t('audit.filters.advancedActive', {
                count: advancedFilterCount,
              })
            : t('audit.filters.advanced')}
          <ChevronDown
            className={`h-4 w-4 transition ${expanded ? 'rotate-180' : ''}`}
          />
        </button>

        <button type="button" className={textButtonClass} onClick={onReset}>
          <RotateCcw className="h-4 w-4" />
          {t('common.actions.reset')}
        </button>
        <button
          type="button"
          className={textButtonClass}
          disabled={loading}
          onClick={onRefresh}
        >
          <RefreshCw className="h-4 w-4" />
          {t('common.actions.refresh')}
        </button>
      </div>

      {expanded ? (
        <div className="mt-4 grid grid-cols-1 items-end gap-4 border-t border-[var(--border-soft)] pt-4 md:grid-cols-3">
          <label className="grid min-w-0 gap-2 text-sm font-medium theme-text-muted">
            <span>{t('audit.actorType')}</span>
            <Select
              value={actorType}
              onValueChange={(next) =>
                onActorTypeChange(next as AuditActorTypeFilter)
              }
              className="h-11 rounded-lg"
            >
              <option value="">{t('audit.filters.allActorTypes')}</option>
              {AUDIT_ACTOR_TYPE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {t(`audit.actorTypes.${option}`, {}, formatCodeLabel(option))}
                </option>
              ))}
            </Select>
          </label>

          <label className="grid min-w-0 gap-2 text-sm font-medium theme-text-muted">
            <span>{t('audit.actionLabel')}</span>
            <Select
              value={action}
              onValueChange={(next) =>
                onActionChange(next as AuditActionFilter)
              }
              className="h-11 rounded-lg"
            >
              <option value="">{t('audit.filters.allActions')}</option>
              {AUDIT_ACTION_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {t(
                    getAuditActionI18nKey(option),
                    {},
                    formatCodeLabel(option),
                  )}
                </option>
              ))}
            </Select>
          </label>

          <label className="grid min-w-0 gap-2 text-sm font-medium theme-text-muted">
            <span>{t('audit.resourceType')}</span>
            <Select
              value={resourceType}
              onValueChange={(next) =>
                onResourceTypeChange(next as AuditResourceTypeFilter)
              }
              className="h-11 rounded-lg"
            >
              <option value="">{t('audit.filters.allResourceTypes')}</option>
              {AUDIT_RESOURCE_TYPE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {t(
                    `audit.resourceTypes.${option}`,
                    {},
                    formatCodeLabel(option),
                  )}
                </option>
              ))}
            </Select>
          </label>
        </div>
      ) : null}
    </div>
  );
}
