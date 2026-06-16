export function toIsoDateTime(
  value: Date | string | undefined,
): string | undefined {
  if (!value) {
    return undefined;
  }

  return value instanceof Date ? value.toISOString() : value;
}
