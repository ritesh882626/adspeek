'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';

export function V4Motion() {
  const pathname = usePathname() || '/';

  // Pause CSS animations (.v4-spin, .v4-roll) when off-screen
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('.v4-spin, .v4-roll');
    if (els.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          el.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
        }
      },
      { threshold: 0.05 }
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      const setupSharedMotion = (isDesktop: boolean) => {
        // Ribbons
        document.querySelectorAll<HTMLElement>('[data-ribbon]').forEach((el) => {
          const dir = el.getAttribute('data-ribbon');
          gsap.fromTo(
            el,
            { xPercent: dir === 'right' ? -18 : 0 },
            {
              xPercent: dir === 'right' ? 0 : -18,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        });

        // Manifesto word ink
        const manifesto = document.querySelector<HTMLElement>('[data-manifesto]');
        if (manifesto) {
          const words = manifesto.querySelectorAll<HTMLElement>('[data-manifesto-word]');
          if (words.length > 0) {
            gsap.fromTo(
              words,
              { color: '#3A3C46' },
              {
                color: '#FFFFFF',
                stagger: 0.05,
                ease: 'none',
                scrollTrigger: {
                  trigger: manifesto,
                  start: 'top 82%',
                  end: 'bottom 45%',
                  scrub: 0.6,
                },
              }
            );
          }
        }

        // Rise cards
        document.querySelectorAll<HTMLElement>('[data-rise]').forEach((el) => {
          gsap.fromTo(
            el,
            { y: 70, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top 94%',
                end: 'top 66%',
                scrub: 0.6,
              },
            }
          );
        });

        // Process staircase
        const stairWrap = document.querySelector<HTMLElement>('[data-staircase]');
        if (stairWrap) {
          const cards = stairWrap.querySelectorAll<HTMLElement>('[data-stair-card]');
          if (cards.length > 0) {
            gsap.fromTo(
              cards,
              { y: 120, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                stagger: 0.12,
                ease: 'none',
                scrollTrigger: {
                  trigger: stairWrap,
                  start: 'top 88%',
                  end: 'center 55%',
                  scrub: 0.6,
                },
              }
            );
          }
          const path = stairWrap.querySelector<SVGPathElement>('[data-stair-path]');
          if (path) {
            gsap.fromTo(
              path,
              { strokeDashoffset: 1 },
              {
                strokeDashoffset: 0,
                ease: 'none',
                scrollTrigger: {
                  trigger: stairWrap,
                  start: 'top 80%',
                  end: 'center 45%',
                  scrub: 0.6,
                },
              }
            );
          }
        }

        // REVENUE letter wipe
        const rev = document.querySelector<HTMLElement>('[data-revenue-wipe]');
        if (rev) {
          const chars = rev.querySelectorAll<HTMLElement>('[data-rev-char]');
          if (chars.length > 0) {
            gsap.fromTo(
              chars,
              { clipPath: 'inset(0 100% 0 0)' },
              {
                clipPath: 'inset(0 0% 0 0)',
                stagger: 0.06,
                ease: 'none',
                scrollTrigger: {
                  trigger: rev,
                  start: 'top 90%',
                  end: 'top 55%',
                  scrub: 0.5,
                },
              }
            );
          }
        }

        // Footer giant ADSPEEK letters
        const footerWord = document.querySelector<HTMLElement>('[data-footer-word]');
        if (footerWord) {
          const chars = footerWord.querySelectorAll<HTMLElement>('[data-foot-char]');
          if (chars.length > 0) {
            gsap.fromTo(
              chars,
              { yPercent: 100 },
              {
                yPercent: 0,
                stagger: 0.05,
                ease: 'none',
                scrollTrigger: {
                  trigger: footerWord,
                  start: 'top 98%',
                  end: 'bottom 95%',
                  scrub: 0.5,
                },
              }
            );
          }
        }

        if (isDesktop) {
          // Hero lift + cut-out zoom
          const heroTitle = document.querySelector<HTMLElement>('[data-hero-title]');
          const heroCutout = document.querySelector<HTMLElement>('[data-hero-cutout]');
          if (heroTitle) {
            gsap.to(heroTitle, {
              y: -140,
              ease: 'none',
              scrollTrigger: {
                trigger: heroTitle,
                start: 'top top',
                end: '+=800',
                scrub: true,
              },
            });
          }
          if (heroCutout) {
            gsap.to(heroCutout, {
              scale: 1.07,
              y: -20,
              transformOrigin: '50% 100%',
              ease: 'none',
              scrollTrigger: {
                trigger: heroCutout,
                start: 'top 30%',
                end: '+=800',
                scrub: true,
              },
            });
          }

          // Photo clip reveals
          document.querySelectorAll<HTMLElement>('[data-clip]').forEach((el) => {
            gsap.fromTo(
              el,
              { clipPath: 'inset(100% 0 0 0 round 22px)' },
              {
                clipPath: 'inset(0% 0 0 0 round 22px)',
                ease: 'none',
                scrollTrigger: {
                  trigger: el,
                  start: 'top 92%',
                  end: 'top 52%',
                  scrub: 0.6,
                },
              }
            );
          });

          // Photo fan
          const fanWrap = document.querySelector<HTMLElement>('[data-photo-fan]');
          if (fanWrap) {
            const fanCards = fanWrap.querySelectorAll<HTMLElement>('[data-fan-card]');
            if (fanCards.length > 0) {
              gsap.from(fanCards, {
                x: 0,
                y: 0,
                rotation: 0,
                scale: 0.9,
                stagger: 0.04,
                ease: 'none',
                scrollTrigger: {
                  trigger: fanWrap,
                  start: 'top 88%',
                  end: 'center 55%',
                  scrub: 0.6,
                },
              });
            }
          }

          // Parallax work columns
          document.querySelectorAll<HTMLElement>('[data-par="a"]').forEach((col) => {
            gsap.fromTo(
              col,
              { y: 60 },
              {
                y: -60,
                ease: 'none',
                scrollTrigger: {
                  trigger: col,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: true,
                },
              }
            );
          });
          document.querySelectorAll<HTMLElement>('[data-par="b"]').forEach((col) => {
            gsap.fromTo(
              col,
              { y: -40 },
              {
                y: 80,
                ease: 'none',
                scrollTrigger: {
                  trigger: col,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: true,
                },
              }
            );
          });

          // Locations split-flap rows
          document.querySelectorAll<HTMLElement>('[data-flap-row]').forEach((row) => {
            gsap.fromTo(
              row,
              { rotateX: 60, transformOrigin: '50% 0%', opacity: 0.3 },
              {
                rotateX: 0,
                opacity: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: row,
                  start: 'top 95%',
                  end: 'top 72%',
                  scrub: 0.5,
                },
              }
            );
          });
        }
      };

      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 701px)', () => {
        setupSharedMotion(true);
      });

      mm.add('(prefers-reduced-motion: no-preference) and (max-width: 700px)', () => {
        setupSharedMotion(false);
      });

      const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 350);

      return () => {
        clearTimeout(refreshTimer);
        mm.revert();
      };
    },
    { dependencies: [pathname], revertOnUpdate: true }
  );

  return null;
}
