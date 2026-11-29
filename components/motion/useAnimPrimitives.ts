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
          const isTablet = context.conditions?.tablet;
          const isMobile = context.conditions?.mobile;
          const isHandheld = isMobile || isTablet;

          const baseDuration = isMobile ? 0.7 : isTablet ? 0.8 : 1.1;
          const baseEase = isHandheld ? 'power3.out' : 'expo.out';
          const triggerStart = isHandheld ? 'top 88%' : 'top 85%';
          const moveDist = isHandheld ? 20 : 28;

          // Touch feedback on buttons, cards, chips, and tabs on handheld devices
          if (isHandheld) {
            const touchTargets = el.querySelectorAll<HTMLElement>(
              'button, .btn, .card, [data-anim="card"], .chip, [role="tab"], .store-window-card'
            );
            touchTargets.forEach((target) => {
              target.addEventListener('pointerdown', () => {
                gsap.to(target, { scale: 0.97, duration: 0.12, ease: 'power2.out' });
              });
              const release = () => {
                gsap.to(target, { scale: 1, duration: 0.2, ease: 'back.out(2)' });
              };
              target.addEventListener('pointerup', release);
              target.addEventListener('pointercancel', release);
              target.addEventListener('pointerleave', release);
            });
          }

          // 1. split-lines: lines masked, yPercent: 100 -> 0, stagger
          const splitLines = el.querySelectorAll<HTMLElement>('[data-anim="split-lines"]');
          splitLines.forEach((target) => {
            (SplitText as any).create(target, {
              type: 'lines',
              mask: 'lines',
              autoSplit: true,
              linesClass: 'line-child',
              onSplit(self: any) {
                return gsap.from(self.lines, {
                  yPercent: 100,
                  duration: baseDuration,
                  stagger: isHandheld ? 0.05 : 0.08,
                  ease: baseEase,
                  immediateRender: false,
                  scrollTrigger: {
                    trigger: target,
                    start: triggerStart,
                    once: true,
                  },
                });
              },
            });
          });

          // 2. split-chars: giant section words
          // Mobile: chars rise on enter without scrub or drift. Desktop: scrubbed + drift
          const splitChars = el.querySelectorAll<HTMLElement>('[data-anim="split-chars"]');
          splitChars.forEach((target) => {
            target.style.overflow = 'hidden';
            const split = new SplitText(target, {
              type: 'chars',
              charsClass: 'char-child inline-block origin-bottom-left will-change-transform',
            });

            if (isHandheld) {
              gsap.fromTo(
                split.chars,
                { yPercent: 100, rotate: 6, opacity: 0 },
                {
                  yPercent: 0,
                  rotate: 0,
                  opacity: 1,
                  duration: baseDuration,
                  stagger: 0.025,
                  ease: baseEase,
                  scrollTrigger: {
                    trigger: target,
                    start: triggerStart,
                    once: true,
                  },
                }
              );
            } else {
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

          // 3. split: section H2s with masked words and serif italic entrance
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
                start: triggerStart,
                once: true,
              },
            });

            tl.from(split.words, {
              yPercent: isHandheld ? 100 : 100,
              opacity: 0,
              duration: baseDuration,
              stagger: isHandheld ? 0.04 : 0.05,
              ease: baseEase,
              immediateRender: false,
            });

            if (serifItalic) {
              tl.from(
                serifItalic,
                {
                  x: isHandheld ? -14 : -20,
                  opacity: 0.35,
                  duration: baseDuration * 0.8,
                  ease: 'power2.out',
                },
                '+=0.1'
              );
            }
          });

          // 4. words: reading highlight scrub from --dim to --ink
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

            const wordsToAnimate = isHandheld ? split.words.slice(0, 40) : split.words;

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: target,
                start: isHandheld ? 'top 75%' : 'top 75%',
                end: isHandheld ? 'bottom 40%' : 'bottom 45%',
                scrub: isHandheld ? 0.3 : 0.6,
              },
            });

            tl.fromTo(
              wordsToAnimate,
              { color: dimColor },
              {
                color: activeColor,
                stagger: isHandheld ? 0.02 : 0.03,
                ease: 'none',
              }
            );

            if (!isHandheld) {
              const line = document.createElement('div');
              line.className = 'reading-underline absolute bottom-0 left-0 h-[2px] w-full origin-left pointer-events-none';
              line.style.backgroundColor = isDark ? '#C8F03C' : 'var(--ink, #111410)';
              target.style.position = 'relative';
              target.appendChild(line);

              tl.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0);
            }
          });

          // 5. fade-up: y move + opacity
          const fadeUps = el.querySelectorAll<HTMLElement>('[data-anim="fade-up"]');
          fadeUps.forEach((target) => {
            gsap.fromTo(
              target,
              { y: moveDist, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: baseDuration,
                ease: baseEase,
                immediateRender: false,
                scrollTrigger: {
                  trigger: target,
                  start: triggerStart,
                  once: true,
                },
              }
            );
          });

          // 6. stagger: direct children
          const staggers = el.querySelectorAll<HTMLElement>('[data-anim="stagger"]');
          staggers.forEach((target) => {
            const children = Array.from(target.children);
            gsap.fromTo(
              children,
              { y: moveDist, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: baseDuration,
                stagger: isHandheld ? 0.05 : 0.06,
                ease: baseEase,
                immediateRender: false,
                scrollTrigger: {
                  trigger: target,
                  start: triggerStart,
                  once: true,
                },
              }
            );
          });

          // 7. card: stagger + 3D tilt with quickTo on desktop only
          const cards = el.querySelectorAll<HTMLElement>('[data-anim="card"]');
          cards.forEach((card) => {
            gsap.fromTo(
              card,
              { y: moveDist, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: baseDuration,
                ease: baseEase,
                scrollTrigger: {
                  trigger: card,
                  start: triggerStart,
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

          // 8. img-reveal: clip-path inset(100% 0 0 0) -> inset(0), inner img scale
          const imgReveals = el.querySelectorAll<HTMLElement>('[data-anim="img-reveal"]');
          imgReveals.forEach((target) => {
            const innerImg = target.querySelector('img');
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: target,
                start: triggerStart,
                once: true,
              },
            });

            tl.fromTo(
              target,
              { clipPath: 'inset(100% 0% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: baseDuration, ease: baseEase }
            );

            if (innerImg) {
              tl.fromTo(
                innerImg,
                { scale: isHandheld ? 1.12 : 1.25 },
                { scale: 1, duration: baseDuration, ease: baseEase },
                0
              );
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

          // 9. count: Numbers (7.6x, 1.5x, 500+, 12 hours, counts)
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
              duration: isHandheld ? 1.2 : 1.6,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: target,
                start: triggerStart,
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
                  speed: isHandheld ? 0.6 : 0.8,
                },
                duration: isHandheld ? 0.6 : 0.8,
                ease: 'none',
                overwrite: 'auto',
              });
            };

            ScrollTrigger.create({
              trigger: lbl,
              start: isHandheld ? 'top 92%' : 'top 90%',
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

          // R13 In-view fallback: any element with data-anim already in the viewport on load is ensured visible
          const inViewEls = el.querySelectorAll<HTMLElement>('[data-anim]');
          const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
          inViewEls.forEach((item) => {
            const rect = item.getBoundingClientRect();
            if (rect.top < vh && rect.bottom > 0) {
              gsap.set(item, { autoAlpha: 1 });
            }
          });
        }
      );
    },
    { scope: scopeRef }
  );
}

export default useAnimPrimitives;
