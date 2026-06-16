'use client';

import { notice } from '@/components/ui/notice';
import { useI18n } from '@/i18n';
import {
  ALLOWED_AVATAR_MIME_TYPES,
  AVATAR_MAX_SIZE_BYTES,
} from '@saas-forge/contracts/access/profile';
import { CalendarDays, Camera, Crown, Mail, Pencil, Phone } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ChangeEvent, ReactNode } from 'react';
import { useRef, useState } from 'react';
import type { ProfilePageData } from '../_types';
import { AvatarCropDialog } from './avatar-crop-dialog';
import { InlineStatus } from './profile-shared';
import { UsernameDialog } from './username-dialog';

export function ProfileInfoCard({
  data,
  initials,
  onBindPhone,
  onRefresh,
}: {
  data: ProfilePageData['profile'];
  initials: string;
  onBindPhone?: () => void;
  onRefresh?: () => Promise<void>;
}) {
  const { t } = useI18n();
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [avatarFile, setAvatarFile] = useState<File>();
  const [usernameDialogOpen, setUsernameDialogOpen] = useState(false);

  function handleAvatarFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    if (!ALLOWED_AVATAR_MIME_TYPES.includes(file.type as never)) {
      notice.error(t('profilePage.avatarDialog.invalidType'));
      return;
    }

    if (file.size > AVATAR_MAX_SIZE_BYTES) {
      notice.error(
        t('profilePage.avatarDialog.fileTooLarge', {
          size: Math.floor(AVATAR_MAX_SIZE_BYTES / 1024 / 1024),
        }),
      );
      return;
    }

    setAvatarFile(file);
  }

  return (
    <aside className="h-fit overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-elevated)] text-center shadow-[var(--shadow-card)]">
      <div className="px-5 pb-4 pt-5">
        <div className="relative mx-auto h-24 w-24">
          <div className="grid h-24 w-24 place-items-center overflow-hidden rounded-full bg-[var(--color-primary)] text-4xl font-bold text-white shadow-[var(--shadow-accent)]">
            {data.avatar ? (
              <img
                alt={data.name}
                className="h-full w-full object-cover"
                src={data.avatar}
              />
            ) : (
              initials
            )}
          </div>
          <button
            aria-label={t('profilePage.changeAvatar')}
            className="absolute bottom-0 right-0 grid h-8 w-8 place-items-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-[var(--shadow-card)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
            onClick={() => avatarInputRef.current?.click()}
            type="button"
          >
            <Camera className="h-4 w-4" />
          </button>
          <input
            ref={avatarInputRef}
            accept={ALLOWED_AVATAR_MIME_TYPES.join(',')}
            className="hidden"
            onChange={handleAvatarFileChange}
            type="file"
          />
        </div>

        <h2 className="mt-4 truncate text-lg font-semibold tracking-tight text-[var(--text-primary)]">
          {data.name}
        </h2>
        <span className="mt-2 inline-flex max-w-full rounded-full border border-[var(--accent-ring)] bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
          <span className="truncate">{data.highestRole}</span>
        </span>
      </div>

      <div className="grid gap-3 border-y border-[var(--border-soft)] px-5 py-3 text-left">
        <ProfileMetaLine
          icon={Mail}
          right={
            <InlineStatus
              label={
                data.emailVerified
                  ? t('profilePage.verified')
                  : t('profilePage.unverified')
              }
              verified={data.emailVerified}
            />
          }
          value={data.email}
        />
        <ProfileMetaLine
          icon={Phone}
          value={data.phoneNumber || t('profilePage.phoneNotSet')}
          {...(!data.phoneNumber
            ? {
                action: t('profilePage.goBind'),
                onAction: onBindPhone,
              }
            : {})}
        />
      </div>

      <div className="grid gap-3 px-5 py-4 text-left">
        <ProfileMetaBlock
          icon={Crown}
          label={t('common.profile.currentRole')}
          value={data.roles.join(', ') || t('profilePage.noRoles')}
        />
        <ProfileMetaBlock
          icon={CalendarDays}
          label={t('user.createdAt')}
          value={data.joinedAt}
        />
        <button
          className="mt-1 inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent-ring)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--color-primary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--accent-soft)]"
          onClick={() => setUsernameDialogOpen(true)}
          type="button"
        >
          <Pencil className="h-4 w-4" />
          {t('profilePage.changeUsername')}
        </button>
      </div>
      {usernameDialogOpen ? (
        <UsernameDialog
          currentName={data.name}
          onClose={() => setUsernameDialogOpen(false)}
          onRefresh={onRefresh}
        />
      ) : null}
      {avatarFile ? (
        <AvatarCropDialog
          file={avatarFile}
          onClose={() => setAvatarFile(undefined)}
          onRefresh={onRefresh}
        />
      ) : null}
    </aside>
  );
}

function ProfileMetaLine({
  icon: Icon,
  value,
  right,
  action,
  onAction,
}: {
  action?: string;
  icon: LucideIcon;
  onAction?: () => void;
  right?: ReactNode;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 text-sm">
      <span className="flex min-w-0 items-center gap-3 font-medium text-[var(--text-primary)]">
        <Icon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
        <span className="truncate">{value}</span>
      </span>
      {right}
      {action ? (
        <button
          className="shrink-0 text-xs font-semibold text-[var(--color-primary)]"
          onClick={onAction}
          type="button"
        >
          {action}
        </button>
      ) : null}
    </div>
  );
}

function ProfileMetaBlock({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 gap-3 text-sm">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
      <span className="min-w-0">
        <span className="block text-xs text-[var(--text-muted)]">{label}</span>
        <span className="mt-1 block truncate font-medium text-[var(--text-primary)]">
          {value}
        </span>
      </span>
    </div>
  );
}
