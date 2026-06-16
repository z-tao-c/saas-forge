export function truncateString(
  value: string | null | undefined,
  maxLength = 50,
): string | null | undefined {
  if (!value) {
    return value;
  }

  if (maxLength <= 0) {
    return '...';
  }

  return value.length > maxLength
    ? `${value.slice(0, maxLength)}...`
    : value;
}
