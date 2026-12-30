'use client';

import { useEffect, type ReactNode } from 'react';

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="drw-bg"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drw">
        <div className="drw-hd">
          <div style={{ minWidth: 0 }}>
            <h2 style={{ fontSize: 16 }}>{title}</h2>
            {subtitle ? <p className="mu sm">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            className="btn ic"
            aria-label="Close panel"
            onClick={onClose}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="drw-bd">{children}</div>
        {footer ? <div className="drw-ft">{footer}</div> : null}
      </div>
    </div>
  );
}
