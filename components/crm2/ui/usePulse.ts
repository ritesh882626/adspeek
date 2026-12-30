'use client';

import { useEffect, useRef } from 'react';
import { get } from '@/lib/crm2/client';

export function usePulse(
  initialPulse: number,
  onPulse: (next: number) => void,
  intervalMs = 25000
) {
  const currentRef = useRef(initialPulse);
  const cbRef = useRef(onPulse);
  cbRef.current = onPulse;

  useEffect(() => {
    currentRef.current = initialPulse;
  }, [initialPulse]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    async function tick() {
      if (typeof document !== 'undefined' && document.hidden) return;
      const res = await get<{ pulse: number }>('pulse');
      if (res.ok && typeof res.data?.pulse === 'number' && res.data.pulse !== currentRef.current) {
        currentRef.current = res.data.pulse;
        cbRef.current(res.data.pulse);
      }
    }
    timer = setInterval(() => {
      void tick();
    }, intervalMs);
    const onVis = () => {
      if (!document.hidden) void tick();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      if (timer) clearInterval(timer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [intervalMs]);
}
