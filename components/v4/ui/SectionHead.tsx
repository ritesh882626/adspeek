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
      className={`flex flex-col md:flex-row md:items-end md:justify-between gap-6 ${className}`}
    >
      <div className="max-w-[780px]">
        {label && (
          <div className="mb-4">
            <Label tone={tone}>{label}</Label>
          </div>
        )}
        <h2
          className={`font-display uppercase text-[42px] md:text-[88px] leading-[0.95] tracking-[-0.01em] ${textColor}`}
        >
          {heading}
        </h2>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}
