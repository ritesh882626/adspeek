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
      className={`inline-block px-[10px] pt-1 pb-0 leading-[0.92] ${cls} ${className}`}
    >
      {children}
    </span>
  );
}
