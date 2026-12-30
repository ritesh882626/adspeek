'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { get, type Failure } from '@/lib/crm2/client';

export function useList<T>(
  name: string,
  params?: Record<string, string | number | null | undefined>,
  initial?: T
) {
  const [data, setData] = useState<T | undefined>(initial);
  const [loading, setLoading] = useState<boolean>(initial === undefined);
  const [error, setError] = useState<Failure | null>(null);
  const key = JSON.stringify(params ?? {});
  const seq = useRef(0);

  const load = useCallback(async () => {
    const id = ++seq.current;
    setLoading(true);
    setError(null);
    const res = await get<T>(name, params);
    if (id !== seq.current) return;
    if (res.ok) {
      setData(res.data);
      setError(null);
    } else {
      setError(res);
    }
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, key]);

  const seen = useRef<string | null>(null);
  const wants = initial === undefined;
  const off = initial === null; // null means: nothing to ask now, for example a closed panel
  const question = `${name}:${key}`;
  useEffect(() => {
    const before = seen.current;
    seen.current = question;
    if (off) return;
    // The first answer can come with the page. Every later change of the question asks again, also when
    // the filters are cleared. A panel that opens (it had an empty answer before) asks too.
    if (wants || (before !== null && before !== question)) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question, wants, off]);

  return { data, loading, error, refresh: load, setData };
}
