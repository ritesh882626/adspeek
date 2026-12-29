'use client';

import React from 'react';
import { Currency, formatCurrency } from '@/lib/quote/pricing';
import {
  computePaymentSchedule,
  type WorkspaceOptions,
  type WorkspacePaymentRow,
} from '@/lib/quote/workspace';

interface Props {
  total: number;
  currency: Currency;
  options: WorkspaceOptions;
  isUpgrade: boolean;
  selectedPlan: string;
  customMode: boolean;
  customPayments: WorkspacePaymentRow[];
  workingDays: number;
  extraDays: number;
  clientRequest: string;
  onSelectPlan: (planName: string, isCustom: boolean) => void;
  onChangeCustomPayments: (rows: WorkspacePaymentRow[]) => void;
  onChangeWorkingDays: (days: number) => void;
  onChangeExtraDays: (days: number) => void;
  onChangeClientRequest: (text: string) => void;
  onBack: () => void;
  onSubmit: () => void;
  submitting: boolean;
  submitBlocked: boolean;
}

export const QuoteTermsScreen: React.FC<Props> = ({
  total,
  currency,
  options,
  isUpgrade,
  selectedPlan,
  customMode,
  customPayments,
  workingDays,
  extraDays,
  clientRequest,
  onSelectPlan,
  onChangeCustomPayments,
  onChangeWorkingDays,
  onChangeExtraDays,
  onChangeClientRequest,
  onBack,
  onSubmit,
  submitting,
  submitBlocked,
}) => {
  const activePreset = options.plans.find((p) => p.name === selectedPlan);
  const rowsForCalc = customMode ? customPayments : activePreset?.payments || [];
  const schedule = computePaymentSchedule(total, rowsForCalc);

  const updateRow = (idx: number, patch: Partial<WorkspacePaymentRow>) => {
    const next = customPayments.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    onChangeCustomPayments(next);
  };

  const addRow = () => {
    if (customPayments.length >= 6) return;
    onChangeCustomPayments([
      ...customPayments,
      {
        payment: `Milestone ${customPayments.length + 1}`,
        share: 0,
        amount: 0,
        when: options.when[0] || 'Before launch',
        waits: 'Yes',
      },
    ]);
  };

  const removeRow = (idx: number) => {
    if (customPayments.length <= 1) return;
    onChangeCustomPayments(customPayments.filter((_, i) => i !== idx));
  };

  const cannotSend = submitting || submitBlocked || (customMode && !schedule.isValid);

  return (
    <div className="max-w-[820px] mx-auto flex flex-col gap-6">
      <div className="bg-white border border-[#E3E3E3] rounded-2xl p-6 flex flex-col gap-5">
        <div>
          <h2 className="text-lg font-bold text-[#1A1A1A] m-0 mb-1">Payment plan</h2>
          <p className="text-xs text-[#5C5F62] m-0">
            Total to allocate: <strong>{formatCurrency(total, currency)}</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {options.plans.map((p) => {
            const active = !customMode && selectedPlan === p.name;
            return (
              <button
                key={p.name}
                type="button"
                onClick={() => onSelectPlan(p.name, false)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold border cursor-pointer ${
                  active
                    ? 'bg-[#008060] border-[#008060] text-white'
                    : 'bg-white border-[#D4D4D4] text-[#1A1A1A]'
                }`}
              >
                {p.name}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onSelectPlan('Custom', true)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border cursor-pointer ${
              customMode
                ? 'bg-[#008060] border-[#008060] text-white'
                : 'bg-white border-[#D4D4D4] text-[#1A1A1A]'
            }`}
          >
            Custom
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            {
              label: '1 payment',
              rows: [{ payment: 'Full advance', share: 100, amount: 0, when: 'On signing', waits: 'Yes' as const }],
            },
            {
              label: '2 parts',
              rows: [
                { payment: 'To start', share: 50, amount: 0, when: 'On signing', waits: 'Yes' as const },
                { payment: 'Before transfer', share: 50, amount: 0, when: 'Before transfer', waits: 'Yes' as const },
              ],
            },
            {
              label: '3 parts',
              rows: [
                { payment: 'To start', share: 25, amount: 0, when: 'On signing', waits: 'Yes' as const },
                { payment: 'Design approved', share: 50, amount: 0, when: 'Design approved', waits: 'Yes' as const },
                { payment: 'Before transfer', share: 25, amount: 0, when: 'Before transfer', waits: 'Yes' as const },
              ],
            },
          ].map((quick) => (
            <button
              key={quick.label}
              type="button"
              onClick={() => {
                onSelectPlan('Custom', true);
                onChangeCustomPayments(quick.rows);
              }}
              className="px-3 py-1 rounded-lg border border-[#E3E3E3] bg-[#F6F6F7] hover:bg-white text-xs font-medium text-[#1A1A1A] cursor-pointer"
            >
              Quick: {quick.label}
            </button>
          ))}
        </div>

        {!customMode && activePreset && (
          <div className="bg-[#F6F6F7] rounded-xl p-4 flex flex-col gap-2">
            {activePreset.payments.map((r, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span>
                  <strong>{r.payment}</strong> ({r.when}) ·{' '}
                  <span className="text-[#5C5F62]">
                    {r.waits === 'Yes' ? 'Work waits' : 'Continuous'}
                  </span>
                </span>
                <span className="font-semibold">
                  {formatCurrency(schedule.computedAmounts[i] ?? 0, currency)}
                </span>
              </div>
            ))}
          </div>
        )}

        {customMode && (
          <div className="flex flex-col gap-3">
            {customPayments.map((r, i) => {
              const isFixed = r.amount > 0;
              return (
                <div
                  key={i}
                  className="bg-[#F6F6F7] border border-[#E3E3E3] rounded-xl p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                >
                  <input
                    type="text"
                    value={r.payment}
                    onChange={(e) => updateRow(i, { payment: e.target.value })}
                    placeholder="Payment name"
                    className="sm:col-span-3 h-10 rounded-lg border border-[#D4D4D4] bg-white px-3 text-sm"
                  />

                  <div className="sm:col-span-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateRow(i, isFixed ? { amount: 0, share: 50 } : { share: 0, amount: 1000 })}
                      className="h-10 px-2.5 rounded-lg border border-[#D4D4D4] bg-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      {isFixed ? '₹' : '%'}
                    </button>
                    <input
                      type="number"
                      min={0}
                      value={isFixed ? r.amount : r.share}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        updateRow(i, isFixed ? { amount: val, share: 0 } : { share: val, amount: 0 });
                      }}
                      className="w-full h-10 rounded-lg border border-[#D4D4D4] bg-white px-2.5 text-sm"
                    />
                  </div>

                  <select
                    value={r.when}
                    onChange={(e) => updateRow(i, { when: e.target.value })}
                    className="sm:col-span-3 h-10 rounded-lg border border-[#D4D4D4] bg-white px-2.5 text-sm"
                  >
                    {Array.from(new Set([...(options.when || []), r.when])).map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>

                  <label className="sm:col-span-2 inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={r.waits === 'Yes'}
                      onChange={(e) => updateRow(i, { waits: e.target.checked ? 'Yes' : 'No' })}
                    />
                    <span>Work waits</span>
                  </label>

                  <div className="sm:col-span-1 flex items-center justify-between sm:justify-end gap-2">
                    <span className="text-xs font-bold text-[#1A1A1A]">
                      {formatCurrency(schedule.computedAmounts[i] ?? 0, currency)}
                    </span>
                    {customPayments.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeRow(i)}
                        aria-label="Remove row"
                        className="text-xs text-red-600 font-bold cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            <div className="flex items-center justify-between pt-1">
              {customPayments.length < 6 ? (
                <button
                  type="button"
                  onClick={addRow}
                  className="text-sm font-semibold text-[#008060] hover:underline cursor-pointer"
                >
                  + Add payment row
                </button>
              ) : (
                <span />
              )}
              <span className="text-xs text-[#5C5F62]">
                Allocated: {formatCurrency(schedule.totalAllocated, currency)}
              </span>
            </div>

            {!schedule.isValid && schedule.error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700">
                {schedule.error}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Working days / Extra days + Client request */}
      <div className="bg-white border border-[#E3E3E3] rounded-2xl p-6 flex flex-col gap-5">
        <div>
          <label className="block text-sm font-bold text-[#1A1A1A] mb-1.5">
            {isUpgrade ? 'Extra days' : 'Working days'}
          </label>
          <input
            type="number"
            min={isUpgrade ? 0 : 1}
            max={365}
            value={isUpgrade ? extraDays : workingDays}
            onChange={(e) => {
              const v = Math.max(0, Math.round(Number(e.target.value) || 0));
              if (isUpgrade) onChangeExtraDays(v);
              else onChangeWorkingDays(v);
            }}
            className="w-40 h-11 rounded-xl border border-[#D4D4D4] bg-white px-3.5 text-sm font-semibold"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-[#1A1A1A] mb-1">
            What the client asked for
          </label>
          <p className="text-xs text-[#5C5F62] m-0 mb-2">
            The client sees this in the proposal.
          </p>
          <textarea
            rows={3}
            maxLength={400}
            value={clientRequest}
            onChange={(e) => onChangeClientRequest(e.target.value)}
            placeholder="Summary of goals, key features, or expectations..."
            className="w-full rounded-xl border border-[#D4D4D4] bg-white p-3 text-sm"
          />
          <div className="text-right text-[11px] text-[#5C5F62] mt-1">
            {clientRequest.length} / 400
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="h-12 px-5 rounded-xl border border-[#D4D4D4] bg-white text-sm font-semibold text-[#1A1A1A] cursor-pointer"
        >
          ← Back to Fine-tune price
        </button>

        <button
          type="button"
          disabled={cannotSend}
          onClick={onSubmit}
          className="h-12 px-6 rounded-xl bg-[#008060] text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
        >
          {submitting ? 'Sending quote…' : 'Send quote'}
        </button>
      </div>
    </div>
  );
};
