'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getWhatsAppUrl } from '@/content/site';
import { pushDataLayer } from '@/lib/analytics';

export function FloatingWhatsApp() {
  const pathname = usePathname();
  const [scrolledPast, setScrolledPast] = useState(false);
  const [occluded, setOccluded] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const syncModal = () => setModalOpen(document.body.dataset.modalOpen === 'true');
    syncModal();
    window.addEventListener('adspeek:modal', syncModal);
    return () => window.removeEventListener('adspeek:modal', syncModal);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolledPast(window.scrollY > 600);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // C6: Hide button when footer or Let's talk / CTA banner is in view
  useEffect(() => {
    const targets = document.querySelectorAll('footer, [data-hide-float]');
    if (targets.length === 0) return;

    const visibleSet = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visibleSet.add(e.target);
          else visibleSet.delete(e.target);
        }
        setOccluded(visibleSet.size > 0);
      },
      { threshold: 0.08 }
    );

    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [pathname]);

  if (pathname?.startsWith('/start') || pathname?.startsWith('/quote')) {
    return null;
  }

  const visible = scrolledPast && !occluded && !modalOpen;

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
      {/* C6: Chat bubble glyph matching v4 stroke icons */}
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M4 5.5 H20 V16.5 H10 L5.5 20 V16.5 H4 Z"
          fill="none"
          stroke="#0E0F13"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 10 H15.5 M8.5 13 H12.5"
          fill="none"
          stroke="#0E0F13"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </a>
  );
}
