import React from 'react';

export type ServiceIconName = 'store' | 'app' | 'ads' | 'auto';

type Props = {
  name: ServiceIconName;
  size?: number;
  color?: string;
  accent?: string;
  className?: string;
};

export function ServiceIcon({
  name,
  size = 50,
  color = '#FFFFFF',
  accent = '#D7FF3A',
  className,
}: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      aria-hidden="true"
      className={className}
      style={{ display: 'block', flex: 'none', overflow: 'visible' }}
    >
      {name === 'store' && (
        <>
          <path d="M8 22 L12 10 H44 L48 22" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8 22 C 8 27, 16 27, 16 22 C 16 27, 24 27, 24 22 C 24 27, 32 27, 32 22 C 32 27, 40 27, 40 22 C 40 27, 48 27, 48 22" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11 27 V46 H45 V27" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22 46 V34 H34 V46" fill={accent} stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'app' && (
        <>
          <path d="M17 6 H39 C 41 6, 42 7, 42 9 V47 C 42 49, 41 50, 39 50 H17 C 15 50, 14 49, 14 47 V9 C 14 7, 15 6, 17 6 Z" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M19 14 H37 V26 H19 Z" fill={accent} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M19 32 H37 M19 38 H30" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M25 45 H31" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M46 12 L52 8 M47 20 H53" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'ads' && (
        <>
          <path d="M8 24 L36 12 V44 L8 32 Z" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8 24 V32" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 34 L18 46 H25 L22 36" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M42 20 C 46 23, 46 33, 42 36" fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M47 15 C 54 21, 54 35, 47 41" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'auto' && (
        <>
          <circle cx="16" cy="16" r="8" fill={accent} stroke={color} strokeWidth="2.4" />
          <path d="M34 34 H50 V50 H34 Z" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24 16 H36 C 40 16, 42 18, 42 22 V34" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="3 4" />
          <path d="M38 30 L42 34 L46 30" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8 38 L14 44 L24 32" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}
