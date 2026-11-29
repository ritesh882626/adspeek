import React from 'react';
import Image from 'next/image';

export interface BigCardProps {
  title: string;
  role?: string;
  tag?: string;
  imageSrc: string;
  href?: string;
  wide?: boolean;
  className?: string;
}

export const BigCard: React.FC<BigCardProps> = ({
  title,
  role,
  tag,
  imageSrc,
  href,
  wide = false,
  className = '',
}) => {
  const content = (
    <div
      data-cursor="view"
      className={`group block bg-card rounded-[20px] p-2 border border-line transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(17,20,16,0.06)] ${className}`}
    >
      <div
        className={`relative w-full rounded-[14px] overflow-hidden bg-[#EAEBE5] ${
          wide ? 'aspect-[16/10] sm:aspect-[21/9]' : 'aspect-[16/10]'
        }`}
      >
        <Image
          src={imageSrc}
          alt={`${title} storefront`}
          fill
          sizes={wide ? '(max-width: 1024px) 100vw, 920px' : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 460px'}
          className="work-cover w-full h-full object-cover object-top"
        />
        {tag && (
          <span className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm rounded-full px-3 py-1 text-[12px] font-medium text-ink shadow-[0_2px_8px_rgba(0,0,0,0.08)] select-none">
            {tag}
          </span>
        )}
      </div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline gap-1 sm:gap-4 px-2.5 pt-3 pb-2">
        <span className="relative inline-block text-[17px] sm:text-[18px] font-semibold text-ink">
          <span className="relative z-10">{title}</span>
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 w-full h-[1.5px] bg-ink scale-x-0 origin-left transition-transform duration-300 ease-out group-hover:scale-x-100"
          />
        </span>
        {role && <span className="text-[13px] text-muted sm:text-right">{role}</span>}
      </div>
    </div>
  );

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="block text-inherit no-underline"
      >
        {content}
      </a>
    );
  }

  return content;
};

export default BigCard;
