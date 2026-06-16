import { HttpStatus, Injectable } from '@nestjs/common';
import { SYSTEM_ROLE_IDS } from '@saas-forge/contracts/access';
import {
  ALLOWED_AVATAR_MIME_TYPES,
  AVATAR_IMAGE_SIZE,
  AVATAR_MAX_SIZE_BYTES,
  type AvatarMimeType,
} from '@saas-forge/contracts/access/profile';
import type {
  ProfileResponseDto,
  UpdateUsernameRequestDto,
} from '@saas-forge/contracts/access/profile';
import { ERROR_CODES } from '@saas-forge/contracts/error';
import {
  account,
  getDatabase,
  permission,
  role,
  rolePermission,
  user,
  userRole,
} from '@saas-forge/database';
import { fileTypeFromBuffer } from 'file-type';
import { count, eq, sql } from 'drizzle-orm';
import sharp from 'sharp';
import { throwAppError } from '../../../common/errors/app-error.exception.js';
import { AuthService } from '../../auth/auth.service.js';
import { StorageService } from '../../storage/storage.service.js';
import { buildUserProfile } from './profile.mapper.js';
import { UserAccessSnapshotService } from '../snapshots/user-access-snapshot.service.js';

export type AvatarUploadFile = {
  buffer: Buffer;
  mimetype: string;
  size: number;
};

@Injectable()
export class ProfileService {
  constructor(
    private readonly authService: AuthService,
    private readonly storageService: StorageService,
    private readonly snapshotService: UserAccessSnapshotService,
  ) {}

  async queryProfile(
    userId: string,
    lastLoginAt?: string,
  ): Promise<ProfileResponseDto> {
    const db = getDatabase().db;
    const [row, roleRows, accountRows, configuredSocialProviderIds] =
      await Promise.all([
        db
          .select({
            id: user.id,
            name: user.name,
            email: user.email,
            emailVerified: user.emailVerified,
            phoneNumber: user.phoneNumber,
            phoneNumberVerified: user.phoneNumberVerified,
            image: user.image,
            createdAt: user.createdAt,
          })
          .from(user)
          .where(eq(user.id, userId))
          .then((rows) => rows[0]),
        db
          .select({
            roleId: role.id,
            roleName: role.name,
            roleRank: role.rank,
          })
          .from(userRole)
          .innerJoin(role, eq(userRole.roleId, role.id))
          .where(eq(userRole.userId, userId)),
        db
          .select({
            providerId: account.providerId,
            password: account.password,
          })
          .from(account)
          .where(eq(account.userId, userId)),
        this.authService.getConfiguredSocialProviderIds(),
      ]);

    if (!row) {
      throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.USER_NOT_FOUND, {
        userId,
      });
    }
    const permissionCount = await queryProfilePermissionCount(
      userId,
      roleRows.some((item) => item.roleId === SYSTEM_ROLE_IDS.SUPER_ADMIN),
    );

    return buildUserProfile(
      row,
      roleRows,
      accountRows,
      configuredSocialProviderIds,
      lastLoginAt,
      permissionCount,
    );
  }

  async updateUsername(
    userId: string,
    payload: UpdateUsernameRequestDto,
    lastLoginAt?: string,
  ): Promise<ProfileResponseDto> {
    await getDatabase()
      .db.update(user)
      .set({
        name: payload.name,
      })
      .where(eq(user.id, userId));
    await this.snapshotService.invalidate([userId]);
    return this.queryProfile(userId, lastLoginAt);
  }

  async updateAvatar(
    userId: string,
    file: AvatarUploadFile | undefined,
    lastLoginAt?: string,
  ): Promise<ProfileResponseDto> {
    const avatar = await processAvatarFile(file);

    const object = await this.storageService.uploadPublicObject({
      body: avatar.buffer,
      contentType: avatar.contentType,
      key: createAvatarObjectKey(userId),
    });

    await getDatabase()
      .db.update(user)
      .set({
        image: object.url,
      })
      .where(eq(user.id, userId));

    await this.snapshotService.invalidate([userId]);
    return this.queryProfile(userId, lastLoginAt);
  }
}

const AVATAR_OUTPUT_MIME_TYPE = 'image/webp';
const AVATAR_OUTPUT_EXTENSION = 'webp';
const ALLOWED_AVATAR_MIME_TYPE_SET = new Set<string>(ALLOWED_AVATAR_MIME_TYPES);

async function processAvatarFile(
  file: AvatarUploadFile | undefined,
): Promise<{ buffer: Buffer; contentType: string }> {
  if (!file) {
    throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.INVALID_REQUEST, {
      field: 'avatar',
      reason: 'missing_file',
    });
  }

  if (
    file.size > AVATAR_MAX_SIZE_BYTES ||
    file.buffer.length > AVATAR_MAX_SIZE_BYTES
  ) {
    throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.INVALID_REQUEST, {
      field: 'avatar',
      maxSize: AVATAR_MAX_SIZE_BYTES,
      reason: 'file_too_large',
    });
  }

  const detectedType = await fileTypeFromBuffer(file.buffer);
  const detectedMimeType = detectedType?.mime;
  if (!detectedMimeType || !isAllowedAvatarMimeType(detectedMimeType)) {
    throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.INVALID_REQUEST, {
      field: 'avatar',
      reason: 'unsupported_file_type',
    });
  }

  try {
    const buffer = await sharp(file.buffer, {
      failOn: 'warning',
      limitInputPixels: AVATAR_IMAGE_SIZE * AVATAR_IMAGE_SIZE * 64,
    })
      .rotate()
      .resize(AVATAR_IMAGE_SIZE, AVATAR_IMAGE_SIZE, {
        fit: 'cover',
        position: 'centre',
      })
      .webp({
        effort: 4,
        quality: 88,
      })
      .toBuffer();

    return {
      buffer,
      contentType: AVATAR_OUTPUT_MIME_TYPE,
    };
  } catch {
    throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.INVALID_REQUEST, {
      field: 'avatar',
      reason: 'invalid_image',
    });
  }
}

function isAllowedAvatarMimeType(mimeType: string): mimeType is AvatarMimeType {
  return ALLOWED_AVATAR_MIME_TYPE_SET.has(mimeType);
}

function createAvatarObjectKey(userId: string) {
  return `users/${userId}/avatar-${Date.now()}.${AVATAR_OUTPUT_EXTENSION}`;
}

async function queryProfilePermissionCount(
  userId: string,
  isSuperAdmin: boolean,
) {
  const db = getDatabase().db;

  if (isSuperAdmin) {
    return db
      .select({ value: count() })
      .from(permission)
      .then((items) => Number(items[0]?.value ?? 0));
  }

  return db
    .select({
      value: sql<number>`count(distinct ${rolePermission.permissionId})`,
    })
    .from(userRole)
    .innerJoin(rolePermission, eq(userRole.roleId, rolePermission.roleId))
    .where(eq(userRole.userId, userId))
    .then((items) => Number(items[0]?.value ?? 0));
}
