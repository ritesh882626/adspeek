'use client';

import { useCallback, useEffect, useState } from 'react';

export function useDraft<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const storageKey = `crm2:draft:${key}`;

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (raw) setValue(JSON.parse(raw) as T);
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  const setDraft = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        try {
          sessionStorage.setItem(storageKey, JSON.stringify(resolved));
        } catch {
          // ignore
        }
        return resolved;
      });
    },
    [storageKey]
  );

  const clearDraft = useCallback(() => {
    setValue(initial);
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  }, [initial, storageKey]);

  return [value, setDraft, clearDraft] as const;
}
