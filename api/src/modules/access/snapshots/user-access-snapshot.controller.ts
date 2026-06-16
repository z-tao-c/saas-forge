import { Controller, Get } from '@nestjs/common';
import type { UserAccessSnapshotResponseDto } from '@saas-forge/contracts/access/user-access-snapshot';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { UserAccessSnapshotService } from './user-access-snapshot.service';

@Controller('access')
export class UserAccessSnapshotController {
  constructor(
    private readonly userAccessSnapshotService: UserAccessSnapshotService,
  ) {}

  @Get('user-access-snapshot')
  async getUserAccessSnapshot(
    @Session() session: UserSession,
  ): Promise<UserAccessSnapshotResponseDto> {
    return this.userAccessSnapshotService.queryUserAccessSnapshot(
      session.user.id,
    );
  }
}
