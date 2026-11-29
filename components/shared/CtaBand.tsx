import React from 'react';
import Button from './Button';

export interface CtaBandProps {
  label?: string;
  heading?: React.ReactNode;
  description?: string;
  primaryButtonText?: string;
  primaryButtonHref?: string;
  secondaryButtonText?: string;
  secondaryButtonHref?: string;
  className?: string;
}

export const CtaBand: React.FC<CtaBandProps> = ({
  label = '(Start a project)',
  heading = (
    <>
      Ready for a store that <em className="italic">sells?</em>
    </>
  ),
  description = "Tell us about your brand, catalogue size and timeline. We'll reply within 12 hours with an estimate and next steps.",
  primaryButtonText = 'Start a project',
  primaryButtonHref = '/contact',
  secondaryButtonText = 'WhatsApp us',
  secondaryButtonHref = 'https://wa.me/918796279223',
  className = '',
}) => {
  return (
    <section className={`py-16 sm:py-20 lg:py-24 ${className}`}>
      <div className="wrap">
        <div className="relative bg-night text-white rounded-[22px] sm:rounded-[28px] px-5 sm:px-8 lg:px-12 py-10 sm:py-14 lg:py-[72px] text-center overflow-hidden">
          <div className="lbl text-[#9A9F96] mb-3 text-[14px] font-medium tracking-[-0.01em]">
            {label}
          </div>
          <h2 data-anim="split-lines" className="serif text-[52px] sm:text-[72px] lg:text-[96px] leading-[0.95] tracking-[-0.04em] font-normal my-5 max-w-[900px] mx-auto text-white">
            {heading}
          </h2>
          <p className="text-[15px] sm:text-[16px] leading-[1.5] text-[#9A9F96] max-w-[540px] mx-auto mb-9">
            {description}
          </p>
          <div data-anim="stagger" className="flex justify-center items-center gap-3 flex-wrap">
            <Button href={primaryButtonHref} variant="light">
              {primaryButtonText}
            </Button>
            {secondaryButtonText && (
              <Button
                href={secondaryButtonHref}
                variant="ghost"
                target={secondaryButtonHref.startsWith('http') ? '_blank' : undefined}
                rel={secondaryButtonHref.startsWith('http') ? 'noopener noreferrer' : undefined}
              >
                {secondaryButtonText}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CtaBand;
