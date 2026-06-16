'use client';

import { ModalPortal } from '@/components/ui';
import { notice } from '@/components/ui/notice';
import { useI18n } from '@/i18n';
import {
  AVATAR_IMAGE_SIZE,
  type AvatarMimeType,
} from '@saas-forge/contracts/access/profile';
import { Check, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { updateAvatar } from '../../../../services/user/api';
import { getErrorMessage } from '../../../(auth)/login/_utils/get-error-message';
import { dispatchProfileSnapshotUpdated } from '../_events';

export function AvatarCropDialog({
  file,
  onClose,
  onRefresh,
}: {
  file: File;
  onClose: () => void;
  onRefresh: (() => Promise<void>) | undefined;
}) {
  const { t, has } = useI18n();
  const [imageUrl, setImageUrl] = useState('');
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImageUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, []);

  async function handleSubmit() {
    if (!croppedAreaPixels || !imageUrl) {
      return;
    }

    setSaving(true);
    let avatarBlob: Blob;
    try {
      avatarBlob = await createCroppedAvatarBlob({
        imageUrl,
        mimeType: file.type as AvatarMimeType,
        pixels: croppedAreaPixels,
      });
    } catch {
      notice.error(t('profilePage.avatarDialog.cropFailed'));
      setSaving(false);
      return;
    }

    try {
      await updateAvatar(avatarBlob);
    } catch (error) {
      notice.error(
        getErrorMessage(error, t('profilePage.avatarDialog.uploadFailed'), {
          t,
          has,
        }),
      );
      setSaving(false);
      return;
    }
    setSaving(false);

    notice.success(t('profilePage.avatarDialog.updated'));
    dispatchProfileSnapshotUpdated();
    onClose();
    try {
      await onRefresh?.();
    } catch {
      notice.error(t('profilePage.loadFailed'));
    }
  }

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4 backdrop-blur-sm">
        <div className="theme-card grid w-full max-w-lg gap-4 rounded-2xl p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {t('profilePage.avatarDialog.title')}
              </h2>
              <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">
                {t('profilePage.avatarDialog.description')}
              </p>
            </div>
            <button
              className="theme-button-secondary grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[var(--text-secondary)] transition"
              disabled={saving}
              onClick={onClose}
              type="button"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="relative h-[320px] overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-black">
            {imageUrl ? (
              <Cropper
                aspect={1}
                crop={crop}
                cropShape="rect"
                image={imageUrl}
                maxZoom={4}
                minZoom={1}
                onCropChange={setCrop}
                onCropComplete={(_, areaPixels) =>
                  setCroppedAreaPixels(areaPixels)
                }
                onZoomChange={setZoom}
                showGrid={false}
                zoom={zoom}
              />
            ) : null}
          </div>

          <label className="grid gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--text-primary)]">
              {t('profilePage.avatarDialog.zoom')}
            </span>
            <input
              className="accent-[var(--color-primary)]"
              disabled={saving}
              max={4}
              min={1}
              onChange={(event) => setZoom(Number(event.target.value))}
              step={0.05}
              type="range"
              value={zoom}
            />
          </label>

          <div className="flex justify-end gap-2 pt-1">
            <button
              className="theme-button-secondary inline-flex h-10 min-w-20 items-center justify-center rounded-xl px-4 text-sm font-semibold transition"
              disabled={saving}
              onClick={onClose}
              type="button"
            >
              {t('common.actions.cancel')}
            </button>
            <button
              className="theme-button-primary inline-flex h-10 min-w-28 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={saving}
              onClick={() => void handleSubmit()}
              type="button"
            >
              <Check className="h-4 w-4" />
              {t('profilePage.avatarDialog.confirm')}
            </button>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
}

async function createCroppedAvatarBlob({
  imageUrl,
  mimeType,
  pixels,
}: {
  imageUrl: string;
  mimeType: AvatarMimeType;
  pixels: Area;
}): Promise<Blob> {
  const image = await loadImage(imageUrl);
  const canvas = document.createElement('canvas');
  canvas.width = AVATAR_IMAGE_SIZE;
  canvas.height = AVATAR_IMAGE_SIZE;

  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas context unavailable.');
  }

  context.drawImage(
    image,
    pixels.x,
    pixels.y,
    pixels.width,
    pixels.height,
    0,
    0,
    AVATAR_IMAGE_SIZE,
    AVATAR_IMAGE_SIZE,
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to create avatar blob.'));
          return;
        }
        resolve(blob);
      },
      mimeType === 'image/png' ? 'image/png' : 'image/webp',
      0.9,
    );
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Failed to load image.'));
    image.src = src;
  });
}
