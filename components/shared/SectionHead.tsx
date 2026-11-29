import React from 'react';

export interface SectionHeadProps {
  label: string;
  word: string;
  sub?: string;
  description: string;
  tone?: 'light' | 'dark' | 'forest';
  className?: string;
}

export const SectionHead: React.FC<SectionHeadProps> = ({
  label,
  word,
  sub,
  description,
  tone = 'light',
  className = '',
}) => {
  const isDark = tone === 'dark';
  const isForest = tone === 'forest';
  const isDarkTone = isDark || isForest;

  const borderClass = isDarkTone ? 'border-white/10' : 'border-line';
  const labelColor = isForest ? 'text-[#A8C2B6]' : isDark ? 'text-[#9A9F96]' : 'text-muted';
  const headingColor = isDarkTone ? 'text-white' : 'text-ink';
  const subColor = isForest ? 'text-[#A8C2B6]' : isDark ? 'text-[#9A9F96]' : 'text-muted';
  const descColor = isForest ? 'text-[#A8C2B6]' : isDark ? 'text-[#9A9F96]' : 'text-muted';

  return (
    <div
      data-anim="section-head"
      className={`grid grid-cols-1 lg:grid-cols-1 xl:grid-cols-[140px_minmax(0,1fr)_340px] items-start gap-4 lg:gap-8 pb-10 lg:pb-14 border-b ${borderClass} mb-10 lg:mb-16 ${className}`}
    >
      <span className={`lbl font-medium text-[14px] tracking-[-0.01em] ${labelColor}`}>{label}</span>
      <div className="min-w-0">
        <h2
          data-anim="split-chars"
          className={`text-[clamp(64px,11.5vw,168px)] leading-[0.9] tracking-[-0.04em] font-semibold ${headingColor} m-0 break-words`}
        >
          {word}
        </h2>
        {sub && (
          <div className={`serif text-[22px] sm:text-[28px] mt-2.5 font-normal italic ${subColor}`}>
            {sub}
          </div>
        )}
      </div>
      <p className={`text-[15px] sm:text-[16px] leading-[1.5] ${descColor} m-0 xl:pt-6 max-w-[520px]`}>
        {description}
      </p>
    </div>
  );
};

export default SectionHead;
