import React from 'react';

type Props = {
  children: React.ReactNode;
  active?: boolean;
  tone?: 'onDark' | 'onLight' | 'lime';
  onClick?: () => void;
  className?: string;
};

export function Chip({
  children,
  active = false,
  tone = 'onLight',
  onClick,
  className = '',
}: Props) {
  let styleCls = '';
  if (active) {
    styleCls = 'bg-v4-ink text-white border-v4-ink';
  } else if (tone === 'lime') {
    styleCls = 'bg-v4-lime text-v4-ink border-transparent';
  } else if (tone === 'onDark') {
    styleCls = 'bg-white/10 text-white border-white/20 hover:bg-white/20';
  } else {
    styleCls = 'bg-white text-v4-ink border-v4-line-light hover:border-v4-ink';
  }

  const base = `inline-flex items-center gap-2 rounded-full border px-4 py-2.5 min-h-[44px] md:min-h-0 md:py-1.5 font-ui font-bold text-[12.5px] tracking-[0.02em] transition-colors ${styleCls} ${className}`;

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={base}>
        {children}
      </button>
    );
  }
  return <span className={base}>{children}</span>;
}
