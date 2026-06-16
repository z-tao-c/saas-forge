import type { ZodIssue } from 'zod';
import type { AppErrorArgs, AppErrorDetail } from './app-error.type';

type ZodIssuePath = ZodIssue['path'];
type ZodIssueParams = {
  i18nKey?: unknown;
};
type ZodIssueLike = ZodIssue & {
  params?: ZodIssueParams | undefined;
  origin?: unknown;
  expected?: unknown;
  format?: unknown;
  maximum?: unknown;
  minimum?: unknown;
  inclusive?: unknown;
  exact?: unknown;
  divisor?: unknown;
  keys?: unknown;
  values?: unknown;
};

const VALIDATION_KEY_PREFIX = 'validation';

export function zodIssueToAppErrorDetail(issue: ZodIssue): AppErrorDetail {
  const issueLike = issue as ZodIssueLike;
  const field = formatZodIssuePath(issue.path);
  const args = buildZodIssueArgs(issueLike);
  const key =
    readStringParam(issueLike.params?.i18nKey) ?? buildZodIssueKey(issueLike);

  if (field) {
    args.field = field;
  }

  return {
    key,
    message: issue.message,
    ...(Object.keys(args).length ? { args } : {}),
  };
}

function buildZodIssueKey(issue: ZodIssueLike) {
  switch (issue.code) {
    case 'too_big':
      return buildTooBigKey(issue);
    case 'too_small':
      return buildTooSmallKey(issue);
    case 'invalid_type':
      return `${VALIDATION_KEY_PREFIX}.type.invalid`;
    case 'invalid_format':
      return buildInvalidFormatKey(issue);
    case 'not_multiple_of':
      return `${VALIDATION_KEY_PREFIX}.number.multipleOf`;
    case 'unrecognized_keys':
      return `${VALIDATION_KEY_PREFIX}.object.unrecognizedKeys`;
    case 'invalid_union':
      return `${VALIDATION_KEY_PREFIX}.union.invalid`;
    case 'invalid_key':
      return `${VALIDATION_KEY_PREFIX}.object.invalidKey`;
    case 'invalid_element':
      return `${VALIDATION_KEY_PREFIX}.collection.invalidElement`;
    case 'invalid_value':
      return `${VALIDATION_KEY_PREFIX}.value.invalid`;
    case 'custom':
      return `${VALIDATION_KEY_PREFIX}.custom`;
    default:
      return `${VALIDATION_KEY_PREFIX}.unknown`;
  }
}

function buildTooBigKey(issue: ZodIssueLike) {
  const origin = readStringParam(issue.origin);

  if (origin === 'string') {
    return issue.exact === true
      ? `${VALIDATION_KEY_PREFIX}.string.exactLength`
      : `${VALIDATION_KEY_PREFIX}.string.maxLength`;
  }

  if (origin === 'array' || origin === 'set' || origin === 'file') {
    return issue.exact === true
      ? `${VALIDATION_KEY_PREFIX}.${origin}.exactItems`
      : `${VALIDATION_KEY_PREFIX}.${origin}.maxItems`;
  }

  if (origin === 'number' || origin === 'int' || origin === 'bigint') {
    return `${VALIDATION_KEY_PREFIX}.number.max`;
  }

  if (origin === 'date') {
    return `${VALIDATION_KEY_PREFIX}.date.max`;
  }

  return `${VALIDATION_KEY_PREFIX}.value.max`;
}

function buildTooSmallKey(issue: ZodIssueLike) {
  const origin = readStringParam(issue.origin);

  if (origin === 'string') {
    if (issue.minimum === 1 && issue.exact !== true) {
      return `${VALIDATION_KEY_PREFIX}.required`;
    }

    return issue.exact === true
      ? `${VALIDATION_KEY_PREFIX}.string.exactLength`
      : `${VALIDATION_KEY_PREFIX}.string.minLength`;
  }

  if (origin === 'array' || origin === 'set' || origin === 'file') {
    return issue.exact === true
      ? `${VALIDATION_KEY_PREFIX}.${origin}.exactItems`
      : `${VALIDATION_KEY_PREFIX}.${origin}.minItems`;
  }

  if (origin === 'number' || origin === 'int' || origin === 'bigint') {
    return `${VALIDATION_KEY_PREFIX}.number.min`;
  }

  if (origin === 'date') {
    return `${VALIDATION_KEY_PREFIX}.date.min`;
  }

  return `${VALIDATION_KEY_PREFIX}.value.min`;
}

function buildInvalidFormatKey(issue: ZodIssueLike) {
  const format = readStringParam(issue.format);

  if (!format) {
    return `${VALIDATION_KEY_PREFIX}.string.invalidFormat`;
  }

  return `${VALIDATION_KEY_PREFIX}.string.${format}`;
}

function buildZodIssueArgs(issue: ZodIssueLike): AppErrorArgs {
  const args: AppErrorArgs = {};

  addArg(args, 'expected', issue.expected);
  addArg(args, 'format', issue.format);
  addArg(args, 'maxLength', issue.maximum);
  addArg(args, 'minLength', issue.minimum);
  addArg(args, 'length', issue.maximum ?? issue.minimum);
  addArg(args, 'maxItems', issue.maximum);
  addArg(args, 'minItems', issue.minimum);
  addArg(args, 'items', issue.maximum ?? issue.minimum);
  addArg(args, 'maximum', issue.maximum);
  addArg(args, 'minimum', issue.minimum);
  addArg(args, 'inclusive', issue.inclusive);
  addArg(args, 'exact', issue.exact);
  addArg(args, 'divisor', issue.divisor);

  if (Array.isArray(issue.keys)) {
    args.keys = issue.keys.join(', ');
  }

  if (Array.isArray(issue.values)) {
    args.values = issue.values.join(', ');
  }

  return args;
}

function addArg(args: AppErrorArgs, key: string, value: unknown) {
  if (value === undefined) {
    return;
  }

  args[key] = value;
}

function readStringParam(value: unknown) {
  return typeof value === 'string' && value ? value : undefined;
}

function formatZodIssuePath(path: ZodIssuePath) {
  return path.map((item) => String(item)).join('.');
}
