import React from 'react';
import Image from 'next/image';

export type CollagePhoto = {
  src: string;
  alt: string;
};

type Props = {
  photos: [CollagePhoto, CollagePhoto, CollagePhoto];
  badgeText?: string;
  className?: string;
};

export function PhotoCollage({
  photos,
  badgeText = 'SHOPIFY • APPS • ADS • AUTOMATION • ',
  className = '',
}: Props) {
  return (
    <div className={`relative w-full max-w-[520px] h-[360px] sm:h-[420px] mx-auto ${className}`}>
      <div
        data-clip
        className="absolute left-0 top-6 w-[54%] aspect-[4/5] rounded-[22px] overflow-hidden border-[6px] border-white shadow-soft -rotate-6 bg-v4-card"
      >
        <Image
          src={photos[0].src}
          alt={photos[0].alt}
          fill
          sizes="(max-width: 768px) 50vw, 260px"
          className="object-cover"
        />
      </div>

      <div
        data-clip
        className="absolute right-0 top-0 w-[52%] aspect-[4/5] rounded-[22px] overflow-hidden border-[6px] border-white shadow-soft rotate-6 bg-v4-card"
      >
        <Image
          src={photos[1].src}
          alt={photos[1].alt}
          fill
          sizes="(max-width: 768px) 50vw, 260px"
          className="object-cover"
        />
      </div>

      <div
        data-clip
        className="absolute left-[22%] bottom-0 w-[52%] aspect-[4/5] rounded-[22px] overflow-hidden border-[6px] border-white shadow-soft rotate-2 bg-v4-card z-10"
      >
        <Image
          src={photos[2].src}
          alt={photos[2].alt}
          fill
          sizes="(max-width: 768px) 50vw, 260px"
          className="object-cover"
        />
      </div>

      {/* Spinning ink badge */}
      <div
        className="hidden sm:grid place-items-center absolute right-4 bottom-6 w-[116px] h-[116px] z-20 pointer-events-none select-none"
        aria-hidden="true"
      >
        <svg viewBox="0 0 132 132" width="116" height="116" className="v4-spin">
          <defs>
            <path
              id="collage-badge-path"
              d="M66 66 m-50 0 a50 50 0 1 1 100 0 a50 50 0 1 1 -100 0"
            />
          </defs>
          <circle cx="66" cy="66" r="64" fill="#0E0F13" />
          <text
            fill="#FFFFFF"
            style={{
              fontFamily: 'var(--font-ui), Inter Tight, sans-serif',
              fontSize: '10.5px',
              fontWeight: 800,
              letterSpacing: '0.18em',
            }}
          >
            <textPath href="#collage-badge-path">{badgeText}</textPath>
          </text>
        </svg>
        <span className="absolute w-3 h-3 rounded-full bg-v4-lime" />
      </div>
    </div>
  );
}
