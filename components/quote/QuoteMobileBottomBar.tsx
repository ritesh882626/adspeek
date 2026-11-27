import React from 'react';
import { Currency, formatCurrency } from '@/lib/quote/pricing';

interface QuoteMobileBottomBarProps {
  cartCount: number;
  dueToStart: number;
  currency: Currency;
  nextLabel: string;
  nextDisabled: boolean;
  blockMsg: string;
  canBack: boolean;
  onNext: () => void;
  onBack: () => void;
}

export const QuoteMobileBottomBar: React.FC<QuoteMobileBottomBarProps> = ({
  cartCount,
  dueToStart,
  currency,
  nextLabel,
  nextDisabled,
  blockMsg,
  canBack,
  onNext,
  onBack,
}) => {
  const svcCountText = `${cartCount} ${cartCount === 1 ? 'service' : 'services'}`;
  const formattedDue = formatCurrency(dueToStart, currency);

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E3E3E3] p-3 sm:px-4 sm:py-3.5 flex flex-col gap-2.5 shadow-lg">
      <div className="flex justify-between items-baseline gap-2">
        <span className="text-xs sm:text-[13px] text-[#5C5F62]">
          {svcCountText} · due to start
        </span>
        <span className="text-lg sm:text-xl font-bold text-[#1A1A1A]">
          {formattedDue}
        </span>
      </div>

      {nextDisabled && blockMsg && (
        <p role="alert" className="m-0 text-xs text-[#8E1F0B] font-medium">
          {blockMsg}
        </p>
      )}

      <div className="flex gap-2">
        {canBack && (
          <button
            type="button"
            onClick={onBack}
            className="min-h-[48px] px-4 rounded-xl border border-[#E3E3E3] bg-white text-[#1A1A1A] font-semibold text-sm cursor-pointer hover:bg-gray-50 flex-none"
          >
            Back
          </button>
        )}
        <button
          type="button"
          onClick={onNext}
          disabled={nextDisabled}
          className={`flex-1 min-h-[48px] rounded-xl border-0 font-semibold text-sm transition-colors ${
            nextDisabled
              ? 'bg-[#D2D5D8] text-[#5C5F62] cursor-not-allowed'
              : 'bg-[#1A1A1A] text-white hover:bg-black cursor-pointer'
          }`}
        >
          {nextLabel}
        </button>
      </div>
    </div>
  );
};
