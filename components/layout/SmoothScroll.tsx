'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { isCrmOrPortalPath } from '@/lib/crm/paths';

export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (
      isCrmOrPortalPath(pathname) ||
      pathname?.startsWith('/quote') ||
      pathname?.startsWith('/start') ||
      pathname?.startsWith('/contact')
    ) {
      return;
    }

    const mm = gsap.matchMedia();
    let lenis: Lenis | null = null;
    let tickerFn: ((time: number) => void) | null = null;

    mm.add(
      {
        isDesktop: '(min-width: 1100px) and (pointer: fine)',
        reduce: '(prefers-reduced-motion: reduce)',
      },
      (ctx) => {
        const { isDesktop, reduce } = ctx.conditions || {};
        if (!isDesktop || reduce) return;

        lenis = new Lenis({
          duration: 1.1,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });
        (window as unknown as { __adspeekLenis?: Lenis | null }).__adspeekLenis = lenis;

        lenis.on('scroll', ScrollTrigger.update);

        tickerFn = (time: number) => {
          lenis?.raf(time * 1000);
        };
        gsap.ticker.add(tickerFn);
        gsap.ticker.lagSmoothing(0);

        return () => {
          if (tickerFn) gsap.ticker.remove(tickerFn);
          (window as unknown as { __adspeekLenis?: Lenis | null }).__adspeekLenis = null;
          lenis?.destroy();
          lenis = null;
        };
      }
    );

    const handleFontsReady = () => {
      ScrollTrigger.refresh();
    };
    document.fonts?.ready?.then(handleFontsReady).catch(() => {});

    return () => {
      mm.revert();
    };
  }, [pathname]);

  return null;
}

export default SmoothScroll;
