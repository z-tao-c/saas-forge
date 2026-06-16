import {
  Body,
  Controller,
  Get,
  Patch,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  AVATAR_MAX_SIZE_BYTES,
  type ProfileResponseDto,
  type UpdateUsernameRequestDto,
  updateUsernameSchema,
} from '@saas-forge/contracts/access/profile';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { toIsoDateTime } from '../../../common/utils/date-time.util.js';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe.js';
import { type AvatarUploadFile, ProfileService } from './profile.service.js';
import { AuditLog } from '../../audit/decorators/audit-log.decorator.js';
import { AuditActions } from '@saas-forge/contracts';
import { addAuditRuntimeContext } from '../../audit/context/audit-runtime-context.js';
import { SELF_RESOURCE_ID } from '../../audit/audit.constant.js';

@Controller('user')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get('profile')
  async getProfile(
    @Session() session: UserSession,
  ): Promise<ProfileResponseDto> {
    return this.profileService.queryProfile(
      session.user.id,
      toIsoDateTime(session.session.createdAt),
    );
  }

  @Patch('profile/username')
  @AuditLog({
    action: AuditActions.USER.UPDATE_USERNAME,
    resourceId: SELF_RESOURCE_ID,
  })
  async updateUsername(
    @Session() session: UserSession,
    @Body(new ZodValidationPipe(updateUsernameSchema))
    payload: UpdateUsernameRequestDto,
  ): Promise<ProfileResponseDto> {
    return this.profileService.updateUsername(
      session.user.id,
      payload,
      toIsoDateTime(session.session.createdAt),
    );
  }

  @Patch('profile/avatar')
  @UseInterceptors(
    FileInterceptor('avatar', {
      limits: {
        fileSize: AVATAR_MAX_SIZE_BYTES,
        files: 1,
      },
    }),
  )
  @AuditLog({
    action: AuditActions.USER.UPDATE_AVATAR,
    resourceId: SELF_RESOURCE_ID,
  })
  async updateAvatar(
    @Session() session: UserSession,
    @UploadedFile() file: AvatarUploadFile | undefined,
  ): Promise<ProfileResponseDto> {
    return this.profileService.updateAvatar(
      session.user.id,
      file,
      toIsoDateTime(session.session.createdAt),
    );
  }
}
