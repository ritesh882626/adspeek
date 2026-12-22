import React from 'react';
import { Spark } from '@/components/icons';

type Props = {
  children: React.ReactNode;
  tone?: 'onDark' | 'onLight' | 'onBlue';
  className?: string;
};

export function Label({ children, tone = 'onLight', className = '' }: Props) {
  const sparkColor = tone === 'onLight' ? '#2540FF' : '#D7FF3A';
  const textColor =
    tone === 'onLight'
      ? 'text-v4-blue'
      : tone === 'onBlue'
        ? 'text-v4-lime'
        : 'text-v4-lime';

  return (
    <div
      className={`inline-flex items-center gap-2.5 font-ui font-bold text-[11px] md:text-[13px] tracking-[0.16em] uppercase ${textColor} ${className}`}
    >
      <Spark size={18} color={sparkColor} />
      <span>{children}</span>
    </div>
  );
}
