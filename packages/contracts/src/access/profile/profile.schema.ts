import { z } from 'zod';

export const AVATAR_IMAGE_SIZE = 512;
export const AVATAR_MAX_SIZE_BYTES = 2 * 1024 * 1024;
export const ALLOWED_AVATAR_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;
export type AvatarMimeType = (typeof ALLOWED_AVATAR_MIME_TYPES)[number];

export const updateUsernameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name can not be empty.')
    .max(64, 'Name can not exceed 64 characters.'),
});

export type UpdateUsernameRequestDto = z.infer<typeof updateUsernameSchema>;
