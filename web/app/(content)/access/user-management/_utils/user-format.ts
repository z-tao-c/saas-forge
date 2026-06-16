export function shortId(value: string) {
  return value.length > 8 ? value.slice(0, 8) : value;
}

export function maskPhone(value?: string | null | undefined) {
  if (!value) return '-';
  return value.replace(/(\+?\d{3})\d+(\d{4})$/, '$1****$2');
}
