import React from 'react';
import Image from 'next/image';

export interface StoreWindowCardProps {
  name: string;
  category?: string;
  imageSrc: string;
  href?: string;
  className?: string;
  scrollDuration?: string;
}

export const StoreWindowCard: React.FC<StoreWindowCardProps> = ({
  name,
  category,
  imageSrc,
  href,
  className = '',
  scrollDuration = '16s',
}) => {
  const CardWrapper = href ? 'a' : 'div';
  const wrapperProps = href
    ? {
        href,
        target: href.startsWith('http') ? '_blank' : undefined,
        rel: href.startsWith('http') ? 'noopener noreferrer' : undefined,
      }
    : {};

  return (
    <CardWrapper
      {...wrapperProps}
      className={`group block bg-card rounded-[16px] p-2 border border-line transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(17,20,16,0.06)] peek-window ${className}`}
    >
      <div className="flex justify-between items-center px-2.5 pt-1.5 pb-2 text-[13px]">
        <span className="font-medium text-ink truncate">
          {name}
          {category && <span className="font-normal text-muted ml-1.5">/ {category}</span>}
        </span>
        <span className="flex items-center gap-1.5 flex-shrink-0" aria-hidden="true">
          <i className="w-[7px] h-[7px] rounded-full bg-[#DADBD4] transition-colors duration-200 group-hover:bg-[#FF5F56]" />
          <i className="w-[7px] h-[7px] rounded-full bg-[#DADBD4] transition-colors duration-200 group-hover:bg-[#FFBD2E]" />
          <i className="w-[7px] h-[7px] rounded-full bg-[#DADBD4] transition-colors duration-200 group-hover:bg-[#27C93F]" />
        </span>
      </div>
      <div className="relative aspect-[16/11] rounded-[10px] overflow-hidden bg-[#EAEBE5]">
        <img
          src={imageSrc}
          alt={name}
          loading="lazy"
          className="peek-scroll w-full h-full object-cover object-[50%_0%]"
          style={{ '--peek-duration': scrollDuration } as React.CSSProperties}
        />
      </div>
    </CardWrapper>
  );
};

export default StoreWindowCard;
