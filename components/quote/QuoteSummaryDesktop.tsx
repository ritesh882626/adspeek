import React from 'react';
import { QuoteLine, QuoteTotals, Currency, formatCurrency, formatDueToStartHint, formatGstLabel, formatINR } from '@/lib/quote/pricing';

export interface ServiceGroupDisplay {
  k: string;
  name: string;
  billing: string;
  adding: boolean;
  lines: QuoteLine[];
}

interface QuoteSummaryDesktopProps {
  isStaff: boolean;
  cartCount: number;
  groups: ServiceGroupDisplay[];
  totals: QuoteTotals;
  currency: Currency;
  firstMilestonePct?: number;
  clientState?: string;
  nextLabel: string;
  nextDisabled: boolean;
  blockMsg: string;
  canBack: boolean;
  backLabel: string;
  onNext: () => void;
  onBack: () => void;
}

export const QuoteSummaryDesktop: React.FC<QuoteSummaryDesktopProps> = ({
  isStaff,
  cartCount,
  groups,
  totals,
  currency,
  firstMilestonePct,
  clientState,
  nextLabel,
  nextDisabled,
  blockMsg,
  canBack,
  backLabel,
  onNext,
  onBack,
}) => {
  const fmt = (n: number) => formatCurrency(n, currency);
  const cartTitle = isStaff ? 'Quote' : 'Your quote';
  const svcCountText = `${cartCount} ${cartCount === 1 ? 'service' : 'services'}`;
  const isForeign = currency !== 'INR';

  return (
    <aside aria-label="Quote summary" className="hidden lg:block w-[340px] flex-none sticky top-[80px]">
      <div className="bg-white border border-[#E3E3E3] rounded-2xl p-5 flex flex-col gap-3.5 shadow-sm">
        {/* Header */}
        <div className="flex justify-between items-baseline">
          <h2 className="m-0 text-lg font-semibold text-[#1A1A1A]">{cartTitle}</h2>
          <span className="text-[13px] text-[#5C5F62]">{svcCountText}</span>
        </div>

        {groups.length === 0 ? (
          <p className="m-0 text-sm text-[#5C5F62]">Add a service to start.</p>
        ) : (
          <div className="flex flex-col gap-3.5 max-h-[320px] overflow-y-auto pr-1">
            {groups.map((g) => (
              <div key={g.k} className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5C5F62]">
                    {g.name}
                  </span>
                  {g.adding && (
                    <span className="text-xs font-semibold text-[#7A3300] bg-[#FFF1D6] px-1.5 py-0.5 rounded">
                      Adding
                    </span>
                  )}
                </div>
                {g.lines.map((l, idx) => (
                  <div key={idx} className="flex justify-between gap-3 text-sm">
                    <span className="text-[#1A1A1A] line-clamp-1">{l.item}</span>
                    <span className="font-medium text-[#1A1A1A] whitespace-nowrap">
                      {l.quote ? 'To quote' : fmt(l.amount) + (l.billing === 'Monthly' ? '/mo' : '')}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        <div className="h-px bg-[#E3E3E3]" />

        {/* Breakdown */}
        <div className="flex flex-col gap-1.5 text-sm">
          <div className="flex justify-between text-[#1A1A1A]">
            <span className="text-[#5C5F62]">One-time</span>
            <span>{fmt(totals.onceRaw)}</span>
          </div>
          <div className="flex justify-between text-[#1A1A1A]">
            <span className="text-[#5C5F62]">Monthly</span>
            <span>{fmt(totals.monthlyRaw)}/mo</span>
          </div>
          <div className="flex justify-between text-[#1A1A1A]">
            <span className="text-[#5C5F62]">Setup (with 1st month)</span>
            <span>{fmt(totals.setupRaw)}</span>
          </div>
          {totals.discount > 0 && (
            <div className="flex justify-between text-[#0C5132] font-medium">
              <span>Discount</span>
              <span>−{totals.discount}%</span>
            </div>
          )}
          <div className="flex justify-between text-[#1A1A1A]">
            <span className="text-[#5C5F62]">
              {totals.gst ? formatGstLabel(totals.gst, clientState) : 'GST'}
            </span>
            <span>{totals.gst ? fmt(totals.gstAmt) : 'Not added'}</span>
          </div>
        </div>

        {/* Due to start highlight box */}
        <div className="bg-[#F6F6F7] rounded-xl p-3.5 flex flex-col gap-0.5">
          <span className="text-[13px] text-[#5C5F62]">Due to start</span>
          <span className="text-2xl font-bold tracking-tight text-[#1A1A1A]">
            {fmt(totals.dueToStart)}
          </span>
          <span className="text-xs text-[#5C5F62]">
            {formatDueToStartHint(firstMilestonePct)}
          </span>
          {isForeign && (
            <span className="text-xs text-[#5C5F62] mt-0.5">
              ≈ {formatINR(totals.dueToStart)}
            </span>
          )}
        </div>

        {/* Block / validation alert message */}
        {nextDisabled && blockMsg && (
          <p role="alert" className="m-0 text-xs text-[#8E1F0B] font-medium">
            {blockMsg}
          </p>
        )}

        {/* Buttons */}
        <button
          type="button"
          onClick={onNext}
          disabled={nextDisabled}
          className={`min-h-[48px] rounded-xl border-0 font-inherit font-semibold transition-colors ${
            nextDisabled
              ? 'bg-[#D2D5D8] text-[#5C5F62] cursor-not-allowed'
              : 'bg-[#1A1A1A] text-white hover:bg-black cursor-pointer shadow-sm'
          }`}
        >
          {nextLabel}
        </button>

        {canBack && (
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] border-0 bg-transparent text-[#5C5F62] hover:text-[#1A1A1A] font-inherit text-sm font-medium cursor-pointer"
          >
            {backLabel}
          </button>
        )}
      </div>
    </aside>
  );
};
