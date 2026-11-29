'use client';

import { RefObject, useEffect } from 'react';
import { gsap, ScrollTrigger, SplitText, ScrambleTextPlugin, useGSAP } from '@/lib/motion/gsap';

/**
 * useAnimPrimitives:
 * Scans a container ref for `data-anim` attributes and wires the reusable
 * motion specifications from 02-MOTION-SYSTEM.md.
 */
export function useAnimPrimitives(scopeRef: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const el = scopeRef.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      // REDUCED MOTION: Keep everything fully visible and untransformed
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(el.querySelectorAll('[data-anim], [data-anim] > *'), {
          opacity: 1,
          transform: 'none',
          clipPath: 'none',
        });
      });

      // STANDARD MOTION (Desktop, Tablet, Mobile)
      mm.add(
        {
          desktop: '(min-width: 1024px)',
          tablet: '(min-width: 640px) and (max-width: 1023px)',
          mobile: '(max-width: 639px)',
        },
        (context) => {
          const isDesktop = context.conditions?.desktop;

          // 1. split-lines: lines masked, yPercent: 110 -> 0, stagger 0.08, 1.2s (M1, M4)
          const splitLines = el.querySelectorAll<HTMLElement>('[data-anim="split-lines"]');
          splitLines.forEach((target) => {
            (SplitText as any).create(target, {
              type: 'lines',
              mask: 'lines',
              autoSplit: true,
              linesClass: 'line-child',
              onSplit(self: any) {
                return gsap.from(self.lines, {
                  yPercent: 110,
                  duration: 1.2,
                  stagger: 0.08,
                  ease: 'expo.out',
                  scrollTrigger: {
                    trigger: target,
                    start: 'top 85%',
                    once: true,
                  },
                });
              },
            });
          });

          // 2. split-chars: chars masked, yPercent: 100, rotate: 6 -> 0, stagger 0.025
          const splitChars = el.querySelectorAll<HTMLElement>('[data-anim="split-chars"]');
          splitChars.forEach((target) => {
            const split = new SplitText(target, { type: 'chars', charsClass: 'char-child inline-block' });
            gsap.from(split.chars, {
              yPercent: 100,
              rotate: 6,
              duration: 1.2,
              stagger: 0.025,
              ease: 'expo.out',
              scrollTrigger: {
                trigger: target,
                start: 'top 85%',
                once: true,
              },
            });
          });

          // 3. split: words masked, yPercent: 100 -> 0, stagger 0.05
          const splitWords = el.querySelectorAll<HTMLElement>('[data-anim="split"]');
          splitWords.forEach((target) => {
            (SplitText as any).create(target, {
              type: 'words',
              mask: 'words',
              autoSplit: true,
              wordsClass: 'word-child inline-block',
              onSplit(self: any) {
                return gsap.from(self.words, {
                  yPercent: 100,
                  opacity: 0,
                  duration: 1.1,
                  stagger: 0.05,
                  ease: 'expo.out',
                  scrollTrigger: {
                    trigger: target,
                    start: 'top 85%',
                    once: true,
                  },
                });
              },
            });
          });

          // 4. words: reading highlight scrub from --dim to --ink
          const readingWords = el.querySelectorAll<HTMLElement>('[data-anim="words"]');
          readingWords.forEach((target) => {
            const split = new SplitText(target, { type: 'words' });
            gsap.fromTo(
              split.words,
              { color: 'var(--dim, #A4A89F)' },
              {
                color: 'var(--ink, #111410)',
                stagger: 0.03,
                ease: 'none',
                scrollTrigger: {
                  trigger: target,
                  start: 'top 75%',
                  end: 'bottom 45%',
                  scrub: 0.6,
                },
              }
            );
          });

          // 5. fade-up: y: 24, opacity: 0 -> 1, 0.9s
          const fadeUps = el.querySelectorAll<HTMLElement>('[data-anim="fade-up"]');
          fadeUps.forEach((target) => {
            gsap.fromTo(
              target,
              { y: 24, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.9,
                ease: 'expo.out',
                scrollTrigger: {
                  trigger: target,
                  start: 'top 85%',
                  once: true,
                },
              }
            );
          });

          // 6. stagger: direct children y: 30, opacity: 0 -> 1, stagger 0.06
          const staggers = el.querySelectorAll<HTMLElement>('[data-anim="stagger"]');
          staggers.forEach((target) => {
            const children = Array.from(target.children);
            gsap.fromTo(
              children,
              { y: 30, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 1.0,
                stagger: 0.06,
                ease: 'expo.out',
                scrollTrigger: {
                  trigger: target,
                  start: 'top 85%',
                  once: true,
                },
              }
            );
          });

          // 7. card: stagger + 3D tilt with quickTo on desktop
          const cards = el.querySelectorAll<HTMLElement>('[data-anim="card"]');
          cards.forEach((card) => {
            gsap.fromTo(
              card,
              { y: 30, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 1.0,
                ease: 'expo.out',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 85%',
                  once: true,
                },
              }
            );

            if (isDesktop) {
              const xTo = gsap.quickTo(card, 'rotationY', { duration: 0.4, ease: 'power3' });
              const yTo = gsap.quickTo(card, 'rotationX', { duration: 0.4, ease: 'power3' });
              gsap.set(card, { transformPerspective: 900 });

              card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const xRel = (e.clientX - rect.left) / rect.width - 0.5;
                const yRel = (e.clientY - rect.top) / rect.height - 0.5;
                xTo(xRel * 8);
                yTo(-yRel * 8);
              });

              card.addEventListener('mouseleave', () => {
                xTo(0);
                yTo(0);
              });
            }
          });

          // 8. img-reveal: clip-path inset(100% 0 0 0) -> inset(0% 0 0 0), inner img scale 1.25 -> 1
          const imgReveals = el.querySelectorAll<HTMLElement>('[data-anim="img-reveal"]');
          imgReveals.forEach((target) => {
            const innerImg = target.querySelector('img');
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: target,
                start: 'top 85%',
                once: true,
              },
            });

            tl.fromTo(
              target,
              { clipPath: 'inset(100% 0% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.out' }
            );

            if (innerImg) {
              tl.fromTo(innerImg, { scale: 1.25 }, { scale: 1, duration: 1.3, ease: 'expo.out' }, 0);
              if (isDesktop) {
                gsap.fromTo(
                  innerImg,
                  { yPercent: -6 },
                  {
                    yPercent: 6,
                    ease: 'none',
                    scrollTrigger: {
                      trigger: target,
                      start: 'top bottom',
                      end: 'bottom top',
                      scrub: true,
                    },
                  }
                );
              }
            }
          });

          // 9. count: Numbers inside <b> count up
          const counts = el.querySelectorAll<HTMLElement>('[data-anim="count"]');
          counts.forEach((target) => {
            const b = target.querySelector('b');
            if (!b) return;
            const text = b.textContent || '';
            const match = text.match(/\d+/);
            if (!match) return;
            const finalVal = parseInt(match[0], 10);
            const suffix = text.replace(match[0], '');
            const obj = { val: 0 };

            gsap.to(obj, {
              val: finalVal,
              duration: 1.6,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: target,
                start: 'top 85%',
                once: true,
              },
              onUpdate: () => {
                b.textContent = `${Math.round(obj.val)}${suffix}`;
              },
            });
          });

          // 10. labels: scramble in on enter
          const labels = el.querySelectorAll<HTMLElement>('.lbl');
          labels.forEach((lbl) => {
            const originalText = lbl.textContent || '';
            gsap.to(lbl, {
              scrambleText: {
                text: originalText,
                chars: 'lowerCase',
                speed: 0.8,
              },
              scrollTrigger: {
                trigger: lbl,
                start: 'top 90%',
                once: true,
              },
            });
          });
        }
      );
    },
    { scope: scopeRef }
  );
}

export default useAnimPrimitives;
