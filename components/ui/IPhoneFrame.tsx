import React from 'react';
import Image from 'next/image';

interface IPhoneFrameProps {
  children: React.ReactNode;
  className?: string;
  alt?: string;
}

/**
 * Renders the real iPhone mockup frame (/mockups/iphone-frame.png).
 * Screen slot sits at left 8.5%, top 4.31%, width 83%, height 91.37%,
 * with border-radius ≈ 11.7% of frame width per BUILD-SPEC §3.1.
 */
export function IPhoneFrame({
  children,
  className = '',
  alt = 'iPhone mockup frame',
}: IPhoneFrameProps) {
  return (
    <div className={`relative w-full select-none ${className}`} style={{ aspectRatio: '440 / 880' }}>
      <div
        className="absolute overflow-hidden bg-brand-navy"
        style={{
          left: '8.5%',
          top: '4.31%',
          width: '83%',
          height: '91.37%',
          borderRadius: '11.7%',
        }}
      >
        {children}
      </div>
      <Image
        src="/mockups/iphone-frame.png"
        alt={alt}
        fill
        sizes="(max-width: 768px) 220px, 320px"
        className="pointer-events-none relative z-10 object-contain"
        draggable={false}
      />
    </div>
  );
}

export default IPhoneFrame;
