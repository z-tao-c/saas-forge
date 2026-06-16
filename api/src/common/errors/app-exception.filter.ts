import {
  ArgumentsHost,
  Catch,
  HttpException,
  HttpStatus,
  type ExceptionFilter,
} from '@nestjs/common';
import {
  ERROR_CODES,
  type AppError,
  type AppErrorArgs,
  type AppErrorDetail,
  type ErrorCodeValue,
} from '@saas-forge/contracts/error';

type HttpResponseLike = {
  status: (statusCode: number) => HttpResponseLike;
  json: (body: AppError) => void;
};

@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const response = context.getResponse<HttpResponseLike>();
    const status = getHttpStatus(exception);
    const appError = resolveExceptionAppError(exception, status);

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      logServerException(exception, appError);
    }

    response.status(status).json(appError);
  }
}

function getHttpStatus(exception: unknown) {
  if (exception instanceof HttpException) {
    return exception.getStatus();
  }

  return HttpStatus.INTERNAL_SERVER_ERROR;
}

function resolveExceptionAppError(
  exception: unknown,
  status: number,
): AppError {
  if (exception instanceof HttpException) {
    const response = exception.getResponse();
    const appError = readAppError(response);

    if (appError) {
      return appError;
    }

    return toAppErrorByStatus(status);
  }

  return ERROR_CODES.INTERNAL_SERVER_ERROR;
}

function readAppError(value: unknown): AppError | undefined {
  if (!value || typeof value !== 'object') {
    return undefined;
  }

  const data = value as Record<string, unknown>;
  if (
    typeof data.code !== 'string' ||
    typeof data.key !== 'string' ||
    typeof data.message !== 'string'
  ) {
    return undefined;
  }

  return {
    code: data.code as ErrorCodeValue,
    key: data.key,
    message: data.message,
    ...(isAppErrorArgs(data.args) ? { args: data.args } : {}),
    ...(Array.isArray(data.details)
      ? { details: data.details as AppErrorDetail[] }
      : {}),
  };
}

function toAppErrorByStatus(status: number): AppError {
  if (status === HttpStatus.UNAUTHORIZED) {
    return ERROR_CODES.UNAUTHORIZED;
  }

  if (status === HttpStatus.FORBIDDEN) {
    return ERROR_CODES.FORBIDDEN;
  }

  if (status === HttpStatus.BAD_REQUEST) {
    return ERROR_CODES.INVALID_REQUEST;
  }

  if (status === HttpStatus.NOT_FOUND) {
    return ERROR_CODES.RESOURCE_NOT_FOUND;
  }

  if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
    return ERROR_CODES.INTERNAL_SERVER_ERROR;
  }

  return ERROR_CODES.UNKNOWN_ERROR;
}

function logServerException(exception: unknown, appError: AppError) {
  if (process.env.NODE_ENV === 'test') {
    return;
  }

  console.error('[exception]', {
    code: appError.code,
    key: appError.key,
    message: appError.message,
    exception,
  });
}

function isAppErrorArgs(value: unknown): value is AppErrorArgs {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
