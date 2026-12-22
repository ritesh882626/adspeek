import React from 'react';

type Props = {
  size?: number;
  color?: string;
  className?: string;
};

export function Spark({ size = 30, color = '#D7FF3A', className }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={className}
      style={{ display: 'block', flex: 'none' }}
    >
      <path
        d="M20 2 C 21.5 13, 27 18.5, 38 20 C 27 21.5, 22 26, 20.6 34 L 17 38 C 17.5 30, 13 22, 2 20 C 13 18.5, 18.5 13, 20 2 Z"
        fill={color}
      />
    </svg>
  );
}
