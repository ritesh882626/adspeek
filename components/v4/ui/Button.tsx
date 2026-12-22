'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowDiag } from '@/components/icons';

export type ButtonVariant =
  | 'lime'
  | 'ink'
  | 'blue'
  | 'outlineLight'
  | 'outlineDark';

type Props = {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: ButtonVariant;
  size?: 'md' | 'lg';
  external?: boolean;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  lime: 'bg-v4-lime text-v4-ink border-transparent',
  ink: 'bg-v4-ink text-white border-transparent',
  blue: 'bg-v4-blue text-white border-transparent',
  outlineLight: 'bg-transparent text-white border-2 border-white/40 hover:border-white',
  outlineDark: 'bg-transparent text-v4-ink border-2 border-v4-ink',
};

const CIRCLE_CLASSES: Record<ButtonVariant, string> = {
  lime: 'bg-v4-ink',
  ink: 'bg-v4-lime',
  blue: 'bg-v4-lime',
  outlineLight: 'bg-white/15',
  outlineDark: 'bg-v4-ink',
};

const ARROW_COLORS: Record<ButtonVariant, string> = {
  lime: '#D7FF3A',
  ink: '#0E0F13',
  blue: '#0E0F13',
  outlineLight: '#FFFFFF',
  outlineDark: '#D7FF3A',
};

export function Button({
  children,
  href,
  onClick,
  type = 'button',
  variant = 'lime',
  size = 'lg',
  external = false,
  disabled = false,
  className = '',
  ariaLabel,
}: Props) {
  const heightCls =
    size === 'md'
      ? 'h-12 pl-5 pr-1.5 text-[14px] gap-3'
      : 'h-[56px] sm:h-[60px] pl-6 pr-2 text-[15px] gap-4';

  const circleCls = size === 'md' ? 'w-9 h-9' : 'w-10 h-10 sm:w-[44px] sm:h-[44px]';

  const baseCls = [
    'v4-btn inline-flex items-center justify-between rounded-full font-ui font-extrabold tracking-[-0.01em] whitespace-nowrap select-none transition-all',
    heightCls,
    VARIANT_CLASSES[variant],
    disabled ? 'opacity-50 pointer-events-none' : 'cursor-pointer',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const inner = (
    <>
      <span>{children}</span>
      <span
        className={`v4-ar rounded-full grid place-items-center shrink-0 ${circleCls} ${CIRCLE_CLASSES[variant]}`}
      >
        <ArrowDiag size={size === 'md' ? 16 : 18} color={ARROW_COLORS[variant]} />
      </span>
    </>
  );

  if (href) {
    if (external || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) {
      return (
        <a
          href={href}
          target={href.startsWith('http') ? '_blank' : undefined}
          rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
          onClick={onClick}
          aria-label={ariaLabel}
          className={baseCls}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} onClick={onClick} aria-label={ariaLabel} className={baseCls}>
        {inner}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={baseCls}
    >
      {inner}
    </button>
  );
}
