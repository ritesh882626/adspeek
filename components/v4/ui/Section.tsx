import React from 'react';

export type SectionBg = 'off' | 'white' | 'dark' | 'blue' | 'ink' | 'lime';

type Props = {
  children: React.ReactNode;
  bg?: SectionBg;
  id?: string;
  className?: string;
  compact?: boolean;
};

const BG_MAP: Record<SectionBg, string> = {
  off: 'bg-v4-off text-v4-ink',
  white: 'bg-white text-v4-ink',
  dark: 'bg-v4-dark text-white',
  blue: 'bg-v4-blue text-white v4-dots',
  ink: 'bg-v4-ink text-white',
  lime: 'bg-v4-lime text-v4-ink',
};

export function Section({
  children,
  bg = 'off',
  id,
  className = '',
  compact = false,
}: Props) {
  const pad = compact
    ? 'py-[48px] md:py-[80px]'
    : 'py-[64px] md:py-[120px]';

  return (
    <section id={id} className={`relative ${BG_MAP[bg]} ${pad} ${className}`}>
      {children}
    </section>
  );
}
