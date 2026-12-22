import React from 'react';

export type ToolIconName =
  | 'bag'
  | 'loop'
  | 'search'
  | 'chart'
  | 'server'
  | 'chat'
  | 'react'
  | 'mail';

type Props = {
  name: ToolIconName;
  size?: number;
  color?: string;
  className?: string;
};

export function ToolIcon({
  name,
  size = 44,
  color = '#D7FF3A',
  className,
}: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      aria-hidden="true"
      className={className}
      style={{ display: 'block', flex: 'none' }}
    >
      {name === 'bag' && (
        <>
          <path d="M10 16 H34 L32 38 H12 Z" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 16 C 16 6, 28 6, 28 16" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17 26 C 20 30, 24 30, 27 26" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'loop' && (
        <path d="M8 22 C 8 12, 20 12, 22 22 C 24 32, 36 32, 36 22 C 36 12, 24 12, 22 22 C 20 32, 8 32, 8 22 Z" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {name === 'search' && (
        <>
          <circle cx="18" cy="18" r="10" fill="none" stroke={color} strokeWidth="2.4" />
          <path d="M26 26 L36 36" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13 20 L17 15 L20 19 L24 14" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'chart' && (
        <>
          <path d="M6 36 H38" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10 36 V24 M18 36 V14 M26 36 V20 M34 36 V8" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'server' && (
        <>
          <path d="M8 8 H36 V18 H8 Z M8 22 H36 V32 H8 Z" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="14" cy="13" r="1.8" fill={color} />
          <circle cx="14" cy="27" r="1.8" fill={color} />
          <path d="M22 38 H30 M26 32 V38" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'chat' && (
        <>
          <path d="M6 10 H38 V30 H18 L10 38 V30 H6 Z" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13 20 H31 M13 25 H24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'react' && (
        <>
          <ellipse cx="22" cy="22" rx="16" ry="6.5" fill="none" stroke={color} strokeWidth="2.2" />
          <ellipse cx="22" cy="22" rx="16" ry="6.5" fill="none" stroke={color} strokeWidth="2.2" transform="rotate(60 22 22)" />
          <ellipse cx="22" cy="22" rx="16" ry="6.5" fill="none" stroke={color} strokeWidth="2.2" transform="rotate(120 22 22)" />
          <circle cx="22" cy="22" r="3" fill={color} />
        </>
      )}
      {name === 'mail' && (
        <>
          <path d="M6 10 H38 V34 H6 Z" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 12 L22 24 L38 12" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M28 6 L32 2 M34 8 L40 6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}
