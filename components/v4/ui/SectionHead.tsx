import React from 'react';
import { Label } from './Label';

type Props = {
  label?: string;
  heading: React.ReactNode;
  tone?: 'onDark' | 'onLight' | 'onBlue';
  rightSlot?: React.ReactNode;
  className?: string;
};

export function SectionHead({
  label,
  heading,
  tone = 'onLight',
  rightSlot,
  className = '',
}: Props) {
  const textColor = tone === 'onLight' ? 'text-v4-ink' : 'text-white';

  return (
    <div
      className={`flex flex-col desk:flex-row desk:items-end desk:justify-between gap-6 ${className}`}
    >
      <div className="max-w-[780px]">
        {label && (
          <div className="mb-4">
            <Label tone={tone}>{label}</Label>
          </div>
        )}
        <h2
          className={`isolate font-display uppercase text-[42px] tab:text-[64px] desk:text-[88px] leading-[0.98] tracking-[-0.01em] ${textColor}`}
        >
          {heading}
        </h2>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}
