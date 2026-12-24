import React from 'react';

type Props = {
  children: React.ReactNode;
  tone?: 'lime' | 'blue';
  className?: string;
};

export function Highlight({ children, tone = 'lime', className = '' }: Props) {
  const color = tone === 'lime' ? '#D7FF3A' : '#2540FF';
  const textCls = tone === 'lime' ? 'text-v4-ink' : 'text-white';

  return (
    <span
      className={`relative z-0 inline ${textCls} ${className}`}
      style={{
        padding: '0 0.1em',
        margin: '0 -0.04em',
        background: `linear-gradient(${color}, ${color}) 0 78% / 100% 84% no-repeat`,
        WebkitBoxDecorationBreak: 'clone',
        boxDecorationBreak: 'clone',
      }}
    >
      {children}
    </span>
  );
}
