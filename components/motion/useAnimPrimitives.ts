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

          // 2. split-chars: chars masked, yPercent: 110 -> 0, rotate: 8 -> 0, skewX: -8 -> 0, stagger 0.03, scrubbed top 85% -> 45%
          // Desktop: as the section scrolls past, word drifts xPercent: 0 -> -4
          const splitChars = el.querySelectorAll<HTMLElement>('[data-anim="split-chars"]');
          splitChars.forEach((target) => {
            target.style.overflow = 'hidden';
            const split = new SplitText(target, {
              type: 'chars',
              charsClass: 'char-child inline-block origin-bottom-left will-change-transform',
            });
            gsap.fromTo(
              split.chars,
              { yPercent: 110, rotate: 8, skewX: -8, opacity: 0 },
              {
                yPercent: 0,
                rotate: 0,
                skewX: 0,
                opacity: 1,
                stagger: 0.03,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: target,
                  start: 'top 85%',
                  end: 'top 45%',
                  scrub: 0.8,
                },
              }
            );

            if (isDesktop) {
              gsap.to(target, {
                xPercent: -4,
                ease: 'none',
                scrollTrigger: {
                  trigger: target,
                  start: 'top 85%',
                  end: 'bottom top',
                  scrub: true,
                },
              });
            }
          });

          // 3. split: words masked, yPercent: 100 -> 0, stagger 0.05
          // Serif italic part slides in from x: -20 0.15s later and fades from muted to its color
          const splitWords = el.querySelectorAll<HTMLElement>('[data-anim="split"]');
          splitWords.forEach((target) => {
            const serifItalic = target.querySelector<HTMLElement>('.serif, em, i');
            target.style.overflow = 'hidden';
            const split = new SplitText(target, {
              type: 'words',
              wordsClass: 'word-child inline-block',
            });

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: target,
                start: 'top 85%',
                once: true,
              },
            });

            tl.from(split.words, {
              yPercent: 100,
              opacity: 0,
              duration: 1.1,
              stagger: 0.05,
              ease: 'expo.out',
            });

            if (serifItalic) {
              tl.from(
                serifItalic,
                {
                  x: -20,
                  opacity: 0.35,
                  duration: 0.9,
                  ease: 'power2.out',
                },
                '+=0.15'
              );
            }
          });

          // 4. words: reading highlight scrub from --dim to --ink (or white on dark) with 2px sweeping underline
          const readingWords = el.querySelectorAll<HTMLElement>('[data-anim="words"]');
          readingWords.forEach((target) => {
            const isDark = Boolean(
              target.closest('.dark, .bg-night, .bg-forest, [data-tone="dark"], [data-tone="forest"]')
            );
            const dimColor = isDark ? '#6B7280' : 'var(--dim, #A4A89F)';
            const activeColor = isDark ? '#FFFFFF' : 'var(--ink, #111410)';

            const split = new SplitText(target, {
              type: 'words',
              wordsClass: 'reading-word inline-block transition-colors',
            });

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: target,
                start: 'top 75%',
                end: 'bottom 45%',
                scrub: 0.6,
              },
            });

            tl.fromTo(
              split.words,
              { color: dimColor },
              {
                color: activeColor,
                stagger: 0.03,
                ease: 'none',
              }
            );

            // 2px sweeping underline along the bottom of the statement
            const line = document.createElement('div');
            line.className = 'reading-underline absolute bottom-0 left-0 h-[2px] w-full origin-left pointer-events-none';
            line.style.backgroundColor = isDark ? '#C8F03C' : 'var(--ink, #111410)';
            target.style.position = 'relative';
            target.appendChild(line);

            tl.fromTo(
              line,
              { scaleX: 0 },
              { scaleX: 1, ease: 'none' },
              0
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

          // 9. count: Numbers (7.6x, 1.5x, 500+, 12 hours, counts) count up with snap, then scale 1.06 -> 1 settle
          const counts = el.querySelectorAll<HTMLElement>('[data-anim="count"], .stat-num');
          counts.forEach((target) => {
            const b = target.querySelector('b') || target;
            const text = (b.textContent || '').trim();
            const match = text.match(/(\d+(\.\d+)?)/);
            if (!match) return;
            const numStr = match[0];
            const isFloat = numStr.includes('.');
            const finalVal = parseFloat(numStr);
            const prefix = text.substring(0, text.indexOf(numStr));
            const suffix = text.substring(text.indexOf(numStr) + numStr.length);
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
                const formatted = isFloat ? obj.val.toFixed(1) : Math.round(obj.val).toString();
                b.textContent = `${prefix}${formatted}${suffix}`;
              },
              onComplete: () => {
                b.textContent = text;
                gsap.fromTo(
                  b,
                  { scale: 1.06 },
                  { scale: 1, duration: 0.35, ease: 'back.out(2)' }
                );
              },
            });
          });

          // 10. labels: scramble in on enter; on desktop hover of section head, re-scramble
          const labels = el.querySelectorAll<HTMLElement>('.lbl');
          labels.forEach((lbl) => {
            const originalText = lbl.textContent || '';
            if (!originalText) return;

            const runScramble = () => {
              gsap.to(lbl, {
                scrambleText: {
                  text: originalText,
                  chars: 'lowerCase',
                  speed: 0.8,
                },
                duration: 0.8,
                ease: 'none',
                overwrite: 'auto',
              });
            };

            ScrollTrigger.create({
              trigger: lbl,
              start: 'top 90%',
              once: true,
              onEnter: () => runScramble(),
            });

            if (isDesktop) {
              const parentHead = lbl.closest<HTMLElement>(
                '[data-anim="section-head"], section, header, .group'
              );
              if (parentHead) {
                parentHead.addEventListener('mouseenter', () => {
                  runScramble();
                });
              }
            }
          });
        }
      );
    },
    { scope: scopeRef }
  );
}

export default useAnimPrimitives;
