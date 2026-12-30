'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type ToastItem = { id: number; text: string; kind: 'ok' | 'err' };

const ToastCtx = createContext<{
  show: (text: string, kind?: 'ok' | 'err') => void;
}>({ show: () => {} });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const show = useCallback((text: string, kind: 'ok' | 'err' = 'ok') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setItems((prev) => [...prev.slice(-2), { id, text, kind }]);
    setTimeout(() => {
      setItems((prev) => prev.filter((x) => x.id !== id));
    }, 3200);
  }, []);

  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      {items.length > 0 ? (
        <div role="status" aria-live="polite">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className={`toast${item.kind === 'err' ? ' err' : ''}`}
              style={{ bottom: 20 + idx * 48 }}
            >
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      ) : null}
    </ToastCtx.Provider>
  );
}

export function useToast() {
  return useContext(ToastCtx);
}
