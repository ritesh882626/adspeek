import React from 'react';
import Image from 'next/image';

export interface StoreWindowCardProps {
  name: string;
  category?: string;
  imageSrc: string;
  href?: string;
  className?: string;
}

export const StoreWindowCard: React.FC<StoreWindowCardProps> = ({
  name,
  category,
  imageSrc,
  href,
  className = '',
}) => {
  const CardWrapper = href ? 'a' : 'div';
  const wrapperProps = href
    ? {
        href,
        target: '_blank',
        rel: 'noopener noreferrer',
      }
    : {};

  return (
    <CardWrapper
      {...wrapperProps}
      data-cursor="view"
      className={`group block bg-card rounded-[16px] p-2 border border-line transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(17,20,16,0.06)] ${className}`}
    >
      <div className="flex justify-between items-center px-2.5 pt-1.5 pb-2 text-[13px]">
        <span className="relative inline-block font-medium text-ink truncate">
          <span className="relative z-10">{name}</span>
          {category && <span className="font-normal text-muted ml-1.5">/ {category}</span>}
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 w-full h-[1.5px] bg-ink scale-x-0 origin-left transition-transform duration-300 ease-out group-hover:scale-x-100"
          />
        </span>
        <span className="flex items-center gap-1.5 flex-shrink-0" aria-hidden="true">
          <i className="w-[7px] h-[7px] rounded-full bg-[#DADBD4] transition-colors duration-200 group-hover:bg-[#FF5F56]" />
          <i className="w-[7px] h-[7px] rounded-full bg-[#DADBD4] transition-colors duration-200 group-hover:bg-[#FFBD2E]" />
          <i className="w-[7px] h-[7px] rounded-full bg-[#DADBD4] transition-colors duration-200 group-hover:bg-[#27C93F]" />
        </span>
      </div>
      <div className="relative aspect-[16/10] rounded-[10px] overflow-hidden bg-[#EAEBE5]">
        <Image
          src={imageSrc}
          alt={`${name} storefront`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
          className="work-cover w-full h-full object-cover object-top"
        />
      </div>
    </CardWrapper>
  );
};

export default StoreWindowCard;
