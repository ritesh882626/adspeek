import type { Metadata } from 'next';
import Image from 'next/image';
import { KitButton } from '@/components/ui/KitButton';
import { StarburstSticker, NoteSticker } from '@/components/ui/Sticker';
import { RotatingBadge } from '@/components/ui/RotatingBadge';
import { IPhoneFrame } from '@/components/ui/IPhoneFrame';
import { LeadForm } from '@/components/forms/LeadForm';

export const metadata: Metadata = {
  title: 'Styleguide (Dev) | adspeek',
  robots: { index: false, follow: false },
};

const SWATCHES = [
  { name: 'Blue 500 (Primary)', hex: '#2B59FF', text: 'text-white' },
  { name: 'Blue 600 (Hover)', hex: '#1A3FD6', text: 'text-white' },
  { name: 'Blue 100 (Tint)', hex: '#E8EEFF', text: 'text-brand-navy' },
  { name: 'Lime 400 (Accent)', hex: '#D7F75B', text: 'text-brand-navy' },
  { name: 'Navy 900 (Ink/Dark)', hex: '#0B1533', text: 'text-white' },
  { name: 'Pink 400 (Accent)', hex: '#FF5C8A', text: 'text-white' },
  { name: 'Pink 100 (Tint)', hex: '#FFD6E8', text: 'text-brand-navy' },
  { name: 'Ground', hex: '#F4F6FB', text: 'text-brand-navy' },
  { name: 'Peach 100', hex: '#FFE3B8', text: 'text-brand-navy' },
  { name: 'Butter 100', hex: '#FFF7B1', text: 'text-brand-navy' },
  { name: 'Cork', hex: '#F4E9D8', text: 'text-brand-navy' },
];

export default function StyleguidePage() {
  return (
    <div className="min-h-screen bg-brand-ground text-brand-navy py-12 px-4 sm:px-6">
      <div className="max-w-[1240px] mx-auto flex flex-col gap-12">
        <header className="border-b-2 border-brand-navy pb-6">
          <div className="inline-flex items-center gap-2 bg-brand-navy text-white px-3 py-1 rounded-pill text-xs font-bold uppercase tracking-wider mb-3">
            Phase 0 · Dev Styleguide
          </div>
          <h1 className="font-display font-bold text-[clamp(36px,5vw,64px)] leading-[0.98] tracking-[-0.04em] m-0">
            adspeek<span className="text-brand-blue">.</span> Design System
          </h1>
          <p className="text-[16px] text-brand-muted mt-3 mb-0 max-w-2xl">
            Tokens from <code>tokens/tokens.css</code>, Space Grotesk + Inter + Caveat typography, chunky borders, hard shadows, stickers, and the iPhone frame.
          </p>
        </header>

        {/* 1. Colours */}
        <section>
          <h2 className="font-display font-bold text-2xl tracking-[-0.03em] mb-4">1. Colours</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {SWATCHES.map((s) => (
              <div
                key={s.name}
                className="rounded-[20px] border-2 border-brand-navy overflow-hidden bg-white shadow-hard-sm"
              >
                <div
                  className={`h-20 p-3 flex items-end font-mono text-xs font-semibold ${s.text}`}
                  style={{ backgroundColor: s.hex }}
                >
                  {s.hex}
                </div>
                <div className="p-3 text-sm font-semibold">{s.name}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Type Scale */}
        <section className="bg-white border-2 border-brand-navy rounded-card p-6 sm:p-8 shadow-hard-sm">
          <h2 className="font-display font-bold text-2xl tracking-[-0.03em] mb-6">2. Type Scale</h2>
          <div className="flex flex-col gap-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-brand-muted block mb-1">
                Hero · Space Grotesk 700 · clamp(42px, 6.6vw, 92px)
              </span>
              <p className="font-display font-bold text-[clamp(42px,6.6vw,72px)] leading-[0.98] tracking-[-0.04em] m-0">
                Brands people can&apos;t scroll past.
              </p>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-brand-muted block mb-1">
                H2 · Space Grotesk 700 · clamp(36px, 4.6vw, 62px)
              </span>
              <p className="font-display font-bold text-[clamp(32px,4.6vw,52px)] leading-[1.02] tracking-[-0.035em] m-0">
                Stores built to sell.
              </p>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-brand-muted block mb-1">
                Body · Inter 400–600 · 16px / 1.55
              </span>
              <p className="text-[16px] leading-[1.55] text-brand-muted m-0 max-w-2xl">
                Stores that sell, apps people keep, ads that stop thumbs and automation that saves hours — from one fun, very nerdy team.
              </p>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-brand-muted block mb-1">
                Annotation · Caveat 700 (Side notes only)
              </span>
              <p className="font-hand text-[28px] text-brand-blue m-0">
                ← tap one! (takes ~30 seconds)
              </p>
            </div>
          </div>
        </section>

        {/* 3. Buttons */}
        <section className="bg-brand-blue text-white border-2 border-brand-navy rounded-card p-6 sm:p-8 shadow-hard-sm grid-bg">
          <h2 className="font-display font-bold text-2xl tracking-[-0.03em] mb-6">3. Buttons</h2>
          <div className="flex flex-wrap items-center gap-4">
            <KitButton variant="lime" withCircleArrow>
              Start a project
            </KitButton>
            <KitButton variant="navy" withLimeDot>
              Start a project
            </KitButton>
            <KitButton variant="outline-white">See our work</KitButton>
            <KitButton variant="outline-navy">Learn more</KitButton>
          </div>
        </section>

        {/* 4. Stickers, Badges & iPhone Frame */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="bg-white border-2 border-brand-navy rounded-card p-6 sm:p-8 shadow-hard-sm flex flex-col gap-6">
            <h2 className="font-display font-bold text-2xl tracking-[-0.03em] m-0">
              4. Stickers &amp; Badges
            </h2>
            <div className="flex flex-wrap items-center gap-6">
              <StarburstSticker
                text={
                  <>
                    100%
                    <br />
                    no boring
                  </>
                }
              />
              <NoteSticker className="rotate-[6deg]">
                psst… we measure
                <br />
                everything
              </NoteSticker>
              <RotatingBadge />
            </div>
          </div>

          <div className="bg-brand-lime border-2 border-brand-navy rounded-card p-6 sm:p-8 shadow-hard-sm flex flex-col items-center gap-4">
            <h2 className="font-display font-bold text-2xl tracking-[-0.03em] m-0 self-start">
              5. iPhone Mockup Frame
            </h2>
            <div className="w-[220px] sm:w-[250px]">
              <IPhoneFrame alt="iPhone frame preview">
                <Image
                  src="/images/apps/sathee.jpg"
                  alt="Sample app screen inside iPhone frame"
                  fill
                  sizes="250px"
                  className="object-cover"
                />
              </IPhoneFrame>
            </div>
          </div>
        </section>

        {/* 6. 3-Question LeadForm */}
        <section className="bg-brand-blue border-2 border-brand-navy rounded-section p-6 sm:p-10 shadow-hard-sm grid-bg">
          <h2 className="font-display font-bold text-2xl tracking-[-0.03em] text-white mb-6">
            6. LeadForm (3 Questions)
          </h2>
          <LeadForm page="/dev/styleguide" />
        </section>
      </div>
    </div>
  );
}
