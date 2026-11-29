import React from 'react';
import Link from 'next/link';

export type ButtonVariant = 'dark' | 'light' | 'ghost' | 'plain';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  href?: string;
  variant?: ButtonVariant;
  target?: string;
  rel?: string;
  children: React.ReactNode;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  href,
  variant = 'dark',
  target,
  rel,
  children,
  className = '',
  type = 'button',
  ...props
}) => {
  const baseClasses =
    'inline-flex items-center gap-2.5 min-h-[46px] rounded-full text-[15px] font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer select-none';

  let variantClasses = '';
  let showDot = true;

  if (variant === 'dark') {
    variantClasses = 'bg-ink text-white pl-5 pr-2 hover:bg-[#1f241d]';
    showDot = true;
  } else if (variant === 'light') {
    variantClasses = 'bg-white text-ink pl-5 pr-2 hover:bg-[#f0f0eb]';
    showDot = true;
  } else if (variant === 'ghost') {
    variantClasses = 'bg-transparent text-white border border-white/40 px-5 hover:border-white hover:bg-white/5';
    showDot = false;
  } else if (variant === 'plain') {
    variantClasses = 'bg-ink text-white px-[22px] hover:bg-[#1f241d]';
    showDot = false;
  }

  const combinedClasses = `${baseClasses} ${variantClasses} ${className}`.trim();

  const content = (
    <>
      <span>{children}</span>
      {showDot && (
        <i
          aria-hidden="true"
          className="relative block w-[30px] h-[30px] rounded-full bg-accent flex-shrink-0"
        >
          <span className="absolute inset-[11px] rounded-full bg-ink" />
        </i>
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} target={target} rel={rel} className={combinedClasses}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} className={combinedClasses} {...props}>
      {content}
    </button>
  );
};

export default Button;
