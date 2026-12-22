'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';

export function V4Motion() {
  const pathname = usePathname() || '/';

  // Pause CSS animations (.v4-spin, .v4-roll, .v4-marquee) when off-screen
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('.v4-spin, .v4-roll, .v4-marquee');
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
        // v5 Video Hero intro & scrubbed scroll motion (desktop & mobile)
        const v5Hero = document.querySelector<HTMLElement>('[data-v5-hero]');
        if (v5Hero) {
          const letters = v5Hero.querySelectorAll<HTMLElement>('[data-v5-letter]');
          const scriptEl = v5Hero.querySelector<HTMLElement>('[data-v5-script]');
          const fadeEls = v5Hero.querySelectorAll<HTMLElement>('[data-v5-fade]');
          const videoEl = v5Hero.querySelector<HTMLElement>('[data-v5-video]');
          const darkEl = v5Hero.querySelector<HTMLElement>('[data-v5-dark]');
          const wordEl = v5Hero.querySelector<HTMLElement>('[data-v5-word]');

          if (letters.length > 0) {
            gsap.fromTo(
              letters,
              { yPercent: 105 },
              { yPercent: 0, duration: 1.05, ease: 'expo.out', stagger: 0.06 }
            );
          }
          if (scriptEl) {
            gsap.fromTo(
              scriptEl,
              { clipPath: 'inset(-20% 100% -40% -10%)' },
              {
                clipPath: 'inset(-20% -10% -40% -10%)',
                duration: 1.1,
                delay: 0.75,
                ease: 'power3.inOut',
              }
            );
          }
          fadeEls.forEach((el) => {
            const delay = parseFloat(el.getAttribute('data-fade-delay') || '0.55');
            gsap.fromTo(
              el,
              { y: 14, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.9, delay, ease: 'power2.out' }
            );
          });

          if (videoEl) {
            gsap.to(videoEl, {
              scale: 1.12,
              ease: 'none',
              scrollTrigger: { trigger: v5Hero, start: 'top top', end: 'bottom top', scrub: 0.4 },
            });
          }
          if (darkEl) {
            gsap.to(darkEl, {
              opacity: 0.55,
              ease: 'none',
              scrollTrigger: { trigger: v5Hero, start: 'top top', end: 'bottom top', scrub: 0.4 },
            });
          }
          if (wordEl) {
            gsap.to(wordEl, {
              y: () => -window.innerHeight * 0.18,
              ease: 'none',
              scrollTrigger: { trigger: v5Hero, start: 'top top', end: 'bottom top', scrub: 0.4 },
            });
          }
          if (scriptEl) {
            gsap.to(scriptEl, {
              x: 60,
              ease: 'none',
              scrollTrigger: { trigger: v5Hero, start: 'top top', end: 'bottom top', scrub: 0.4 },
            });
          }
        }

        // A5: Ribbons (scrub 0.4 + will-change transform)
        document.querySelectorAll<HTMLElement>('[data-ribbon]').forEach((el) => {
          const dir = el.getAttribute('data-ribbon');
          el.style.willChange = 'transform';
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
                scrub: 0.4,
              },
            }
          );
        });

        // A4: Manifesto word ink — animate opacity (0.22 -> 1), not colour
        const manifesto = document.querySelector<HTMLElement>('[data-manifesto]');
        if (manifesto) {
          const words = manifesto.querySelectorAll<HTMLElement>('[data-manifesto-word]');
          if (words.length > 0) {
            gsap.fromTo(
              words,
              { opacity: 0.22 },
              {
                opacity: 1,
                stagger: 0.05,
                ease: 'none',
                scrollTrigger: {
                  trigger: manifesto,
                  start: 'top 85%',
                  end: 'bottom 50%',
                  scrub: 0.5,
                },
              }
            );
          }
        }

        // A1 & A2: Rise cards
        document.querySelectorAll<HTMLElement>('[data-rise]').forEach((el) => {
          if (isDesktop) {
            gsap.fromTo(
              el,
              { y: 48, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: el,
                  start: 'top 92%',
                  end: 'top 75%',
                  scrub: 0.5,
                },
              }
            );
          } else {
            gsap.from(el, {
              y: 32,
              opacity: 0,
              duration: 0.6,
              ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            });
          }
        });

        // A1: Process staircase
        const stairWrap = document.querySelector<HTMLElement>('[data-staircase]');
        if (stairWrap) {
          const cards = stairWrap.querySelectorAll<HTMLElement>('[data-stair-card]');
          if (cards.length > 0) {
            if (isDesktop) {
              gsap.fromTo(
                cards,
                { y: 90, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  stagger: 0.12,
                  ease: 'power2.out',
                  scrollTrigger: {
                    trigger: stairWrap,
                    start: 'top 88%',
                    end: 'center 58%',
                    scrub: 0.5,
                  },
                }
              );
            } else {
              cards.forEach((card) => {
                gsap.from(card, {
                  y: 32,
                  opacity: 0,
                  duration: 0.6,
                  ease: 'power3.out',
                  scrollTrigger: { trigger: card, start: 'top 90%', once: true },
                });
              });
            }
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
                  start: 'top 82%',
                  end: 'center 48%',
                  scrub: 0.5,
                },
              }
            );
          }
        }

        // A3: REVENUE letter wipe finishes early (start top 95%, end top 72%)
        const rev = document.querySelector<HTMLElement>('[data-revenue-wipe]');
        if (rev) {
          const chars = rev.querySelectorAll<HTMLElement>('[data-rev-char]');
          if (chars.length > 0) {
            gsap.fromTo(
              chars,
              { clipPath: 'inset(0 100% 0 0)' },
              {
                clipPath: 'inset(0 0% 0 0)',
                stagger: 0.05,
                ease: 'none',
                scrollTrigger: {
                  trigger: rev,
                  start: 'top 95%',
                  end: 'top 72%',
                  scrub: 0.4,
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

        // A7: Locations split-flap rows
        document.querySelectorAll<HTMLElement>('[data-flap-row]').forEach((row) => {
          if (isDesktop) {
            gsap.fromTo(
              row,
              { rotateX: 75, transformOrigin: '50% 0%', opacity: 0 },
              {
                rotateX: 0,
                opacity: 1,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: row,
                  start: 'top 94%',
                  end: 'top 80%',
                  scrub: 0.4,
                },
              }
            );
          } else {
            gsap.from(row, {
              y: 24,
              opacity: 0,
              duration: 0.5,
              ease: 'power3.out',
              scrollTrigger: { trigger: row, start: 'top 92%', once: true },
            });
          }
        });

        if (isDesktop) {
          // A8: Hero lift + cut-out zoom (scrub 0.3 + will-change transform)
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
                scrub: 0.3,
              },
            });
          }
          if (heroCutout) {
            heroCutout.style.willChange = 'transform';
            gsap.to(heroCutout, {
              scale: 1.07,
              y: -20,
              transformOrigin: '50% 100%',
              ease: 'none',
              scrollTrigger: {
                trigger: heroCutout,
                start: 'top 30%',
                end: '+=800',
                scrub: 0.3,
              },
            });
          }

          // A6: Photo clip reveals (no round in clip-path; toggle will-change)
          document.querySelectorAll<HTMLElement>('[data-clip]').forEach((el) => {
            gsap.fromTo(
              el,
              { clipPath: 'inset(100% 0 0 0)' },
              {
                clipPath: 'inset(0% 0 0 0)',
                ease: 'none',
                scrollTrigger: {
                  trigger: el,
                  start: 'top 92%',
                  end: 'top 60%',
                  scrub: 0.4,
                  onToggle: (self) => {
                    el.style.willChange = self.isActive ? 'clip-path' : 'auto';
                  },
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
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: fanWrap,
                  start: 'top 88%',
                  end: 'center 58%',
                  scrub: 0.5,
                },
              });
            }
          }

          // Parallax work columns
          document.querySelectorAll<HTMLElement>('[data-par="a"]').forEach((col) => {
            gsap.fromTo(
              col,
              { y: 50 },
              {
                y: -50,
                ease: 'none',
                scrollTrigger: {
                  trigger: col,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.3,
                },
              }
            );
          });
          document.querySelectorAll<HTMLElement>('[data-par="b"]').forEach((col) => {
            gsap.fromTo(
              col,
              { y: -30 },
              {
                y: 60,
                ease: 'none',
                scrollTrigger: {
                  trigger: col,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.3,
                },
              }
            );
          });
        }
      };

      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1100px)', () => {
        setupSharedMotion(true);
      });

      mm.add('(prefers-reduced-motion: no-preference) and (max-width: 1099px)', () => {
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
