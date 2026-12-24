'use client';

import React, { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import { SAFEGUARDS_GROUPS, SAFEGUARDS_INTRO } from '@/content/v4/safeguards';
import { Highlight } from '@/components/v4/ui';

type MockKey = 'scope' | 'plan' | 'preview' | 'gates' | 'chat' | 'check' | 'watch' | 'own';

type DockItem = {
  p: number;
  t: string;
  l: string;
  x: string;
  m: MockKey;
};

const PHASES = SAFEGUARDS_GROUPS.map((g) => g.title);
const PHASE_COLORS = ['#D7FF3A', '#2540FF', '#F1F1EC'] as const;

const DOCK_LABELS: Record<string, string> = {
  '01': 'Scope in writing',
  '02': 'Plan from your numbers',
  '03': 'Live preview link',
  '04': 'You approve each stage',
  '05': 'One lead, one group',
  '06': 'Launch checklist',
  '07': 'Launch-day watch',
  '08': 'Everything in your name',
};

const ICON_TO_MOCK: Record<string, MockKey> = {
  scope: 'scope',
  plan: 'plan',
  eye: 'preview',
  gate: 'gates',
  chat: 'chat',
  check: 'check',
  watch: 'watch',
  key: 'own',
};

const ITEMS: DockItem[] = SAFEGUARDS_GROUPS.flatMap((group, pIdx) =>
  group.cards.map((card) => ({
    p: pIdx,
    t: card.title,
    l: DOCK_LABELS[card.number] || card.title,
    x: card.text,
    m: ICON_TO_MOCK[card.icon] || 'scope',
  }))
);

function Glyph({ m, color }: { m: MockKey; color: string }) {
  switch (m) {
    case 'scope':
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 2.8h8l4 4V21H6z" />
          <path d="M14 2.8v4h4" />
          <path d="M9 11h6M9 14.5h6" />
          <path d="M8.5 18.2c1-.9 1.6-1 2.2-.3.5.6 1 .6 1.7-.2" />
        </svg>
      );
    case 'plan':
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="13" r="8" />
          <circle cx="11" cy="13" r="4.4" />
          <circle cx="11" cy="13" r="1.2" fill={color} />
          <path d="M11 13l9-9M16.5 4H20v3.5" />
        </svg>
      );
    case 'preview':
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
          <circle cx="12" cy="12" r="3.2" fill={color} />
        </svg>
      );
    case 'gates':
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 3v18M20 3v18M4 7h16" />
          <path d="M8.5 13.5l2.5 2.5 4.5-5" />
        </svg>
      );
    case 'chat':
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H10l-5 4v-4H4z" />
          <path d="M8 9.5h8M8 12.5h5" />
        </svg>
      );
    case 'check':
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M8 8l1.2 1.2L11.5 7M8 13l1.2 1.2 2.3-2.2M13.5 8H16M13.5 13H16M8 17.5h8" />
        </svg>
      );
    case 'watch':
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="13.5" r="7.5" />
          <path d="M12 13.5V9.5M12 13.5l2.6 1.6M9.5 2.5h5M12 2.5V6M18.5 6.5l1.5-1.5" />
        </svg>
      );
    case 'own':
      return (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="8" cy="15.5" r="4.5" />
          <path d="M11.2 12.3L20 3.5M16.5 7l2.5 2.5M14 9.5l2 2" />
        </svg>
      );
  }
}

function TickBadge({ color = '#0E0F13' }: { color?: string }) {
  return (
    <span className="inline-grid place-items-center w-[20px] h-[20px] rounded-full bg-[#D7FF3A] shrink-0">
      <svg width="11" height="11" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M5 12.5l4.5 4.5L19 7.5"
          stroke={color}
          strokeWidth="3.4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function CrossBadge() {
  return (
    <span className="inline-grid place-items-center w-[20px] h-[20px] rounded-full bg-[#FFE1E1] shrink-0">
      <svg width="10" height="10" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" stroke="#D43B3B" strokeWidth="3.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function SkeletonBar({ w, dark }: { w: string; dark?: boolean }) {
  return (
    <div
      className="h-[9px] rounded-[6px]"
      style={{ width: w, background: dark ? '#CFCFC8' : '#E4E4DE' }}
    />
  );
}

const PAPER_STYLE: React.CSSProperties = {
  position: 'absolute',
  background: '#fff',
  borderRadius: '16px',
  boxShadow: '0 18px 40px -18px rgba(14,15,19,.35), 0 0 0 1px rgba(14,15,19,.06)',
};

const LBL_STYLE: React.CSSProperties = {
  fontWeight: 800,
  fontSize: '10.5px',
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: '#2540FF',
};

const PILL_STYLE: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  padding: '6px 11px',
  borderRadius: '999px',
  fontWeight: 700,
  fontSize: '12px',
};

function MockVisual({ m }: { m: MockKey }) {
  switch (m) {
    case 'scope':
      return (
        <div style={{ ...PAPER_STYLE, left: 70, top: 6, width: 380, height: 288, padding: '22px 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <b style={{ fontSize: 15 }}>Scope of work</b>
            <span style={LBL_STYLE}>Your brand</span>
          </div>
          <div style={{ marginTop: 16, display: 'grid', gap: 12 }}>
            <div className="a" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <TickBadge />
              <b style={{ width: 118 }}>What you get</b>
              <SkeletonBar w="120px" />
            </div>
            <div className="a" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <CrossBadge />
              <b style={{ width: 118 }}>What you don’t</b>
              <SkeletonBar w="90px" />
            </div>
            <div className="a" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span className="inline-grid place-items-center w-[20px] h-[20px] rounded-full shrink-0" style={{ background: '#DDE2FF' }}>
                <svg width="11" height="11" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="8" r="4" fill="#2540FF" />
                  <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" fill="#2540FF" />
                </svg>
              </span>
              <b style={{ width: 118 }}>Who does what</b>
              <SkeletonBar w="104px" />
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 24,
              right: 24,
              bottom: 22,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              borderTop: '1px dashed #CFCFC8',
              paddingTop: 14,
            }}
          >
            <div>
              <div style={{ ...LBL_STYLE, color: '#8a8d96' }}>Signed by you</div>
              <svg width="150" height="40" viewBox="0 0 150 40" aria-hidden="true">
                <path
                  className="sig"
                  d="M4 30c10-18 18-24 22-16 3 7-6 16-2 14 7-3 12-20 18-18 5 2-3 18 3 17 6-1 10-12 15-11 5 1 0 11 5 10 8-1 14-9 22-8 9 1 6 8 14 6 9-2 18-8 40-9"
                  fill="none"
                  stroke="#2540FF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset="1"
                />
              </svg>
            </div>
            <span className="a" style={{ ...PILL_STYLE, background: '#D7FF3A' }}>
              <TickBadge /> Signed
            </span>
          </div>
        </div>
      );

    case 'plan':
      return (
        <>
          <div style={{ ...PAPER_STYLE, left: 28, top: 20, width: 250, height: 260, padding: 20 }}>
            <div style={LBL_STYLE}>Audit first</div>
            {['Store', 'Ads', 'Tracking'].map((k) => (
              <div key={k} style={{ marginTop: 18 }}>
                <b>{k}</b>
                <div style={{ marginTop: 8, height: 8, borderRadius: 6, background: '#E4E4DE', overflow: 'hidden' }}>
                  <i
                    className="a scan"
                    style={{
                      display: 'block',
                      height: '100%',
                      width: '100%',
                      background: '#2540FF',
                      transformOrigin: 'left',
                      transform: 'scaleX(0)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div style={{ ...PAPER_STYLE, left: 300, top: 58, width: 196, height: 184, padding: 18, background: '#0E0F13', color: '#fff' }}>
            <div style={{ ...LBL_STYLE, color: '#D7FF3A' }}>Changes that matter</div>
            {[1, 2, 3].map((i) => (
              <div key={i} className="a" style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 14 }}>
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 8,
                    background: '#D7FF3A',
                    color: '#0E0F13',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 800,
                    fontSize: 12,
                  }}
                >
                  {i}
                </span>
                <SkeletonBar w={['92px', '70px', '84px'][i - 1]} dark />
              </div>
            ))}
          </div>
        </>
      );

    case 'preview':
      return (
        <div style={{ ...PAPER_STYLE, left: 40, top: 4, width: 440, height: 292, overflow: 'hidden' }}>
          <div style={{ height: 40, background: '#EDEDE7', display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px' }}>
            <i style={{ width: 10, height: 10, borderRadius: '50%', background: '#FF6159' }} />
            <i style={{ width: 10, height: 10, borderRadius: '50%', background: '#FFBD2E' }} />
            <i style={{ width: 10, height: 10, borderRadius: '50%', background: '#28C840' }} />
            <div
              style={{
                marginLeft: 10,
                flex: 1,
                height: 24,
                borderRadius: 8,
                background: '#fff',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '0 10px',
                fontSize: 12,
                fontWeight: 600,
                color: '#555',
              }}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="5" y="10" width="14" height="10" rx="2" fill="#777" />
                <path d="M8 10V7a4 4 0 018 0v3" stroke="#777" strokeWidth="2" fill="none" />
              </svg>
              preview.adspeek.in/your-brand
            </div>
            <span style={{ ...PILL_STYLE, background: '#E5F9EE', color: '#0b7a3d', padding: '4px 9px', fontSize: 11 }}>
              <i className="sg-dotl" />
              Live
            </span>
          </div>
          <div style={{ padding: 16 }}>
            <div
              className="a"
              style={{
                height: 96,
                borderRadius: 12,
                background: 'linear-gradient(120deg,#2540FF,#5B70FF)',
                display: 'flex',
                alignItems: 'flex-end',
                padding: 14,
              }}
            >
              <div style={{ height: 14, width: 140, borderRadius: 6, background: 'rgba(255,255,255,.85)' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginTop: 12 }}>
              {[0, 1, 2, 3].map((k) => (
                <div key={k} className="a">
                  <div style={{ height: 74, borderRadius: 10, background: '#EDEDE7' }} />
                  <SkeletonBar w="80%" />
                  <div style={{ height: 6 }} />
                  <SkeletonBar w="50%" dark />
                </div>
              ))}
            </div>
          </div>
          <svg className="cur" width="22" height="22" viewBox="0 0 24 24" style={{ position: 'absolute', left: 300, top: 200 }} aria-hidden="true">
            <path d="M4 3l7 18 2.5-7.5L21 11z" fill="#0E0F13" stroke="#fff" strokeWidth="1.5" />
          </svg>
        </div>
      );

    case 'gates':
      return (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0 }}>
          {['Design', 'Build', 'Launch'].map((g, i) => (
            <React.Fragment key={g}>
              {i > 0 && (
                <div style={{ width: 44, height: 3, background: '#CFCFC8', position: 'relative', overflow: 'hidden' }}>
                  <i
                    className="a link"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: '#0E0F13',
                      transformOrigin: 'left',
                      transform: 'scaleX(0)',
                    }}
                  />
                </div>
              )}
              <div
                className="a gate"
                style={{
                  ...PAPER_STYLE,
                  position: 'relative',
                  width: 132,
                  height: 170,
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={LBL_STYLE}>Gate {i + 1}</div>
                <b style={{ fontFamily: 'var(--font-display), Anton, sans-serif', fontWeight: 400, fontSize: 26, textTransform: 'uppercase' }}>
                  {g}
                </b>
                {i < 2 ? (
                  <span style={{ ...PILL_STYLE, background: '#D7FF3A', justifyContent: 'center' }}>
                    <TickBadge /> Your yes
                  </span>
                ) : (
                  <span style={{ ...PILL_STYLE, background: '#0E0F13', color: '#fff', justifyContent: 'center' }}>
                    Approve?
                  </span>
                )}
              </div>
            </React.Fragment>
          ))}
        </div>
      );

    case 'chat':
      return (
        <div style={{ ...PAPER_STYLE, left: 80, top: 0, width: 360, height: 300, overflow: 'hidden', background: '#EFEAE2' }}>
          <div style={{ height: 54, background: '#0E0F13', color: '#fff', display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px' }}>
            <span style={{ width: 32, height: 32, borderRadius: '50%', background: '#2540FF', display: 'grid', placeItems: 'center' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 0c.9 6.7 4.3 10.4 12 12-7.7 1.6-11.1 5.3-12 12-.9-6.7-4.3-10.4-12-12C7.7 10.4 11.1 6.7 12 0z" fill="#D7FF3A" />
              </svg>
            </span>
            <div>
              <b style={{ fontSize: 13.5 }}>Your Brand × adspeek</b>
              <div style={{ fontSize: 11, opacity: 0.65 }}>Your project lead</div>
            </div>
          </div>
          <div style={{ padding: 14, display: 'grid', gap: 10 }}>
            <div className="a" style={{ justifySelf: 'start', maxWidth: 250, background: '#fff', borderRadius: '4px 14px 14px 14px', padding: '10px 12px' }}>
              <div style={{ ...LBL_STYLE, fontSize: 9.5 }}>Project lead</div>
              <div style={{ marginTop: 4, fontSize: 13, lineHeight: 1.4 }}>Preview is updated. Have a look when you get a minute.</div>
            </div>
            <div className="a" style={{ justifySelf: 'end', maxWidth: 220, background: '#D7FF3A', borderRadius: '14px 4px 14px 14px', padding: '10px 12px' }}>
              <div style={{ ...LBL_STYLE, fontSize: 9.5, color: '#4a5a00' }}>You</div>
              <div style={{ marginTop: 4, fontSize: 13, lineHeight: 1.4 }}>Looks good, go ahead.</div>
            </div>
            <div className="a" style={{ justifySelf: 'start', background: '#fff', borderRadius: '4px 14px 14px 14px', padding: '12px 14px', display: 'flex', gap: 5 }}>
              {[0, 1, 2].map((i) => (
                <i key={i} className="typing" style={{ width: 7, height: 7, borderRadius: '50%', background: '#9a9da6' }} />
              ))}
            </div>
          </div>
        </div>
      );

    case 'check':
      return (
        <div style={{ ...PAPER_STYLE, left: 100, top: 0, width: 320, height: 300, padding: '20px 22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <b style={{ fontSize: 15 }}>Launch checklist</b>
            <span style={LBL_STYLE}>Real phones</span>
          </div>
          <div style={{ marginTop: 10, display: 'grid', gap: 5 }}>
            {['Payments', 'COD', 'Taxes', 'Shipping', 'Pixels', 'Speed', 'Mobile'].map((k) => (
              <div key={k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #EFEFEA' }}>
                <b style={{ fontWeight: 600 }}>{k}</b>
                <span className="a ck">
                  <TickBadge />
                </span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'watch': {
      const sparkPaths = [
        'M0 26 L30 22 L55 24 L80 14 L110 18 L140 9 L170 13 L200 6 L230 8',
        'M0 20 L30 22 L60 16 L90 18 L120 12 L150 14 L180 9 L230 10',
        'M0 24 L25 20 L55 21 L85 15 L115 16 L145 10 L175 12 L205 7 L230 6',
      ];
      return (
        <div style={{ ...PAPER_STYLE, left: 50, top: 10, width: 420, height: 280, padding: '20px 22px', background: '#0E0F13', color: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <b style={{ fontSize: 15 }}>Launch week</b>
            <span style={{ ...PILL_STYLE, background: 'rgba(255,255,255,.1)', color: '#fff', fontSize: 11 }}>
              <i className="sg-dotl" />
              Watching
            </span>
          </div>
          {['Orders', 'Payments', 'Tracking'].map((k, i) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 20 }}>
              <b style={{ width: 76, fontWeight: 600 }}>{k}</b>
              <svg width="230" height="34" viewBox="0 0 230 34" aria-hidden="true">
                <path
                  className="a spark"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset="1"
                  d={sparkPaths[i]}
                  fill="none"
                  stroke="#D7FF3A"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="a" style={{ ...PILL_STYLE, background: 'rgba(24,201,100,.15)', color: '#5BE59A', fontSize: 11, marginLeft: 'auto' }}>
                OK
              </span>
            </div>
          ))}
        </div>
      );
    }

    case 'own':
      return (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', alignContent: 'center', padding: '0 40px' }}>
          {['Store', 'Domain', 'Ad accounts', 'Code', 'Files'].map((k) => (
            <div
              key={k}
              className="a own"
              style={{
                ...PAPER_STYLE,
                position: 'relative',
                width: 138,
                height: 96,
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <b style={{ fontSize: 14 }}>{k}</b>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0E0F13" strokeWidth="2" aria-hidden="true">
                  <circle cx="8" cy="15" r="4" />
                  <path d="M11 12l8-8M16 7l2 2M14 9l2 2" />
                </svg>
              </div>
              <span style={{ ...PILL_STYLE, background: '#D7FF3A', fontSize: 11, alignSelf: 'flex-start' }}>
                Owner: You
              </span>
            </div>
          ))}
        </div>
      );
  }
}

function buildActTimeline(v: HTMLElement, m: MockKey) {
  const q = (s: string) => Array.from(v.querySelectorAll(s));
  const t = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });

  if (m === 'scope') {
    const rows = q('.a').filter((el) => el.tagName !== 'SPAN');
    t.from(rows, { x: -16, opacity: 0, stagger: 0.12, duration: 0.4 })
      .to(q('.sig'), { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' }, '-=.1')
      .from(q('span.a'), { scale: 0.6, opacity: 0, duration: 0.35, ease: 'back.out(2)' }, '-=.2');
  } else if (m === 'plan') {
    t.to(q('.scan'), { scaleX: 1, stagger: 0.15, duration: 0.6, ease: 'power2.inOut' }).from(
      q('div.a'),
      { x: 20, opacity: 0, stagger: 0.1, duration: 0.4 },
      '-=.2'
    );
  } else if (m === 'preview') {
    t.from(q('.a'), { y: 16, opacity: 0, stagger: 0.07, duration: 0.4 }).fromTo(
      q('.cur'),
      { x: -120, y: -60 },
      { x: 0, y: 0, duration: 0.8, ease: 'power2.inOut' },
      0
    );
  } else if (m === 'gates') {
    const g = q('.gate');
    const l = q('.link');
    if (g[0]) t.from(g[0], { y: 24, opacity: 0, duration: 0.35 });
    if (l[0]) t.to(l[0], { scaleX: 1, duration: 0.3 });
    if (g[1]) t.from(g[1], { y: 24, opacity: 0, duration: 0.35 });
    if (l[1]) t.to(l[1], { scaleX: 1, duration: 0.3 });
    if (g[2]) t.from(g[2], { y: 24, opacity: 0, duration: 0.35 });
  } else if (m === 'chat') {
    t.from(q('.a'), {
      y: 18,
      opacity: 0,
      scale: 0.96,
      stagger: 0.22,
      duration: 0.4,
      transformOrigin: '0 100%',
    }).to(q('.typing'), { y: -3, stagger: { each: 0.1, repeat: 1, yoyo: true }, duration: 0.18 }, '-=.1');
  } else if (m === 'check') {
    t.from(q('.ck'), { scale: 0, stagger: 0.08, duration: 0.3, ease: 'back.out(2.4)' });
  } else if (m === 'watch') {
    t.to(q('.spark'), { strokeDashoffset: 0, stagger: 0.12, duration: 0.7, ease: 'power2.inOut' }).from(
      q('span.a'),
      { scale: 0.6, opacity: 0, stagger: 0.1, duration: 0.3, ease: 'back.out(2)' },
      '-=.3'
    );
  } else if (m === 'own') {
    t.from(q('.own'), {
      y: 20,
      opacity: 0,
      rotate: () => gsap.utils.random(-4, 4),
      stagger: 0.08,
      duration: 0.45,
    });
  }

  return t;
}

export function SafeguardsDock() {
  const rootRef = useRef<HTMLElement>(null);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    setIsTouch(window.matchMedia('(hover: none)').matches);
  }, []);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const stage = root.querySelector<HTMLElement>('.sg-stage');
      const hello = root.querySelector<HTMLElement>('.sg-hello');
      const dock = root.querySelector<HTMLElement>('.sg-dock');
      const ics = Array.from(root.querySelectorAll<HTMLButtonElement>('.sg-ic'));
      const bls = Array.from(root.querySelectorAll<HTMLElement>('.sg-bl'));
      const mks = Array.from(root.querySelectorAll<HTMLElement>('.sg-mk'));
      const rings = Array.from(root.querySelectorAll<SVGRectElement>('.sg-ring rect'));

      if (!stage || !hello || !dock || ics.length === 0 || bls.length === 0) return;

      const fit = () => {
        mks.forEach((m) => {
          const c = m.parentElement;
          if (!c) return;
          const k = Math.min(c.clientWidth / 540, c.clientHeight / 310, 1.08);
          m.style.transform = `translate(-50%, -50%) scale(${k})`;
        });
      };

      const ro = new ResizeObserver(fit);
      ro.observe(stage);
      fit();

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const touch = window.matchMedia('(hover: none)').matches;
      const acts = bls.map((b, i) => buildActTimeline(b, ITEMS[i].m));

      let cur = -1;
      let auto = true;
      let timer: gsap.core.Tween | null = null;
      let ringTw: gsap.core.Tween | null = null;
      let idleT: ReturnType<typeof setTimeout> | null = null;
      let startT: ReturnType<typeof setTimeout> | null = null;
      let delayAct: gsap.core.Tween | null = null;
      let started = false;

      const show = (i: number) => {
        if (i === cur) return;
        const prev = cur;
        cur = i;

        ics.forEach((b, k) => {
          b.setAttribute('aria-selected', String(k === i));
          b.classList.toggle('is-on', k === i);
        });

        if (reduce) {
          gsap.set(ics, {
            opacity: (k: number) => (i < 0 || k === i ? 1 : 0.38),
            filter: 'none',
            scale: 1,
          });
          gsap.set(hello, { opacity: i < 0 ? 1 : 0, scale: 1, filter: 'none' });
          if (prev >= 0) gsap.set(bls[prev], { autoAlpha: 0 });
          if (i < 0) return;
          const b = bls[i];
          gsap.set(b, { autoAlpha: 1, x: 0, y: 0, scale: 1, rotate: 0 });
          acts[i].progress(1);
          return;
        }

        gsap.to(ics, {
          opacity: (k: number) => (i < 0 || k === i ? 1 : 0.38),
          filter: (k: number) => (i < 0 || k === i ? 'blur(0px)' : 'blur(1.5px)'),
          scale: (k: number) => (i < 0 || k === i ? 1 : 0.94),
          duration: 0.35,
          ease: 'power2.out',
          overwrite: 'auto',
        });

        gsap.to(hello, {
          opacity: i < 0 ? 1 : 0,
          scale: i < 0 ? 1 : 0.92,
          filter: i < 0 ? 'blur(0px)' : 'blur(8px)',
          duration: i < 0 ? 0.5 : 0.3,
          ease: 'power2.out',
          overwrite: 'auto',
        });

        if (prev >= 0) {
          const pb = bls[prev];
          gsap.to(pb, {
            autoAlpha: 0,
            scale: 0.85,
            y: 40,
            duration: 0.22,
            ease: 'power2.in',
            overwrite: 'auto',
          });
        }

        if (i < 0) return;

        const b = bls[i];
        const tileEl = ics[i].querySelector<HTMLElement>('.sg-tile');
        if (!tileEl) return;
        const icRect = tileEl.getBoundingClientRect();
        const stRect = stage.getBoundingClientRect();
        const brRect = b.getBoundingClientRect();

        const ox = icRect.left + icRect.width / 2 - (brRect.left + brRect.width / 2);
        const oy = icRect.top + icRect.height / 2 - (stRect.top + 120);

        acts[i].progress(0).pause();
        if (delayAct) delayAct.kill();

        gsap.fromTo(
          b,
          { autoAlpha: 0, x: ox, y: oy, scale: 0.12, rotate: ox > 0 ? 6 : -6 },
          {
            autoAlpha: 1,
            x: 0,
            y: 0,
            scale: 1,
            rotate: 0,
            duration: 0.62,
            ease: 'back.out(1.25)',
            overwrite: 'auto',
            transformOrigin: '50% 40%',
          }
        );

        gsap.fromTo(
          b.querySelectorAll('h3, p, .sg-ph'),
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.05, duration: 0.45, delay: 0.22, ease: 'power3.out', overwrite: 'auto' }
        );

        delayAct = gsap.delayedCall(0.32, () => {
          if (cur === i) acts[i].restart();
        });
      };

      const DUR = 3.4;

      const step = () => {
        if (!auto) return;
        const n = (cur + 1) % ITEMS.length;
        show(n);
        if (ringTw) ringTw.kill();
        if (rings.length) gsap.set(rings, { strokeDashoffset: 1 });

        if (reduce) {
          timer = gsap.delayedCall(DUR, step);
          return;
        }

        const targetRing = rings[n];
        if (targetRing) {
          ringTw = gsap.to(targetRing, {
            strokeDashoffset: 0,
            duration: DUR,
            ease: 'none',
            onComplete: step,
          });
        }
      };

      const stopAuto = () => {
        auto = false;
        if (ringTw) ringTw.kill();
        if (timer) timer.kill();
        if (rings.length) gsap.set(rings, { strokeDashoffset: 1 });
        if (idleT) clearTimeout(idleT);
      };

      const resumeLater = () => {
        if (idleT) clearTimeout(idleT);
        idleT = setTimeout(() => {
          auto = true;
          step();
        }, 4500);
      };

      const cleanups: Array<() => void> = [];

      ics.forEach((b, i) => {
        const onEnter = () => {
          if (touch) return;
          stopAuto();
          show(i);
        };
        const onFocus = () => {
          stopAuto();
          show(i);
        };
        const onClick = () => {
          stopAuto();
          show(i);
          resumeLater();
        };
        b.addEventListener('mouseenter', onEnter);
        b.addEventListener('focus', onFocus);
        b.addEventListener('click', onClick);
        cleanups.push(() => {
          b.removeEventListener('mouseenter', onEnter);
          b.removeEventListener('focus', onFocus);
          b.removeEventListener('click', onClick);
        });
      });

      const onDockLeave = () => {
        if (touch) return;
        resumeLater();
      };
      dock.addEventListener('mouseleave', onDockLeave);
      cleanups.push(() => dock.removeEventListener('mouseleave', onDockLeave));

      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              if (!started) {
                started = true;
                if (!reduce) {
                  gsap.from(hello.children, {
                    y: 40,
                    opacity: 0,
                    stagger: 0.08,
                    duration: 0.8,
                    ease: 'power3.out',
                  });
                  gsap.from(ics, {
                    y: 30,
                    opacity: 0,
                    stagger: 0.05,
                    duration: 0.6,
                    ease: 'back.out(1.6)',
                  });
                }
                startT = setTimeout(() => {
                  if (auto) step();
                }, 1600);
              } else if (auto && !ringTw?.isActive()) {
                step();
              }
            } else {
              if (ringTw) ringTw.pause();
            }
          });
        },
        { threshold: 0.45 }
      );
      io.observe(root);

      const onVis = () => {
        if (document.hidden && ringTw) ringTw.pause();
        else if (ringTw && auto) ringTw.resume();
      };
      document.addEventListener('visibilitychange', onVis);

      return () => {
        ro.disconnect();
        io.disconnect();
        document.removeEventListener('visibilitychange', onVis);
        cleanups.forEach((fn) => fn());
        if (idleT) clearTimeout(idleT);
        if (startT) clearTimeout(startT);
        if (ringTw) ringTw.kill();
        if (timer) timer.kill();
        if (delayAct) delayAct.kill();
        acts.forEach((a) => a.kill());
      };
    },
    { scope: rootRef }
  );

  let runningIndex = 0;

  return (
    <section
      ref={rootRef}
      id="safeguards"
      aria-labelledby="sg-title"
      className="relative bg-v4-dark text-white overflow-hidden py-[72px] px-[16px] pb-[64px] tab:py-[96px] tab:px-[24px] tab:pb-[88px] text-center"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'radial-gradient(60% 50% at 50% 42%, rgba(37, 64, 255, 0.16), transparent 70%)',
        }}
      />

      <div className="relative max-w-[1180px] mx-auto">
        <div className="sg-stage relative h-[400px] tab:h-[430px]">
          <div className="sg-hello absolute inset-0 flex flex-col items-center justify-center will-change-[transform,opacity,filter]">
            <div className="inline-flex items-center gap-[10px] font-extrabold text-[12.5px] tracking-[0.16em] uppercase text-v4-lime mb-[18px]">
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 0c.9 6.7 4.3 10.4 12 12-7.7 1.6-11.1 5.3-12 12-.9-6.7-4.3-10.4-12-12C7.7 10.4 11.1 6.7 12 0z"
                  fill="#D7FF3A"
                />
              </svg>
              {SAFEGUARDS_INTRO.eyebrow}
            </div>

            <h2
              id="sg-title"
              className="font-display font-normal uppercase text-[clamp(44px,12.6vw,64px)] tab:text-[clamp(50px,6.6vw,104px)] leading-[0.98]"
            >
              {SAFEGUARDS_INTRO.headingLead}
              <br />
              <Highlight>{SAFEGUARDS_INTRO.headingHighlight}</Highlight>
            </h2>

            <div className="font-script text-v4-lime text-[24px] tab:text-[30px] -rotate-[4deg] mt-[18px] flex items-center gap-[10px]">
              eight safeguards, built in
              <svg
                width="44"
                height="34"
                viewBox="0 0 44 34"
                className="mt-[12px]"
                aria-hidden="true"
              >
                <path
                  d="M4 4c10 2 22 8 28 22m0 0l-8-3m8 3l2-8"
                  fill="none"
                  stroke="#D7FF3A"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          <div className="sg-bloom absolute inset-0 pointer-events-none" aria-live="polite">
            {ITEMS.map((item, i) => (
              <div
                key={item.t}
                id={`bl${i}`}
                role="tabpanel"
                className="sg-bl absolute left-0 w-full tab:left-1/2 tab:w-[600px] tab:-ml-[300px] top-0 h-full flex flex-col items-center opacity-0 invisible"
              >
                <div className="sg-vv relative w-full h-[220px] tab:w-[560px] tab:h-[300px]">
                  <div className="sg-mk w-[520px] h-[300px] absolute left-1/2 top-1/2 origin-center text-[13px] text-v4-ink text-left">
                    <MockVisual m={item.m} />
                  </div>
                </div>
                <h3 className="font-display font-normal uppercase text-[30px] tab:text-[40px] leading-none mt-[12px] tab:mt-[18px]">
                  {item.t}
                </h3>
                <p className="text-[15px] tab:text-[16px] leading-[1.5] text-white/[0.74] max-w-[460px] mt-[8px] px-[6px] tab:px-0">
                  {item.x}
                </p>
                <span className="sg-ph inline-flex gap-[8px] items-center font-extrabold text-[11px] tracking-[0.14em] uppercase text-white/60 mt-[14px]">
                  <i
                    className="w-[7px] h-[7px] rounded-full"
                    style={{ background: PHASE_COLORS[item.p] }}
                  />
                  Phase {item.p + 1} · {PHASES[item.p]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          className="sg-dock relative grid grid-cols-4 gap-x-[6px] gap-y-[14px] mt-[18px] tab:grid-cols-[repeat(4,minmax(0,120px))] tab:justify-center tab:gap-[18px] tab:mt-[26px] desk:flex desk:justify-center desk:items-start desk:gap-[34px]"
          role="tablist"
          aria-label="Safeguards"
        >
          {SAFEGUARDS_GROUPS.map((group, pIdx) => (
            <div key={group.step} className="contents desk:flex desk:flex-col desk:items-center">
              <div className="hidden desk:flex items-center gap-[8px] font-extrabold text-[10.5px] tracking-[0.16em] uppercase text-white/[0.45] mb-[14px] w-full before:content-[''] before:flex-1 before:h-[1px] before:bg-[#2A2C34] after:content-[''] after:flex-1 after:h-[1px] after:bg-[#2A2C34]">
                {group.title}
              </div>

              <div className="contents desk:flex desk:gap-[18px]">
                {group.cards.map(() => {
                  const idx = runningIndex++;
                  const item = ITEMS[idx];
                  const tileBg = PHASE_COLORS[pIdx];
                  const iconColor = pIdx === 1 ? '#ffffff' : '#0E0F13';

                  return (
                    <button
                      key={item.t}
                      type="button"
                      role="tab"
                      aria-selected={false}
                      aria-controls={`bl${idx}`}
                      data-i={idx}
                      className="sg-ic group relative flex flex-col items-center gap-[10px] w-auto desk:w-[92px] bg-transparent border-0 text-white font-inherit cursor-pointer will-change-[transform,opacity,filter] focus-visible:outline-none"
                      style={{ WebkitTapHighlightColor: 'transparent' }}
                    >
                      <span
                        className="sg-tile relative w-[62px] h-[62px] rounded-[20px] tab:w-[76px] tab:h-[76px] tab:rounded-[24px] grid place-items-center transition-transform duration-[350ms] ease-[cubic-bezier(.2,.9,.3,1.4)] motion-reduce:transition-none group-hover:-translate-y-[6px] group-hover:scale-[1.06] group-[.is-on]:-translate-y-[6px] group-[.is-on]:scale-[1.06] group-focus-visible:outline-2 group-focus-visible:outline-v4-lime group-focus-visible:outline-offset-[5px]"
                        style={{
                          background: tileBg,
                          boxShadow:
                            'inset 0 1px 0 rgba(255,255,255,.55), inset 0 -6px 14px rgba(0,0,0,.18), 0 14px 28px -12px rgba(0,0,0,.7)',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-[inherit] pointer-events-none"
                          style={{
                            background:
                              'linear-gradient(180deg, rgba(255,255,255,.45), rgba(255,255,255,0) 46%)',
                          }}
                        />
                        <Glyph m={item.m} color={iconColor} />
                        <svg
                          className="sg-ring absolute -inset-[5px] tab:-inset-[6px] rounded-[24px] tab:rounded-[29px] pointer-events-none"
                          viewBox="0 0 88 88"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <rect
                            x="1.5"
                            y="1.5"
                            width="85"
                            height="85"
                            rx="27"
                            pathLength={1}
                            className="fill-none stroke-v4-lime stroke-[2.5]"
                            style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
                          />
                        </svg>
                      </span>
                      <span className="font-bold text-[11px] tab:text-[12.5px] leading-[1.25] text-white/80 min-h-[32px]">
                        {item.l}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex desk:hidden justify-center gap-[14px] mt-[16px] font-bold text-[11px] text-white/60">
          <span className="inline-flex items-center gap-[6px]">
            <i className="w-[9px] h-[9px] rounded-[3px] bg-v4-lime" />
            Before we build
          </span>
          <span className="inline-flex items-center gap-[6px]">
            <i className="w-[9px] h-[9px] rounded-[3px] bg-v4-blue" />
            While we build
          </span>
          <span className="inline-flex items-center gap-[6px]">
            <i className="w-[9px] h-[9px] rounded-[3px] bg-v4-off" />
            At launch &amp; after
          </span>
        </div>

        <p className="max-w-[600px] mx-auto mt-[22px] tab:mt-[30px] text-[15px] tab:text-[16.5px] leading-[1.65] text-white/[0.66]">
          {SAFEGUARDS_INTRO.lead}
        </p>

        <div className="mt-[14px] font-bold text-[12px] tracking-[0.12em] uppercase text-white/40">
          {isTouch ? 'Tap an icon to see how it works' : 'Hover an icon to see how it works'}
        </div>
      </div>
    </section>
  );
}

export default SafeguardsDock;
