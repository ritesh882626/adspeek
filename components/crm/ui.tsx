'use client';

import React, { useEffect } from 'react';
import { CrmBadge, StateBlock, DataTable, type DataColumn } from './DataTable';

export { CrmBadge, StateBlock, DataTable, type DataColumn };

export function SlidePanel({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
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
    <div className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end bg-black/40">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full md:max-w-[460px] max-h-[88vh] md:max-h-none bg-white border-t md:border-l border-crm-border rounded-t-2xl md:rounded-none flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-crm-border">
          <h2 className="text-base font-semibold text-crm-ink m-0">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="min-w-[44px] min-h-[44px] rounded-lg border border-crm-border text-sm text-crm-ink hover:bg-crm-page cursor-pointer"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: Array<{ id: string; label: string; badge?: string | number }>;
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex items-center gap-1 border-b border-crm-border overflow-x-auto" role="tablist">
      {tabs.map((t) => {
        const isOn = t.id === active;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={isOn}
            onClick={() => onChange(t.id)}
            className={`min-h-[44px] px-3.5 text-[13px] font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
              isOn
                ? 'border-crm-accent text-crm-ink'
                : 'border-transparent text-crm-muted hover:text-crm-ink'
            }`}
          >
            {t.label}
            {t.badge !== undefined && (
              <span className="ml-1.5 text-[11px] font-mono text-crm-muted">({t.badge})</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs font-medium text-crm-ink">
        {label}
      </label>
      {children}
      {hint && <span className="text-[11px] text-crm-muted">{hint}</span>}
    </div>
  );
}

export function Select({
  id,
  value,
  onChange,
  options,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="min-h-[44px] rounded-xl border border-crm-border bg-white px-3 text-sm text-crm-ink focus:outline-none focus:ring-2 focus:ring-crm-ink"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function DateInput({
  id,
  value,
  onChange,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <input
      id={id}
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="min-h-[44px] rounded-xl border border-crm-border bg-white px-3 text-sm text-crm-ink font-mono focus:outline-none focus:ring-2 focus:ring-crm-ink"
    />
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div role="alertdialog" aria-modal="true" className="w-full max-w-md bg-white border border-crm-border rounded-2xl p-6 shadow-xl">
        <h3 className="text-base font-semibold text-crm-ink m-0">{title}</h3>
        <p className="text-sm text-crm-muted mt-2 mb-5">{message}</p>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="min-h-[44px] px-4 rounded-xl border border-crm-border bg-white text-sm font-medium text-crm-ink hover:bg-crm-page cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="min-h-[44px] px-4 rounded-xl bg-crm-ink text-white text-sm font-medium hover:bg-black disabled:opacity-50 cursor-pointer"
          >
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function QuietToast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 bg-crm-ink text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg"
    >
      {message}
    </div>
  );
}
