import { Controller, Get, HttpStatus, Param, Res } from '@nestjs/common';
import { ERROR_CODES } from '@saas-forge/contracts/error';
import { throwAppError } from '../../common/errors/app-error.exception.js';
import { StorageService } from './storage.service.js';

type AvatarResponse = NodeJS.WritableStream & {
  setHeader: (name: string, value: string) => void;
};

@Controller('avatar')
export class AvatarController {
  constructor(private readonly storageService: StorageService) {}

  @Get(':key')
  async getAvatar(@Param('key') key: string, @Res() response: AvatarResponse) {
    if (!isValidAvatarObjectKey(key)) {
      throwAppError(HttpStatus.BAD_REQUEST, ERROR_CODES.INVALID_REQUEST, {
        field: 'key',
      });
    }

    try {
      const object = await this.storageService.getPublicObject(key);
      response.setHeader('Content-Type', object.contentType ?? 'image/webp');
      response.setHeader(
        'Cache-Control',
        'public, max-age=31536000, immutable',
      );
      if (object.contentLength !== undefined) {
        response.setHeader('Content-Length', String(object.contentLength));
      }
      object.body.pipe(response);
    } catch {
      throwAppError(HttpStatus.NOT_FOUND, ERROR_CODES.RESOURCE_NOT_FOUND, {
        key,
      });
    }
  }
}

function isValidAvatarObjectKey(key: string) {
  return /^users\/[a-zA-Z0-9_-]+\/avatar-\d+\.webp$/.test(key);
}
