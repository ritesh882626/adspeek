'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getWhatsAppUrl } from '@/content/site';
import { pushDataLayer } from '@/lib/analytics';

export function FloatingWhatsApp() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 600);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (pathname?.startsWith('/start') || pathname?.startsWith('/quote')) {
    return null;
  }

  return (
    <a
      href={getWhatsAppUrl("Hi adspeek, I'd like to talk about a project.")}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => pushDataLayer('contact_click', { channel: 'whatsapp', location: 'float' })}
      aria-label="Chat on WhatsApp"
      className={`fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-v4-lime text-v4-ink border-2 border-v4-ink shadow-hard-sm grid place-items-center transition-all duration-300 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M5 4 H9 L11 9 L8.5 10.5 C 9.5 12.8, 11.2 14.5, 13.5 15.5 L15 13 L20 15 V19 C 20 20, 19 21, 18 21 C 10 20.5, 3.5 14, 3 6 C 3 5, 4 4, 5 4 Z"
          fill="none"
          stroke="#0E0F13"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  );
}
