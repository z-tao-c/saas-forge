import { Global, Module } from '@nestjs/common';
import { AvatarController } from './avatar.controller.js';
import { StorageService } from './storage.service.js';

@Global()
@Module({
  controllers: [AvatarController],
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}
