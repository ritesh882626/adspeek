import React from 'react';

export type SafeIconName =
  | 'scope'
  | 'plan'
  | 'eye'
  | 'gate'
  | 'chat'
  | 'check'
  | 'watch'
  | 'key';

type Props = {
  name: SafeIconName;
  size?: number;
  color?: string;
  className?: string;
};

export function SafeIcon({
  name,
  size = 46,
  color = '#0E0F13',
  className,
}: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={className}
      style={{ display: 'block', flex: 'none' }}
    >
      {name === 'scope' && (
        <>
          <path d="M10 4 H30 L38 12 V42 H10 Z" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M30 4 V12 H38" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 20 H32 M16 27 H32 M16 34 H24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M27 36 C 30 31, 33 40, 37 34" fill="none" stroke="#2540FF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'plan' && (
        <>
          <circle cx="24" cy="24" r="17" fill="none" stroke={color} strokeWidth="2.4" />
          <circle cx="24" cy="24" r="9" fill="#D7FF3A" stroke={color} strokeWidth="2.4" />
          <circle cx="24" cy="24" r="2.5" fill={color} />
          <path d="M24 24 L40 8 M34 8 H40 V14" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'eye' && (
        <>
          <path d="M4 24 C 12 12, 36 12, 44 24 C 36 36, 12 36, 4 24 Z" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="24" cy="24" r="7" fill="#D7FF3A" stroke={color} strokeWidth="2.4" />
        </>
      )}
      {name === 'gate' && (
        <>
          <path d="M8 42 V12 M40 42 V12 M8 16 H40 M8 26 H40" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18 34 L22 38 L30 30" fill="none" stroke="#2540FF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'chat' && (
        <>
          <path d="M6 10 H34 V30 H18 L10 37 V30 H6 Z" fill="#D7FF3A" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24 18 H42 V36 H38 V42 L32 36 H24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'check' && (
        <>
          <path d="M10 6 H38 V42 H10 Z" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 16 L19 19 L24 13 M16 27 L19 30 L24 24" fill="none" stroke="#2540FF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M28 17 H33 M28 28 H33 M16 36 H33" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'watch' && (
        <>
          <circle cx="24" cy="26" r="15" fill="none" stroke={color} strokeWidth="2.4" />
          <path d="M24 18 V26 L30 30" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18 6 H30 M24 6 V11" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M38 12 L41 9" fill="none" stroke="#2540FF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'key' && (
        <>
          <circle cx="16" cy="30" r="9" fill="#D7FF3A" stroke={color} strokeWidth="2.4" />
          <path d="M22 24 L40 6 M34 12 L38 16 M30 16 L33 19" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}
