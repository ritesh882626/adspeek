import React from 'react';

type Props = {
  size?: number;
  color?: string;
  className?: string;
};

export function ArrowDiag({ size = 18, color = '#0E0F13', className }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      style={{ display: 'block', flex: 'none' }}
    >
      <path
        d="M5 19 C 9 15, 13 11, 18 6"
        fill="none"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 5.5 H18.5 V15"
        fill="none"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
