import React from 'react';

export interface SectionHeadProps {
  label: string;
  word: string;
  sub?: string;
  description: string;
  className?: string;
}

export const SectionHead: React.FC<SectionHeadProps> = ({
  label,
  word,
  sub,
  description,
  className = '',
}) => {
  return (
    <div
      className={`grid grid-cols-1 lg:grid-cols-[140px_1fr_340px] items-start gap-4 lg:gap-8 pb-10 lg:pb-14 border-b border-line mb-10 lg:mb-16 ${className}`}
    >
      <span className="lbl text-muted font-medium text-[14px] tracking-[-0.01em]">{label}</span>
      <div>
        <h2 className="text-[64px] sm:text-[120px] lg:text-[168px] leading-[0.86] tracking-[-0.065em] font-semibold text-ink m-0">
          {word}
        </h2>
        {sub && (
          <div className="serif text-[22px] sm:text-[28px] mt-2.5 text-muted font-normal italic">
            {sub}
          </div>
        )}
      </div>
      <p className="text-[15px] sm:text-[16px] leading-[1.5] text-muted m-0 lg:pt-6 max-w-[520px]">
        {description}
      </p>
    </div>
  );
};

export default SectionHead;
