import { Injectable, type NestMiddleware } from '@nestjs/common';
import { v7 as uuidv7 } from 'uuid';
import { runRequestContext } from '../context/request-context';

interface RequestLike {
  headers: Record<string, string | string[] | undefined>;
  ip?: string | undefined;
}

interface ResponseLike {
  setHeader?: (name: string, value: string) => void;
}

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(request: RequestLike, response: ResponseLike, next: () => void) {
    runHttpRequestContext(request, response, next);
  }
}

export function runHttpRequestContext(
  request: RequestLike,
  response: ResponseLike,
  next: () => void,
) {
  const traceId = resolveTraceId(request.headers);

  response.setHeader?.('x-trace-id', traceId);

  runRequestContext(
    {
      traceId,
      ipAddress: getClientIp(request),
      userAgent: getHeaderValue(request.headers['user-agent']) ?? 'unknown',
    },
    next,
  );
}

function resolveTraceId(headers: RequestLike['headers']) {
  const headerTraceId =
    getHeaderValue(headers['x-trace-id']) ??
    getHeaderValue(headers['x-request-id']);
  const traceId = headerTraceId?.trim();

  return traceId && traceId.length <= 100 ? traceId : uuidv7();
}

function getClientIp(request: RequestLike) {
  const forwardedFor = getHeaderValue(request.headers['x-forwarded-for']);

  return (
    forwardedFor?.split(',')[0]?.trim() ||
    getHeaderValue(request.headers['x-real-ip']) ||
    request.ip ||
    'unknown'
  );
}

function getHeaderValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
