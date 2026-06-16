import type { ERROR_CODES } from './error-code';

export type ErrorCodeName = keyof typeof ERROR_CODES;

export type ErrorCodeValue = (typeof ERROR_CODES)[ErrorCodeName]['code'];

export type AppErrorArgs = Record<string, unknown>;

export interface AppErrorDetail {
  key: string;
  message: string;
  args?: AppErrorArgs;
}

export interface AppError {
  code: string;
  key: string;
  message: string;
  args?: AppErrorArgs;
  details?: AppErrorDetail[];
}
