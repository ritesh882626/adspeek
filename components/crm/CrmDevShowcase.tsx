'use client';

import React, { useState } from 'react';
import type { CrmDevMail } from '@/lib/crm/data/types';
import {
  ConfirmDialog,
  CrmBadge,
  DataTable,
  DateInput,
  Field,
  QuietToast,
  Select,
  SlidePanel,
  StateBlock,
  Tabs,
} from './ui';

export function CrmDevShowcase({ initialEmails }: { initialEmails: CrmDevMail[] }) {
  const [tab, setTab] = useState('parts');
  const [panelOpen, setPanelOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [date, setDate] = useState('2026-12-29');
  const [plan, setPlan] = useState('Three parts');

  const sampleRows = [
    { id: 'ROW-1', name: 'LoomCraft Studio', status: 'Active', amount: '₹34,499' },
    { id: 'ROW-2', name: 'Kora Botanicals', status: 'Pending', amount: '₹38,999' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-crm-ink m-0">CRM UI & Dev Outbox (Mock Mode Only)</h1>
        <p className="text-sm text-crm-muted mt-1 m-0">
          Shared components, states, and emails captured locally while testing.
        </p>
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'parts', label: 'Shared parts' },
          { id: 'states', label: 'States' },
          { id: 'emails', label: 'Dev email outbox', badge: initialEmails.length },
        ]}
      />

      {tab === 'parts' && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPanelOpen(true)}
              className="min-h-[44px] px-4 rounded-xl bg-crm-ink text-white text-sm font-medium cursor-pointer"
            >
              Open side panel / sheet
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="min-h-[44px] px-4 rounded-xl border border-crm-border bg-white text-sm font-medium text-crm-ink cursor-pointer"
            >
              Open confirm box
            </button>
            <button
              type="button"
              onClick={() => {
                setToast('Saved quietly');
                setTimeout(() => setToast(null), 2000);
              }}
              className="min-h-[44px] px-4 rounded-xl border border-crm-border bg-white text-sm font-medium text-crm-ink cursor-pointer"
            >
              Show confirmation line
            </button>
          </div>

          <DataTable
            rows={sampleRows}
            rowKey={(r) => r.id}
            columns={[
              { key: 'id', label: 'ID', render: (r) => <span className="font-mono">{r.id}</span> },
              { key: 'name', label: 'Business', render: (r) => r.name },
              { key: 'status', label: 'Status', render: (r) => <CrmBadge tone="ok">{r.status}</CrmBadge> },
              { key: 'amount', label: 'Amount', align: 'right', render: (r) => <span className="font-mono">{r.amount}</span> },
            ]}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border border-crm-border rounded-2xl p-5">
            <Field label="Payment plan" htmlFor="dev-plan">
              <Select
                id="dev-plan"
                value={plan}
                onChange={setPlan}
                options={[
                  { value: 'Full advance', label: 'Full advance' },
                  { value: 'Two parts', label: 'Two parts' },
                  { value: 'Three parts', label: 'Three parts' },
                ]}
              />
            </Field>
            <Field label="Date" htmlFor="dev-date">
              <DateInput id="dev-date" value={date} onChange={setDate} />
            </Field>
          </div>
        </div>
      )}

      {tab === 'states' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <StateBlock kind="loading" title="Loading records…" message="Reading latest data." />
          <StateBlock kind="empty" title="Nothing here yet" message="Create a record to start." />
          <StateBlock kind="error" title="Could not load" message="Please refresh and try again." />
          <StateBlock kind="no-access" title="No access" message="Ask the owner for permission." />
        </div>
      )}

      {tab === 'emails' && (
        <DataTable
          rows={initialEmails}
          rowKey={(e) => e.id}
          emptyTitle="No dev emails yet"
          emptyMessage="Client sign-in codes and mock notifications appear here instead of sending real emails."
          columns={[
            { key: 'at', label: 'Time', render: (e) => <span className="font-mono text-xs">{e.at.slice(0, 19)}</span> },
            { key: 'to', label: 'To', render: (e) => e.to },
            { key: 'subject', label: 'Subject', render: (e) => e.subject },
            { key: 'body', label: 'Body', render: (e) => e.body },
          ]}
        />
      )}

      <SlidePanel open={panelOpen} title="Sample side panel" onClose={() => setPanelOpen(false)}>
        <p className="text-sm text-crm-muted">Desktop slides from the right; mobile opens as a bottom sheet.</p>
      </SlidePanel>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm action"
        message="Are you sure you want to proceed?"
        onConfirm={() => {
          setConfirmOpen(false);
          setToast('Confirmed');
          setTimeout(() => setToast(null), 2000);
        }}
        onCancel={() => setConfirmOpen(false)}
      />

      <QuietToast message={toast} />
    </div>
  );
}
