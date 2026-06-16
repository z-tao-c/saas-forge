'use client';

import { PermissionCodes } from '@saas-forge/contracts/authz';
import clsx from 'clsx';
import {
  Edit3,
  FolderTree,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  UserRoundCog,
} from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '@/i18n';
import { findRoleById } from '../../../../../services/access/role-tree';
import { Permission } from '../../../_components/permission';
import type {
  RoleDragState,
  RoleNode,
  RoleTree,
} from '../_types/role-management.types';
import { ActionButton, PanelState } from './role-management-shared';

export function RoleTreePanel({
  roles,
  selectedRoleId,
  loading,
  error,
  submitting,
  deleteBlockReason,
  addChildBlockReason,
  onSelect,
  onAddRoot,
  onAddChild,
  onEdit,
  onDelete,
  onReorder,
  onRetry,
}: {
  roles: RoleTree;
  selectedRoleId?: string | undefined;
  loading: boolean;
  error?: string | undefined;
  submitting: boolean;
  deleteBlockReason: string | undefined;
  addChildBlockReason: string | undefined;
  onSelect: (roleId: string) => void;
  onAddRoot: () => void;
  onAddChild: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onReorder: (activeRoleId: string, overRoleId: string) => void;
  onRetry: () => void;
}) {
  const { t } = useI18n();
  const selectedRole = selectedRoleId
    ? findRoleById(roles, selectedRoleId)
    : undefined;
  const editDisabled = submitting || !selectedRole || selectedRole.isSystem;
  const addChildDisabled = submitting || Boolean(addChildBlockReason);
  const deleteDisabled = submitting || Boolean(deleteBlockReason);
  const [dragState, setDragState] = useState<RoleDragState>(null);

  function handleDragEnd() {
    setDragState(null);
  }

  function handleDrop(activeRoleId: string, overRoleId: string) {
    setDragState(null);
    onReorder(activeRoleId, overRoleId);
  }

  return (
    <section className="theme-card grid min-h-0 grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-lg">
      <div className="border-b border-[var(--border-soft)] bg-[var(--bg-app-muted)] p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              {t('role.tree.title')}
            </h2>
            <p className="mt-1 text-sm leading-5 text-[var(--text-secondary)]">
              {t('role.tree.description')}
            </p>
          </div>
          <Permission
            mode="any"
            permissions={[PermissionCodes.ROLE_CREATE]}
          >
            <button
              className="theme-button-primary inline-flex h-10 items-center justify-center rounded-md px-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
              disabled={submitting}
              type="button"
              onClick={onAddRoot}
            >
              <Plus className="h-4 w-4" />
              {t('role.actions.root')}
            </button>
          </Permission>
        </div>

        <Permission
          mode="any"
          permissions={[
            PermissionCodes.ROLE_CREATE,
            PermissionCodes.ROLE_UPDATE,
            PermissionCodes.ROLE_DELETE,
          ]}
        >
          <div className="mt-4 grid grid-cols-3 gap-2">
            <Permission
              mode="all"
              permissions={[PermissionCodes.ROLE_CREATE]}
            >
              <ActionButton
                disabled={addChildDisabled}
                icon={<Plus className="h-4 w-4" />}
                title={addChildBlockReason}
                onClick={onAddChild}
              >
                {t('role.actions.child')}
              </ActionButton>
            </Permission>
            <Permission
              mode="all"
              permissions={[PermissionCodes.ROLE_UPDATE]}
            >
              <ActionButton
                disabled={editDisabled}
                icon={<Edit3 className="h-4 w-4" />}
                title={
                  selectedRole?.isSystem
                    ? t('role.messages.systemRolesCannotBeEdited')
                    : undefined
                }
                onClick={onEdit}
              >
                {t('common.actions.edit')}
              </ActionButton>
            </Permission>
            <Permission
              mode="all"
              permissions={[PermissionCodes.ROLE_DELETE]}
            >
              <ActionButton
                danger
                disabled={deleteDisabled}
                icon={<Trash2 className="h-4 w-4" />}
                title={deleteBlockReason}
                onClick={onDelete}
              >
                {t('common.actions.delete')}
              </ActionButton>
            </Permission>
          </div>
        </Permission>
      </div>

      <div className="min-h-0 overflow-y-auto bg-[var(--bg-surface)] p-3">
        {loading ? (
          <PanelState
            icon={<Loader2 className="h-5 w-5 animate-spin" />}
            text={t('role.tree.loading')}
          />
        ) : null}
        {error ? (
          <PanelState
            actionLabel={t('common.actions.retry')}
            text={error}
            onAction={onRetry}
          />
        ) : null}
        {!loading && !error && roles.length === 0 ? (
          <PanelState
            icon={<FolderTree className="h-5 w-5" />}
            text={t('role.tree.empty')}
          />
        ) : null}
        {!loading && !error && roles.length > 0 ? (
          <div className="grid gap-1.5">
            {roles.map((role) => (
              <RoleTreeItem
                key={role.id}
                depth={1}
                dragState={dragState}
                parentId={null}
                role={role}
                selectedRoleId={selectedRoleId}
                submitting={submitting}
                onDragEnd={handleDragEnd}
                onDragOverRole={setDragState}
                onDragStart={setDragState}
                onDrop={handleDrop}
                onSelect={onSelect}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function RoleTreeItem({
  role,
  selectedRoleId,
  depth,
  parentId,
  submitting,
  dragState,
  onDragStart,
  onDragOverRole,
  onDragEnd,
  onDrop,
  onSelect,
}: {
  role: RoleNode;
  selectedRoleId?: string | undefined;
  depth: number;
  parentId: string | null;
  submitting: boolean;
  dragState: RoleDragState;
  onDragStart: (state: RoleDragState) => void;
  onDragOverRole: (state: RoleDragState) => void;
  onDragEnd: () => void;
  onDrop: (activeRoleId: string, overRoleId: string) => void;
  onSelect: (roleId: string) => void;
}) {
  const { t } = useI18n();
  const active = selectedRoleId === role.id;
  const isRootSystem = !role.parentId && role.isSystem;
  const dragging = dragState?.roleId === role.id;
  const validDropTarget =
    !!dragState &&
    dragState.roleId !== role.id &&
    dragState.parentId === parentId &&
    dragState.overRoleId === role.id;
  const invalidDropTarget = dragState?.invalidOverRoleId === role.id;

  return (
    <div className="grid gap-1">
      <button
        className={clsx(
          'group relative flex w-full items-center justify-between gap-3 rounded-md border px-3 py-3 text-left text-sm transition before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r-full before:content-[""]',
          active
            ? 'border-[var(--border-strong)] bg-[var(--color-selected)] text-[var(--text-primary)] shadow-[var(--shadow-accent)] before:bg-[var(--color-primary)]'
            : 'border-transparent text-[var(--text-secondary)] before:bg-transparent hover:border-[var(--border-soft)] hover:bg-[var(--bg-surface-hover)]',
          isRootSystem &&
            !active &&
            'border-[var(--border-soft)] bg-[var(--bg-app-muted)]',
          dragging && 'opacity-45 ring-2 ring-[var(--accent-ring)]',
          validDropTarget &&
            'border-[var(--border-strong)] bg-[var(--accent-soft)] ring-2 ring-[var(--accent-ring)]',
          invalidDropTarget &&
            'border-rose-300 bg-rose-50 ring-2 ring-rose-100',
        )}
        draggable={!submitting}
        style={{ paddingLeft: `${12 + (depth - 1) * 18}px` }}
        type="button"
        onDragEnd={onDragEnd}
        onDragOver={(event) => {
          if (!dragState || dragState.roleId === role.id) return;
          if (dragState.parentId === parentId) {
            event.preventDefault();
            event.dataTransfer.dropEffect = 'move';
            onDragOverRole({
              ...dragState,
              overRoleId: role.id,
              invalidOverRoleId: undefined,
            });
            return;
          }
          event.dataTransfer.dropEffect = 'none';
          onDragOverRole({
            ...dragState,
            overRoleId: undefined,
            invalidOverRoleId: role.id,
          });
        }}
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = 'move';
          event.dataTransfer.setData('text/plain', role.id);
          onDragStart({ roleId: role.id, parentId });
        }}
        onDrop={(event) => {
          event.preventDefault();
          const activeRoleId = event.dataTransfer.getData('text/plain');
          if (activeRoleId && dragState?.parentId === parentId) {
            onDrop(activeRoleId, role.id);
          }
        }}
        onClick={() => onSelect(role.id)}
      >
        <span className="min-w-0">
          <span className="flex items-center gap-2 truncate font-semibold">
            {role.isSystem ? (
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
            ) : (
              <UserRoundCog className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
            )}
            <span className="truncate">{role.name}</span>
          </span>
          <span className="mt-0.5 block truncate text-xs text-[var(--text-muted)]">
            {role.code}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {role.isSystem ? (
            <span className="rounded-full bg-[var(--accent-soft)] px-2 py-1 text-[11px] font-bold text-[var(--text-secondary)] ring-1 ring-[var(--accent-ring)]">
              {t('role.badges.system')}
            </span>
          ) : null}
          {role.children?.length ? (
            <span className="rounded-full bg-[var(--bg-app-muted)] px-2 py-1 text-xs font-semibold text-[var(--text-muted)]">
              {role.children.length}
            </span>
          ) : null}
        </span>
      </button>
      {role.children?.length
        ? role.children.map((child) => (
            <RoleTreeItem
              key={child.id}
              depth={depth + 1}
              dragState={dragState}
              parentId={role.id}
              role={child}
              selectedRoleId={selectedRoleId}
              submitting={submitting}
              onDragEnd={onDragEnd}
              onDragOverRole={onDragOverRole}
              onDragStart={onDragStart}
              onDrop={onDrop}
              onSelect={onSelect}
            />
          ))
        : null}
    </div>
  );
}
