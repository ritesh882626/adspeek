import React from 'react';
import Link from 'next/link';

export interface BigCardProps {
  title: string;
  role?: string;
  tag?: string;
  imageSrc: string;
  href?: string;
  wide?: boolean;
  className?: string;
  scrollDuration?: string;
}

export const BigCard: React.FC<BigCardProps> = ({
  title,
  role,
  tag,
  imageSrc,
  href,
  wide = false,
  className = '',
  scrollDuration = '16s',
}) => {
  const content = (
    <div
      className={`group block bg-card rounded-[20px] p-2 border border-line transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(17,20,16,0.06)] peek-window ${className}`}
    >
      <div
        className={`relative w-full rounded-[14px] overflow-hidden bg-[#EAEBE5] ${
          wide ? 'aspect-[16/10] sm:aspect-[21/9]' : 'aspect-[16/10]'
        }`}
      >
        <img
          src={imageSrc}
          alt={title}
          loading="lazy"
          className="peek-scroll w-full h-full object-cover object-[50%_0%]"
          style={{ '--peek-duration': scrollDuration } as React.CSSProperties}
        />
        {tag && (
          <span className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm rounded-full px-3 py-1 text-[12px] font-medium text-ink shadow-[0_2px_8px_rgba(0,0,0,0.08)] select-none">
            {tag}
          </span>
        )}
      </div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline gap-1 sm:gap-4 px-2.5 pt-3 pb-2">
        <span className="text-[17px] sm:text-[18px] font-semibold text-ink">{title}</span>
        {role && (
          <span className="text-[13px] text-muted sm:text-right">{role}</span>
        )}
      </div>
    </div>
  );

  if (href) {
    const isExternal = href.startsWith('http');
    if (isExternal) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className="block text-inherit no-underline">
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className="block text-inherit no-underline">
        {content}
      </Link>
    );
  }

  return content;
};

export default BigCard;
