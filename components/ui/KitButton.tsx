import React from 'react';
import Link from 'next/link';

export interface KitButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'lime' | 'navy' | 'outline-white' | 'outline-navy';
  withCircleArrow?: boolean;
  withLimeDot?: boolean;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function KitButton({
  children,
  href,
  onClick,
  type = 'button',
  variant = 'lime',
  withCircleArrow = false,
  withLimeDot = false,
  disabled = false,
  className = '',
  ariaLabel,
}: KitButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-3 rounded-pill font-display font-bold text-[15px] sm:text-[16px] min-h-[46px] transition-transform duration-200 active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed';

  const variants: Record<NonNullable<KitButtonProps['variant']>, string> = {
    lime: 'bg-brand-lime text-brand-navy border-2 border-brand-navy shadow-hard-md hover:-translate-y-0.5',
    navy: 'bg-brand-navy text-white border-2 border-brand-navy hover:bg-brand-navy-800',
    'outline-white': 'bg-transparent text-white border-2 border-white hover:bg-white/10',
    'outline-navy': 'bg-white text-brand-navy border-2 border-brand-navy shadow-hard-sm hover:-translate-y-0.5',
  };

  const pad = withCircleArrow ? 'pl-6 pr-2 py-1.5' : 'px-6 py-2.5';
  const cls = `${base} ${variants[variant]} ${pad} ${className}`;

  const content = (
    <>
      <span>{children}</span>
      {withCircleArrow && (
        <span
          className="w-9 h-9 rounded-full bg-brand-navy grid place-items-center shrink-0"
          aria-hidden="true"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#D7F75B"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7 17L17 7M9 7h8v8" />
          </svg>
        </span>
      )}
      {withLimeDot && (
        <span
          className="w-2 h-2 rounded-full bg-brand-lime shrink-0"
          aria-hidden="true"
        />
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={cls} aria-label={ariaLabel}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cls}
      aria-label={ariaLabel}
    >
      {content}
    </button>
  );
}

export default KitButton;
