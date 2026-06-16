import { HttpException, type HttpStatus } from '@nestjs/common';
import {
  type AppError,
  type AppErrorArgs,
  type AppErrorDetail,
} from '@saas-forge/contracts/error';

type ThrowAppErrorDetails = AppErrorDetail[] | AppErrorArgs;

export function throwAppError(
  status: HttpStatus,
  errorCode: AppError,
  details?: ThrowAppErrorDetails,
): never {
  const appErrorDetails = Array.isArray(details) ? details : undefined;
  const args = !Array.isArray(details) ? details : undefined;

  throw new HttpException(
    {
      code: errorCode.code,
      key: normalizeErrorI18nKey(errorCode.key),
      message: errorCode.message,
      ...(errorCode.args ? { args: errorCode.args } : {}),
      ...(args ? { args } : {}),
      ...(appErrorDetails?.length
        ? { details: appErrorDetails.map(normalizeAppErrorDetail) }
        : {}),
    },
    status,
  );
}

function normalizeAppErrorDetail(detail: AppErrorDetail): AppErrorDetail {
  return {
    ...detail,
    key: normalizeAppErrorDetailI18nKey(detail.key),
  };
}

function normalizeErrorI18nKey(key: string) {
  return key.startsWith('error.') ? key : `error.${key}`;
}

function normalizeAppErrorDetailI18nKey(key: string) {
  if (key.startsWith('error.') || key.startsWith('validation.')) {
    return key;
  }

  return `error.${key}`;
}
