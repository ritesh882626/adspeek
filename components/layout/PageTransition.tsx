'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { gsap, ScrollTrigger } from '@/lib/gsap';

export function PageTransition() {
  const pathname = usePathname();
  const prevPath = useRef<string | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prevPath.current === null) {
      prevPath.current = pathname;
      return;
    }
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;

    if (pathname?.startsWith('/quote')) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ScrollTrigger.refresh();
    if (reduce || !overlayRef.current) return;

    const el = overlayRef.current;
    gsap.fromTo(
      el,
      { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)' },
      {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: 0.45,
        ease: 'power3.inOut',
        onComplete: () => {
          gsap.set(el, { autoAlpha: 0 });
          ScrollTrigger.refresh();
        },
      }
    );
  }, [pathname]);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 bg-brand-navy opacity-0 invisible"
    />
  );
}

export default PageTransition;
