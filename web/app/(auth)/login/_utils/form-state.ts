import type { Dispatch, SetStateAction } from 'react';

export function setField<T extends Record<string, string | boolean>>(
  setter: Dispatch<SetStateAction<T>>,
  key: keyof T,
  value: T[keyof T],
) {
  setter((current) => ({ ...current, [key]: value }));
}
