'use client';

import React, { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { Button } from '@/components/v4/ui';
import { pushDataLayer } from '@/lib/analytics';

const STEPS = [
  {
    num: '01',
    time: 'Day 0',
    title: 'Discovery call',
    photo: '/v4/team-man.jpg',
    points: [
      '30-minute call',
      'Audit of store, ads & tracking',
      'Honest advice, even if you don’t hire us',
    ],
  },
  {
    num: '02',
    time: 'Day 2',
    title: 'Growth plan + quote',
    photo: '/v4/designer-drawing.jpg',
    points: [
      'Written plan and scope',
      'Fixed price, no surprises',
      'Timeline with owners',
    ],
  },
  {
    num: '03',
    time: 'Week 1–5',
    title: 'Build & launch',
    photo: '/v4/laptop-chair.jpg',
    points: [
      'Live preview link',
      'Weekly check-in call',
      'Every payment & pixel tested',
    ],
  },
  {
    num: '04',
    time: 'Every month',
    title: 'Measure & scale',
    photo: '/v4/studio-flatlay.jpg',
    points: [
      'Weekly numbers on WhatsApp',
      'Monthly growth review',
      'Double down on winners',
    ],
  },
];

function EyebrowStar() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 0c.9 6.7 4.3 10.4 12 12-7.7 1.6-11.1 5.3-12 12-.9-6.7-4.3-10.4-12-12C7.7 10.4 11.1 6.7 12 0z"
        fill="#D7FF3A"
      />
    </svg>
  );
}

function TickBadge() {
  return (
    <span
      aria-hidden="true"
      className="shrink-0 w-[20px] h-[20px] rounded-full bg-v4-lime grid place-items-center mt-[1px]"
    >
      <svg width="11" height="11" viewBox="0 0 24 24">
        <path
          d="M5 12.5l4.5 4.5L19 7.5"
          stroke="#0E0F13"
          strokeWidth="3.4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function HowWeWork() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      // Preload photo 2 when the section is 1 screen away
      ScrollTrigger.create({
        trigger: root,
        start: 'top bottom+=100%',
        once: true,
        onEnter: () => {
          const img = new window.Image();
          img.src = STEPS[1].photo;
        },
      });

      mm.add('(min-width: 1100px) and (prefers-reduced-motion: no-preference)', () => {
        const pinEl = root.querySelector<HTMLElement>('.hww-pin');
        const rows = Array.from(root.querySelectorAll<HTMLButtonElement>('.hww-row'));
        const phs = Array.from(root.querySelectorAll<HTMLElement>('.hww-ph'));
        const phImgs = Array.from(root.querySelectorAll<HTMLImageElement>('.hww-ph img'));
        const cs = Array.from(root.querySelectorAll<HTMLElement>('.hww-cs'));
        const numCol = root.querySelector<HTMLElement>('.hww-num-col');
        const twEl = root.querySelector<HTMLElement>('.hww-tw');
        const kwEl = root.querySelector<HTMLElement>('.hww-kw');
        const cprogEl = root.querySelector<HTMLElement>('.hww-cprog');
        const listEl = root.querySelector<HTMLElement>('.hww-list');
        const stageEl = root.querySelector<HTMLElement>('.hww-stage');
        const cardEl = root.querySelector<HTMLElement>('.hww-card');
        const numEl = root.querySelector<HTMLElement>('.hww-num');

        if (!pinEl || rows.length === 0 || phs.length === 0 || cs.length === 0) return;

        const N = STEPS.length;

        // Initial states
        gsap.set(phs.slice(1), { yPercent: 100 });
        gsap.set(phImgs.slice(1), { yPercent: -60, scale: 1.15 });
        gsap.set(rows, { opacity: 0.42 });
        gsap.set(rows[0], { opacity: 1 });
        const firstInk = rows[0].querySelector<HTMLElement>('.hww-ink');
        if (firstInk) gsap.set(firstInk, { scaleY: 1 });

        cs.forEach((c, i) => {
          if (i > 0) {
            gsap.set(c.querySelectorAll('.hww-ln > *'), { yPercent: 120 });
          }
        });

        const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
        tl.addLabel('s0', 0);

        if (phImgs[0]) {
          tl.fromTo(phImgs[0], { scale: 1.12 }, { scale: 1, duration: 1, ease: 'none' }, 0);
        }

        for (let i = 0; i < N - 1; i++) {
          const t = i + 0.18;
          const d = 0.64;
          const cur = phs[i];
          const nxt = phs[i + 1];
          const curBar = rows[i].querySelector<HTMLElement>('.hww-bar');
          const curInk = rows[i].querySelector<HTMLElement>('.hww-ink');
          const nxtInk = rows[i + 1].querySelector<HTMLElement>('.hww-ink');
          const curSh = cur.querySelector<HTMLElement>('.hww-sh');
          const nxtImg = nxt.querySelector<HTMLElement>('img');

          if (curBar) {
            tl.fromTo(curBar, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, i);
          }

          tl.to(nxt, { yPercent: 0, duration: d }, t);
          if (nxtImg) tl.to(nxtImg, { yPercent: 0, scale: 1, duration: d }, t);
          tl.to(cur, { yPercent: -18, scale: 0.9, duration: d }, t);
          if (curSh) tl.to(curSh, { opacity: 0.7, duration: d }, t);

          tl.to(
            cs[i].querySelectorAll('.hww-ln > *'),
            { yPercent: -120, stagger: 0.04, duration: d * 0.55, ease: 'power2.in' },
            t
          ).to(
            cs[i + 1].querySelectorAll('.hww-ln > *'),
            { yPercent: 0, stagger: 0.05, duration: d * 0.6, ease: 'power3.out' },
            t + d * 0.45
          );

          tl.to(rows[i], { opacity: 0.42, duration: d * 0.6 }, t);
          if (curInk) {
            tl.to(curInk, { scaleY: 0, transformOrigin: 'bottom', duration: d * 0.5 }, t);
          }
          tl.to(rows[i + 1], { opacity: 1, duration: d * 0.6 }, t + d * 0.3);
          if (nxtInk) {
            tl.fromTo(
              nxtInk,
              { scaleY: 0, transformOrigin: 'top' },
              { scaleY: 1, duration: d * 0.5 },
              t + d * 0.4
            );
          }

          if (numCol) {
            tl.to(numCol, { yPercent: -(i + 1) * 25, duration: d, ease: 'expo.inOut' }, t);
          }
          if (twEl) {
            tl.to(twEl, { yPercent: -(i + 1) * 25, duration: d * 0.8 }, t + d * 0.2);
          }
          if (kwEl) {
            tl.to(kwEl, { yPercent: -(i + 1) * 25, duration: d * 0.8 }, t + d * 0.2);
          }
          if (cprogEl) {
            tl.to(cprogEl, { scaleX: (i + 2) / N, duration: d }, t);
          }

          tl.addLabel(`s${i + 1}`, i + 1);
        }

        const lastBar = rows[N - 1].querySelector<HTMLElement>('.hww-bar');
        if (lastBar) {
          tl.fromTo(lastBar, { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: 'none' }, N - 1);
        }

        let lastActive = 0;
        const st = ScrollTrigger.create({
          trigger: pinEl,
          start: 'top top',
          end: () => `+=${window.innerHeight * (N - 1) * 0.95}`,
          pin: true,
          scrub: 0.7,
          snap: {
            snapTo: 'labelsDirectional',
            duration: { min: 0.25, max: 0.6 },
            delay: 0.08,
            ease: 'power2.inOut',
          },
          animation: tl,
          onUpdate: () => {
            const active = Math.min(N - 1, Math.max(0, Math.round(tl.time())));
            if (active !== lastActive) {
              lastActive = active;
              rows.forEach((r, idx) => r.setAttribute('aria-selected', String(idx === active)));
            }
          },
        });

        const cleanups: Array<() => void> = [];
        rows.forEach((r, i) => {
          const handler = () => {
            const labelTime = tl.labels[`s${i}`] ?? 0;
            const y = st.start + (st.end - st.start) * (labelTime / tl.duration());
            const lenis = (
              window as unknown as {
                __adspeekLenis?: { scrollTo?: (target: number) => void } | null;
              }
            ).__adspeekLenis;
            if (lenis && typeof lenis.scrollTo === 'function') {
              lenis.scrollTo(y);
            } else {
              window.scrollTo({ top: y, behavior: 'smooth' });
            }
          };
          r.addEventListener('click', handler);
          cleanups.push(() => r.removeEventListener('click', handler));
        });

        // Entry animations (one-shot, plays on enter, reverses on leave back)
        const introTargets = [
          root.querySelector('.hww-left .hww-eyebrow'),
          root.querySelector('.hww-left h2'),
          root.querySelector('.hww-left .hww-intro'),
          listEl,
          root.querySelector('.hww-left .hww-ctas'),
        ].filter(Boolean) as HTMLElement[];

        if (introTargets.length > 0) {
          gsap.from(introTargets, {
            y: 40,
            opacity: 0,
            stagger: 0.06,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: root,
              start: 'top 75%',
              toggleActions: 'play none none reverse',
            },
          });
        }

        if (stageEl) {
          gsap.from(stageEl, {
            clipPath: 'inset(18% 12% 18% 12% round 30px)',
            scale: 0.94,
            duration: 1.2,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: root,
              start: 'top 70%',
              toggleActions: 'play none none reverse',
            },
          });
        }

        if (cardEl) {
          gsap.from(cardEl, {
            y: 80,
            opacity: 0,
            duration: 1,
            delay: 0.25,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: root,
              start: 'top 70%',
              toggleActions: 'play none none reverse',
            },
          });
        }

        if (numEl) {
          gsap.from(numEl, {
            x: -40,
            opacity: 0,
            duration: 1,
            delay: 0.15,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: root,
              start: 'top 70%',
              toggleActions: 'play none none reverse',
            },
          });
        }

        return () => {
          cleanups.forEach((fn) => fn());
        };
      });

      mm.add('(max-width: 1099px) and (prefers-reduced-motion: no-preference)', () => {
        const railEl = root.querySelector<HTMLElement>('.hww-rail');
        const railFill = root.querySelector<HTMLElement>('.hww-rail-fill');
        const steps = Array.from(root.querySelectorAll<HTMLElement>('.hww-st'));

        if (railEl && railFill) {
          gsap.fromTo(
            railFill,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: railEl,
                start: 'top 70%',
                end: 'bottom 60%',
                scrub: 0.3,
              },
            }
          );
        }

        steps.forEach((stEl) => {
          ScrollTrigger.create({
            trigger: stEl,
            start: 'top 62%',
            end: () => ScrollTrigger.maxScroll(window) + 1,
            toggleClass: { targets: stEl, className: 'is-on' },
          });

          const im = stEl.querySelector<HTMLElement>('.hww-st-im');
          const img = stEl.querySelector<HTMLElement>('.hww-st-im img');
          const hd = stEl.querySelector<HTMLElement>('.hww-st-hd');
          const lis = Array.from(stEl.querySelectorAll<HTMLElement>('li'));

          if (im) {
            gsap.from(im, {
              clipPath: 'inset(0 0 100% 0 round 22px)',
              duration: 0.9,
              ease: 'power3.out',
              scrollTrigger: { trigger: stEl, start: 'top 85%', once: true },
            });
          }

          if (img) {
            gsap.from(img, {
              scale: 1.18,
              duration: 1.3,
              ease: 'power3.out',
              scrollTrigger: { trigger: stEl, start: 'top 85%', once: true },
            });
          }

          const textTargets = [hd, ...lis].filter(Boolean) as HTMLElement[];
          if (textTargets.length > 0) {
            gsap.from(textTargets, {
              y: 24,
              opacity: 0,
              stagger: 0.06,
              duration: 0.6,
              ease: 'power3.out',
              scrollTrigger: { trigger: stEl, start: 'top 80%', once: true },
            });
          }
        });
      });

      return () => {
        mm.revert();
      };
    },
    { scope: rootRef }
  );

  return (
    <section
      ref={rootRef}
      id="process"
      aria-labelledby="hww-title"
      className="relative bg-v4-blue text-white v4-dots overflow-hidden"
    >
      {/* DESKTOP (>=1100px, motion enabled): pinned, scroll-driven */}
      <div className="hww-pin hidden desk:grid motion-reduce:!hidden relative h-screen min-h-[720px] max-w-[1360px] mx-auto px-[48px] pt-[64px] pb-[44px] grid-cols-[5fr_7fr] gap-[56px]">
        <div className="hww-left">
          <div className="hww-eyebrow flex items-center gap-[10px] font-ui font-extrabold text-[12.5px] tracking-[0.16em] uppercase text-v4-lime">
            <EyebrowStar />
            How we work
          </div>

          <h2
            id="hww-title"
            className="font-display uppercase font-normal text-[clamp(52px,6.2vw,92px)] leading-[0.92] mt-[16px] mb-[18px] text-white"
          >
            From vision
            <br />
            to <em className="not-italic text-v4-lime">revenue.</em>
          </h2>

          <p className="hww-intro text-[16.5px] leading-[1.6] text-white/82 max-w-[460px]">
            Four steps, each one a level up. Most stores go live in 3–5 weeks and ads start in 7
            days. You always know what&apos;s happening and why.
          </p>

          <div
            className="hww-list mt-[34px] flex flex-col border-t border-white/[0.18]"
            role="tablist"
            aria-label="Steps"
          >
            {STEPS.map((step, i) => (
              <button
                key={step.num}
                type="button"
                role="tab"
                data-i={i}
                aria-selected={i === 0}
                className="hww-row relative grid grid-cols-[46px_1fr_auto] items-center gap-[8px] py-[17px] pl-[18px] pr-0 border-b border-white/[0.18] cursor-pointer bg-transparent border-x-0 border-t-0 text-white text-left focus-visible:outline-2 focus-visible:outline-v4-lime focus-visible:outline-offset-4"
              >
                <i
                  aria-hidden="true"
                  className="hww-ink absolute left-0 top-[14px] bottom-[14px] w-[3px] bg-v4-lime scale-y-0 origin-top"
                />
                <span className="font-bold text-[13px] opacity-60">{step.num}</span>
                <span className="font-display uppercase text-[30px] leading-none tracking-[0.005em]">
                  {step.title}
                </span>
                <span className="font-bold text-[12px] px-[11px] py-[6px] rounded-full border border-white/30">
                  {step.time}
                </span>
                <i
                  aria-hidden="true"
                  className="hww-bar absolute left-[18px] right-0 -bottom-[1px] h-[2px] bg-v4-lime scale-x-0 origin-left"
                />
              </button>
            ))}
          </div>

          <div className="hww-ctas mt-[26px] flex items-center gap-[12px] flex-wrap">
            <Button
              href="/start"
              variant="lime"
              size="md"
              onClick={() =>
                pushDataLayer('cta_click', { location: 'process', cta: 'book_discovery' })
              }
            >
              Book the discovery call
            </Button>
            <span className="font-extrabold text-[11px] tracking-[0.13em] uppercase px-[12px] py-[9px] rounded-full bg-[#0E0F13]/[0.35] border border-white/20 whitespace-nowrap">
              Growth, one level at a time
            </span>
          </div>
        </div>

        <div className="hww-right relative flex items-center justify-end">
          <div
            aria-hidden="true"
            className="hww-num absolute top-[8%] font-display text-[clamp(120px,13vw,200px)] leading-none h-[1em] overflow-hidden text-transparent"
            style={{
              right: 'calc(min(78vh, 700px) * 0.8 + 22px)',
              WebkitTextStroke: '2px rgba(255,255,255,0.55)',
            }}
          >
            <div className="hww-num-col flex flex-col will-change-transform">
              {STEPS.map((s) => (
                <span key={s.num} className="h-[1em]">
                  {s.num}
                </span>
              ))}
            </div>
            <small
              className="absolute -right-[4px] bottom-[0.16em] text-white/60 font-ui font-bold text-[15px]"
              style={{ WebkitTextStroke: '0' }}
            >
              /04
            </small>
          </div>

          <div
            className="hww-stage relative aspect-[4/5] rounded-[30px] overflow-hidden bg-v4-ink"
            style={{
              height: 'min(78vh, 700px)',
              boxShadow: '0 40px 80px -30px rgba(0,0,0,0.55)',
            }}
          >
            <div>
              {STEPS.map((step, i) => (
                <div
                  key={step.num}
                  className="hww-ph absolute inset-0 overflow-hidden will-change-transform"
                >
                  <img
                    src={step.photo}
                    alt={step.title}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    className="absolute inset-0 w-full h-full object-cover will-change-transform"
                  />
                  <i
                    aria-hidden="true"
                    className="hww-sh absolute inset-0 bg-v4-ink opacity-0 pointer-events-none"
                  />
                </div>
              ))}
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[45%] pointer-events-none"
              style={{ background: 'linear-gradient(0deg, rgba(14,15,19,0.55), transparent)' }}
            />
            <div className="absolute left-[18px] top-[18px] z-[3] flex gap-[8px]">
              <span
                className="leading-[1.2] backdrop-blur-[8px] text-white font-bold text-[12px] px-[12px] py-[7px] rounded-full"
                style={{ background: 'rgba(14, 15, 19, 0.72)' }}
              >
                <span className="inline-block h-[1.2em] leading-[1.2em] overflow-hidden align-top">
                  <b className="hww-tw flex flex-col font-bold will-change-transform">
                    {STEPS.map((step) => (
                      <i key={step.num} className="not-italic h-[1.2em] leading-[1.2em]">
                        {step.time}
                      </i>
                    ))}
                  </b>
                </span>
              </span>
            </div>
          </div>

          <div
            aria-live="polite"
            className="hww-card absolute bottom-[7%] w-[330px] z-[4] bg-v4-off text-v4-ink rounded-[24px] px-[22px] pt-[22px] pb-[20px]"
            style={{
              right: 'calc(min(78vh, 700px) * 0.8 - 300px)',
              boxShadow: '0 30px 60px -20px rgba(0,0,0,0.45)',
            }}
          >
            <div className="flex justify-between items-center font-extrabold text-[11.5px] tracking-[0.14em] uppercase text-v4-blue mb-[10px]">
              <span>
                Step{' '}
                <span className="inline-block h-[1.2em] leading-[1.2em] overflow-hidden align-top">
                  <b className="hww-kw flex flex-col font-extrabold will-change-transform">
                    {STEPS.map((step) => (
                      <i key={step.num} className="not-italic h-[1.2em] leading-[1.2em]">
                        {step.num}
                      </i>
                    ))}
                  </b>
                </span>{' '}
                of 04
              </span>
              <span className="w-[90px] h-[4px] rounded-[4px] bg-v4-blue/15 overflow-hidden">
                <i
                  className="hww-cprog block h-full bg-v4-blue origin-left"
                  style={{ transform: 'scaleX(0.25)' }}
                />
              </span>
            </div>

            <div className="relative">
              {STEPS.map((step, i) => (
                <div
                  key={step.num}
                  className={`hww-cs ${i === 0 ? 'relative' : 'absolute inset-x-0 top-0'}`}
                >
                  <div className="hww-ln overflow-hidden mb-[12px]">
                    <h3 className="font-display uppercase font-normal text-[30px] leading-[1.05] will-change-transform">
                      {step.title}
                    </h3>
                  </div>
                  <ul className="list-none flex flex-col gap-[8px]">
                    {step.points.map((pt) => (
                      <li key={pt} className="hww-ln overflow-hidden">
                        <span className="flex gap-[10px] items-start text-[14.5px] leading-[1.4] font-medium will-change-transform">
                          <TickBadge />
                          <span>{pt}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* TABLET (<1100px) / MOBILE / REDUCED MOTION: stacked timeline */}
      <div className="hww-stack block desk:hidden motion-reduce:!block relative max-w-[760px] mx-auto px-[20px] pt-[72px] pb-[64px] tab:px-[32px] tab:pt-[88px] tab:pb-[72px] motion-reduce:!py-[80px] motion-reduce:!px-[32px]">
        <div className="flex items-center gap-[10px] font-ui font-extrabold text-[12.5px] tracking-[0.16em] uppercase text-v4-lime">
          <EyebrowStar />
          How we work
        </div>

        <h2 className="font-display uppercase font-normal text-[clamp(46px,12vw,72px)] leading-[0.92] mt-[16px] mb-[18px] text-white">
          From vision
          <br />
          to <em className="not-italic text-v4-lime">revenue.</em>
        </h2>

        <p className="text-[16.5px] leading-[1.6] text-white/82 max-w-[460px]">
          Four steps, each one a level up. Most stores go live in 3–5 weeks and ads start in 7
          days. You always know what&apos;s happening and why.
        </p>

        <div className="hww-rail relative mt-[36px] pl-[34px]">
          <div className="absolute left-[9px] top-[8px] bottom-[8px] w-[2px] bg-white/20">
            <i
              aria-hidden="true"
              className="hww-rail-fill absolute inset-0 bg-v4-lime origin-top motion-reduce:!scale-y-100"
              style={{ transform: 'scaleY(0)' }}
            />
          </div>

          <div>
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="hww-st group relative mb-[34px] last:mb-0 tab:grid tab:grid-cols-2 tab:gap-[22px] tab:items-start"
              >
                <i
                  aria-hidden="true"
                  className="hww-dot absolute -left-[34px] top-[6px] w-[20px] h-[20px] rounded-full bg-v4-blue border-2 border-white/45 transition-colors duration-300 group-[.is-on]:bg-v4-lime group-[.is-on]:border-v4-lime motion-reduce:!bg-v4-lime motion-reduce:!border-v4-lime"
                />
                <div className="hww-st-hd flex items-center justify-between gap-[10px] mb-[12px] tab:col-span-2 tab:mb-0">
                  <b className="font-display uppercase font-normal text-[30px] leading-none">
                    {step.title}
                  </b>
                  <span className="font-bold text-[12px] px-[11px] py-[6px] rounded-full border border-white/30 whitespace-nowrap">
                    {step.time}
                  </span>
                </div>
                <div className="hww-st-im relative rounded-[22px] overflow-hidden aspect-[16/10] tab:aspect-[4/3] bg-v4-ink">
                  <img
                    src={step.photo}
                    alt={step.title}
                    loading="lazy"
                    className="w-full h-full object-cover block"
                  />
                  <em
                    aria-hidden="true"
                    className="not-italic absolute right-[14px] bottom-[6px] font-display text-[84px] leading-none text-transparent"
                    style={{ WebkitTextStroke: '1.5px rgba(255,255,255,0.8)' }}
                  >
                    {step.num}
                  </em>
                </div>
                <ul className="list-none mt-[14px] tab:mt-0 grid gap-[8px]">
                  {step.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex gap-[10px] text-[15px] leading-[1.45] text-white/90"
                    >
                      <TickBadge />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-[34px] flex items-center gap-[14px] flex-wrap">
          <Button
            href="/start"
            variant="lime"
            onClick={() =>
              pushDataLayer('cta_click', { location: 'process', cta: 'book_discovery' })
            }
          >
            Book the discovery call
          </Button>
        </div>
      </div>
    </section>
  );
}

export default HowWeWork;
