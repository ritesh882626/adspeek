import React from 'react';

export function CrmBadge({
  tone = 'neutral',
  children,
}: {
  tone?: 'neutral' | 'accent' | 'ok' | 'warn' | 'danger';
  children: React.ReactNode;
}) {
  const cls = {
    neutral: 'bg-crm-page text-crm-ink border-crm-border',
    accent: 'bg-orange-50 text-crm-accentDark border-orange-200',
    ok: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    warn: 'bg-amber-50 text-amber-900 border-amber-200',
    danger: 'bg-red-50 text-red-800 border-red-200',
  }[tone];

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-medium ${cls}`}>
      {children}
    </span>
  );
}

export function StateBlock({
  kind,
  title,
  message,
  action,
}: {
  kind: 'loading' | 'empty' | 'error' | 'no-access';
  title: string;
  message?: string;
  action?: React.ReactNode;
}) {
  const badge =
    kind === 'loading' ? (
      <span className="inline-block w-4 h-4 rounded-full border-2 border-crm-border border-t-crm-ink animate-spin" />
    ) : kind === 'error' || kind === 'no-access' ? (
      <CrmBadge tone="danger">{kind === 'no-access' ? 'No access' : 'Error'}</CrmBadge>
    ) : (
      <CrmBadge tone="neutral">Empty</CrmBadge>
    );

  return (
    <div className="bg-white border border-crm-border rounded-2xl p-8 text-center flex flex-col items-center gap-2">
      {badge}
      {kind === 'no-access' ? (
        <h1 className="text-lg font-semibold text-crm-ink m-0 mt-1">{title}</h1>
      ) : (
        <h3 className="text-base font-semibold text-crm-ink m-0 mt-1">{title}</h3>
      )}
      {message && <p className="text-sm text-crm-muted m-0 max-w-md">{message}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export interface DataColumn<T> {
  key: string;
  label: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  onRowClick,
  emptyTitle = 'Nothing here yet',
  emptyMessage,
}: {
  rows: T[];
  columns: DataColumn<T>[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyTitle?: string;
  emptyMessage?: string;
}) {
  if (rows.length === 0) {
    return <StateBlock kind="empty" title={emptyTitle} message={emptyMessage} />;
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block bg-white border border-crm-border rounded-2xl overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-crm-panel border-b border-crm-border">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`text-xs font-medium text-crm-muted px-4 py-3 ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`border-b border-crm-border/60 last:border-b-0 ${
                  onRowClick ? 'cursor-pointer hover:bg-crm-panel/70' : ''
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`text-[13px] px-4 py-3 text-crm-ink align-top ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden flex flex-col gap-3">
        {rows.map((row) => (
          <div
            key={rowKey(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={`bg-white border border-crm-border rounded-2xl p-4 flex flex-col gap-2 ${
              onRowClick ? 'cursor-pointer active:bg-crm-panel' : ''
            }`}
          >
            {columns.map((col) => (
              <div key={col.key} className="flex items-start justify-between gap-3 text-[13px]">
                <span className="text-xs text-crm-muted shrink-0">{col.label}</span>
                <span className="text-crm-ink text-right">{col.render(row)}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
