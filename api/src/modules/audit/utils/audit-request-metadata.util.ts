const AUDIT_OPTIONS = {
  maxStringLength: 200,
  maxArrayLength: 20,
  maxObjectKeys: 30,
  maxDepth: 4,
} as const;

const SENSITIVE_KEYS = new Set([
  'password',
  'oldpassword',
  'newpassword',
  'confirmpassword',
  'token',
  'accesstoken',
  'refreshtoken',
  'authorization',
  'cookie',
  'secret',
  'clientsecret',
  'apikey',
  'buffer',
  'stream',
]);

export function buildRequestAuditMetadata(request: {
  body?: unknown;
  params?: unknown;
  query?: unknown;
}) {
  const requestMetadata: Record<string, unknown> = {};
  addDefinedAuditValue(requestMetadata, 'body', request.body);
  addDefinedAuditValue(requestMetadata, 'params', request.params);
  addDefinedAuditValue(requestMetadata, 'query', request.query);

  return {
    request: requestMetadata,
  };
}

function addDefinedAuditValue(
  target: Record<string, unknown>,
  key: string,
  value: unknown,
) {
  if (value === undefined) {
    return;
  }

  target[key] = sanitizeAuditValue(value, 0);
}

function sanitizeAuditValue(value: unknown, depth: number): unknown {
  if (value == null) {
    return value;
  }

  if (isBinaryValue(value)) {
    return describeBinaryValue(value);
  }

  if (isFileLikeValue(value)) {
    return describeFileValue(value);
  }

  if (isStreamLikeValue(value)) {
    return '[stream redacted]';
  }

  if (depth >= AUDIT_OPTIONS.maxDepth) {
    return '[max depth exceeded]';
  }

  if (typeof value === 'string') {
    return value.length > AUDIT_OPTIONS.maxStringLength
      ? `${value.slice(0, AUDIT_OPTIONS.maxStringLength)}...[truncated]`
      : value;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }

  if (Array.isArray(value)) {
    const items = value
      .slice(0, AUDIT_OPTIONS.maxArrayLength)
      .map((item) => sanitizeAuditValue(item, depth + 1));

    if (value.length > AUDIT_OPTIONS.maxArrayLength) {
      items.push(
        `... ${value.length - AUDIT_OPTIONS.maxArrayLength} more items`,
      );
    }

    return items;
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);

    const result: Record<string, unknown> = {};

    for (const [index, [key, val]] of entries.entries()) {
      if (index >= AUDIT_OPTIONS.maxObjectKeys) {
        result.__truncated__ = `${entries.length - AUDIT_OPTIONS.maxObjectKeys} more keys`;

        break;
      }

      if (isSensitiveKey(key)) {
        result[key] = '[redacted]';
        continue;
      }

      result[key] = sanitizeAuditValue(val, depth + 1);
    }

    return result;
  }

  return String(value);
}

function isBinaryValue(value: unknown) {
  return value instanceof ArrayBuffer || ArrayBuffer.isView(value);
}

function describeBinaryValue(value: ArrayBuffer | ArrayBufferView) {
  return {
    type: value.constructor.name,
    byteLength: value.byteLength,
    content: '[binary redacted]',
  };
}

function isFileLikeValue(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || ArrayBuffer.isView(value)) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    (typeof record.originalname === 'string' ||
      typeof record.filename === 'string') &&
    (isBinaryValue(record.buffer) || isStreamLikeValue(record.stream))
  );
}

function describeFileValue(value: Record<string, unknown>) {
  return {
    type: 'file',
    fieldname: readString(value.fieldname),
    originalname: readString(value.originalname),
    filename: readString(value.filename),
    mimetype: readString(value.mimetype),
    encoding: readString(value.encoding),
    size: typeof value.size === 'number' ? value.size : undefined,
    content: '[file redacted]',
  };
}

function isStreamLikeValue(value: unknown) {
  return (
    !!value &&
    typeof value === 'object' &&
    (typeof (value as { pipe?: unknown }).pipe === 'function' ||
      typeof (value as { read?: unknown }).read === 'function')
  );
}

function readString(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}

function isSensitiveKey(key: string) {
  return SENSITIVE_KEYS.has(normalizeSensitiveKey(key));
}

function normalizeSensitiveKey(key: string) {
  return key.replace(/[_\-\s]/g, '').toLowerCase();
}
