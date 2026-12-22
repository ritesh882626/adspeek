import React from 'react';

type Props = {
  size?: number;
  color?: string;
  className?: string;
};

export function Star({ size = 18, color = '#D7FF3A', className }: Props) {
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
        d="M12 2 L14.8 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.2 8.6 Z"
        fill={color}
      />
    </svg>
  );
}
