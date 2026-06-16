export function toAbsoluteUrl(target: string) {
  if (typeof window === 'undefined') {
    return target;
  }

  return new URL(target, window.location.origin).toString();
}

export function assignAuthRedirect(target: string) {
  if (typeof window === 'undefined') {
    return;
  }

  window.location.assign(target);
}
