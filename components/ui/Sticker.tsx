import React from 'react';

interface StarburstStickerProps {
  text: React.ReactNode;
  fill?: string;
  className?: string;
  size?: number;
}

export function StarburstSticker({
  text,
  fill = '#D7F75B',
  className = '',
  size = 124,
}: StarburstStickerProps) {
  return (
    <div
      className={`relative inline-grid place-items-center select-none ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full"
      >
        <path
          d="M50.0 0.0 L59.8 13.3 L75.0 6.7 L76.9 23.1 L93.3 25.0 L86.7 40.2 L100.0 50.0 L86.7 59.8 L93.3 75.0 L76.9 76.9 L75.0 93.3 L59.8 86.7 L50.0 100.0 L40.2 86.7 L25.0 93.3 L23.1 76.9 L6.7 75.0 L13.3 59.8 L0.0 50.0 L13.3 40.2 L6.7 25.0 L23.1 23.1 L25.0 6.7 L40.2 13.3Z"
          fill={fill}
          stroke="#0B1533"
          strokeWidth="2"
        />
      </svg>
      <span className="relative z-10 text-center font-display font-bold text-[14px] leading-none text-brand-navy uppercase px-3">
        {text}
      </span>
    </div>
  );
}

interface NoteStickerProps {
  children: React.ReactNode;
  className?: string;
}

export function NoteSticker({ children, className = '' }: NoteStickerProps) {
  return (
    <div
      className={`inline-block bg-brand-pink text-white border-2 border-brand-navy rounded-[18px] px-4 py-3 font-hand text-[24px] leading-tight shadow-hard-sm ${className}`}
      aria-hidden="true"
    >
      {children}
    </div>
  );
}
