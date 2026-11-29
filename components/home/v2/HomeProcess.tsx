'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/motion/gsap';

interface ProcessStep {
  step: string;
  title: string;
  desc: string;
  image: string;
  alt: string;
}

export const HomeProcess: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStep, setActiveStep] = useState<string | null>(null);
  const [activeMobileStep, setActiveMobileStep] = useState<number>(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const steps: ProcessStep[] = [
    {
      step: 'step 1',
      title: 'Discovery',
      desc: 'We learn your products, customers and numbers, then agree a scope in writing.',
      image: '/images/lifestyle/09-whiteboard-planning.jpg',
      alt: 'Two people mapping ideas on a whiteboard',
    },
    {
      step: 'step 2',
      title: 'Design',
      desc: 'Homepage, product and collection pages designed for your brand, desktop and phone.',
      image: '/images/lifestyle/03-design-desk.jpg',
      alt: 'Design work open on a laptop beside a moodboard screen',
    },
    {
      step: 'step 3',
      title: 'Build',
      desc: 'Developed on Shopify with clean code, fast pages and the apps you actually need.',
      image: '/images/lifestyle/06-dev-night.jpg',
      alt: 'Developer working across two monitors',
    },
    {
      step: 'step 4',
      title: 'Launch',
      desc: 'Testing, redirects, tracking and payments checked before a single order goes through.',
      image: '/images/lifestyle/07-client-meeting.jpg',
      alt: 'Two people reviewing a project at a meeting table',
    },
    {
      step: 'step 5',
      title: 'Grow',
      desc: 'Ads, automations and monthly improvements once the store is live.',
      image: '/images/lifestyle/04-strategy-presentation.jpg',
      alt: 'Team presentation on social commerce results',
    },
  ];

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      // Mobile center activation of step rows
      mm.add('(max-width: 1023px)', () => {
        const rows = section.querySelectorAll<HTMLElement>('.process-row');
        rows.forEach((row, i) => {
          ScrollTrigger.create({
            trigger: row,
            start: 'top 55%',
            end: 'bottom 45%',
            onEnter: () => setActiveMobileStep(i),
            onEnterBack: () => setActiveMobileStep(i),
          });
        });
      });
    },
    { scope: sectionRef }
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x: relX * 24, y: relY * 20 });
  };

  return (
    <section ref={sectionRef} className="bg-white py-16 sm:py-20 lg:py-28" data-section="process">
      <div className="wrap">
        {/* Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)] gap-4 lg:gap-8 mb-16 lg:mb-20">
          <span className="lbl text-muted">(Process)</span>
          <p
            data-anim="words"
            className="serif text-[32px] sm:text-[42px] lg:text-[54px] leading-[1.02] tracking-[-0.02em] text-ink indent-0 sm:indent-[1.6em] lg:indent-[3.2em] m-0"
          >
            We work closely with you at every step,{' '}
            <span className="text-[#A4A89F]">with a clear scope, weekly check-ins</span> and a store
            your team can run <span className="text-[#A4A89F]">long after launch.</span>
          </p>
        </div>

        {/* 5 Big Steps with lifestyle hover images on all steps */}
        <div className="divide-y divide-line border-b border-line">
          {steps.map((st, i) => {
            const isHovered = activeStep === st.step;
            const isCurrentMobile = activeMobileStep === i;

            return (
              <div
                key={st.step}
                onMouseEnter={() => setActiveStep(st.step)}
                onMouseLeave={() => setActiveStep(null)}
                onMouseMove={handleMouseMove}
                className="process-row group relative grid grid-cols-1 sm:grid-cols-[140px_minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)_300px] gap-2 sm:gap-6 lg:gap-8 items-start py-8 lg:py-10 border-t border-line transition-colors duration-300 hover:bg-[#FAF9F5]"
              >
                <div className="flex items-center sm:flex-col sm:items-start justify-between sm:justify-start gap-3">
                  <span className="lbl text-muted pt-1 transition-colors group-hover:text-ink">
                    {st.step}
                  </span>
                  <div className="lg:hidden w-[72px] h-[72px] rounded-[12px] overflow-hidden relative flex-shrink-0 border border-line shadow-sm">
                    <Image
                      src={st.image}
                      alt={st.alt}
                      fill
                      sizes="72px"
                      className="object-cover"
                    />
                  </div>
                </div>

                <div className="relative flex flex-col justify-center min-w-0 lg:pl-[8%] xl:pl-[12%]">
                  <h3
                    className={`text-[clamp(28px,3.2vw,44px)] sm:text-[clamp(36px,4vw,56px)] lg:text-[clamp(36px,3.8vw,64px)] xl:text-[92px] leading-[0.92] tracking-[-0.055em] font-medium text-ink m-0 transition-all duration-300 group-hover:translate-x-2 break-words ${
                      isCurrentMobile ? 'opacity-100' : 'opacity-40 lg:opacity-100'
                    }`}
                  >
                    {st.title}
                  </h3>

                  {/* Mobile 16:10 expanded image when row reaches screen center */}
                  <div
                    className={`lg:hidden overflow-hidden transition-all duration-400 ease-out ${
                      isCurrentMobile ? 'max-h-[220px] opacity-100 mt-4' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <div className="relative aspect-[16/10] w-full max-w-[340px] rounded-[14px] overflow-hidden border border-line shadow-md">
                      <Image
                        src={st.image}
                        alt={st.alt}
                        fill
                        sizes="340px"
                        className="object-cover"
                      />
                    </div>
                  </div>

                  {/* Floating atmosphere image for all 5 steps (desktop hover) */}
                  <div
                    style={{
                      transform: `translate(${mousePos.x}px, ${mousePos.y}px) ${
                        isHovered ? 'rotate(0deg)' : 'rotate(-3deg)'
                      }`,
                      clipPath: isHovered ? 'inset(0% 0% 0% 0%)' : 'inset(0% 100% 0% 0%)',
                    }}
                    className="hidden lg:block absolute left-[85%] top-1/2 -translate-y-1/2 w-[220px] aspect-[4/3] rounded-[16px] overflow-hidden shadow-2xl z-20 pointer-events-none transition-all duration-500 ease-out border border-line"
                  >
                    <Image
                      src={st.image}
                      alt={st.alt}
                      fill
                      sizes="240px"
                      className="object-cover"
                    />
                  </div>
                </div>

                <p className="text-[15px] sm:text-[16px] leading-[1.5] text-muted m-0 sm:col-start-2 lg:col-start-3 pt-2">
                  {st.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HomeProcess;
