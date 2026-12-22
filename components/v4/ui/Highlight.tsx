import React from 'react';

type Props = {
  children: React.ReactNode;
  tone?: 'lime' | 'blue';
  className?: string;
};

export function Highlight({ children, tone = 'lime', className = '' }: Props) {
  const cls =
    tone === 'lime'
      ? 'bg-v4-lime text-v4-ink'
      : 'bg-v4-blue text-white';

  return (
    <span
      className={`relative z-0 inline px-[0.14em] -mx-[0.14em] leading-[0.92] [box-decoration-break:clone] ${cls} ${className}`}
    >
      {children}
    </span>
  );
}
