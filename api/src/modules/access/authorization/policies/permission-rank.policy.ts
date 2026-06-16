import { HttpStatus } from '@nestjs/common';
import { ERROR_CODES } from '@saas-forge/contracts/error';
import { throwAppError } from '../../../../common/errors/app-error.exception';

export function assertRoleRankManageableByCaller(
  callerMaxRoleRank: number,
  targetRank: number,
) {
  if (callerMaxRoleRank <= 0) {
    throwAppError(
      HttpStatus.BAD_REQUEST,
      ERROR_CODES.CALLER_ROLE_RANK_NOT_FOUND,
    );
  }

  if (targetRank > callerMaxRoleRank) {
    throwAppError(
      HttpStatus.BAD_REQUEST,
      ERROR_CODES.ROLE_RANK_EXCEEDS_CALLER,
      {
        maxRank: callerMaxRoleRank,
      },
    );
  }
}
