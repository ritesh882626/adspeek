'use client';

import { useCallback, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { act, newId, type Answer, type Failure } from '@/lib/crm2/client';
import type { ActionName } from '@/lib/crm2/actions';

export function useSave<T = any>() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<Failure | null>(null);
  const pendingRef = useRef<{ key: string; id: string } | null>(null);

  const run = useCallback(
    async <N extends ActionName>(
      action: N,
      input: Record<string, unknown>
    ): Promise<Answer<T>> => {
      const key = `${action}:${JSON.stringify(input)}`;
      if (!pendingRef.current || pendingRef.current.key !== key) {
        pendingRef.current = { key, id: newId() };
      }
      const id = pendingRef.current.id;
      setSaving(true);
      setError(null);

      const res = await act<N>(action, input as any, id);
      setSaving(false);

      if (res.ok) {
        pendingRef.current = null;
        setError(null);
        return res as Answer<T>;
      }

      if (res.code === 'SIGNED_IN_AGAIN') {
        router.push('/portal/login/');
      }
      setError(res);
      return res;
    },
    [router]
  );

  const clearError = useCallback(() => {
    setError(null);
    pendingRef.current = null;
  }, []);

  return { run, saving, error, clearError };
}
