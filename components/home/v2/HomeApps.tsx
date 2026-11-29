'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import SectionHead from '@/components/shared/SectionHead';
import Button from '@/components/shared/Button';
import { gsap, useGSAP } from '@/lib/motion/gsap';

export const HomeApps: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const phonesRef = useRef<HTMLDivElement>(null);

  const appRows = [
    { key: 'Customer portals', val: 'Logins, orders, documents' },
    { key: 'Admin dashboards', val: 'Sales, stock, teams in one view' },
    { key: 'Quote & booking systems', val: 'Forms to proposals to invoices' },
    { key: 'Custom Shopify apps', val: 'Private apps for one store' },
    { key: 'Mobile apps', val: 'iOS and Android from one codebase' },
  ];

  // U1: All 5 apps from data/apps.json
  const apps = [
    {
      id: 'sathee',
      name: 'Sathee: AI Exam Prep',
      category: 'Education · Android',
      image: '/images/apps/sathee.jpg',
      url: 'https://play.google.com/store/apps/details?id=com.sathee_app',
    },
    {
      id: 'diagnostick',
      name: 'Diagnostick',
      category: 'Health · Android',
      image: '/images/apps/diagnostick.jpg',
      url: 'https://play.google.com/store/apps/details?id=com.medentum.diagnostick',
    },
    {
      id: 'worth-network',
      name: 'WORTH Network',
      category: 'Social Impact · Android',
      image: '/images/apps/worth-network.jpg',
      url: 'https://play.google.com/store/apps/details?id=com.rm.worth_network',
    },
    {
      id: 'trop-cest-trop',
      name: "Trop c'est trop",
      category: 'Health & Habit · Android',
      image: '/images/apps/trop-cest-trop.jpg',
      url: 'https://play.google.com/store/apps/details?id=com.trop.cest',
    },
    {
      id: 'main-street-media',
      name: 'Main Street Media',
      category: 'Media & News · Android',
      image: '/images/apps/main-street-media.jpg',
      url: 'https://play.google.com/store/apps/details?id=com.mainstreetmedia.android',
    },
  ];

  useGSAP(
    () => {
      const container = containerRef.current;
      const phones = phonesRef.current;
      if (!container || !phones) return;

      const mm = gsap.matchMedia();

      // Mobile & Tablet: phones rise in sequence with rotation, centred phone glow ring
      mm.add('(max-width: 1023px)', () => {
        const phoneCards = phones.querySelectorAll<HTMLElement>('.phone-card');
        const phoneRotations = [-3, -1.5, 0, 1.5, 3];

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: phones,
            start: 'top 88%',
            once: true,
          },
        });

        phoneCards.forEach((card, idx) => {
          tl.fromTo(
            card,
            { y: 40, rotation: phoneRotations[idx] || 0, opacity: 0 },
            { y: 0, rotation: 0, opacity: 1, duration: 0.65, ease: 'power3.out' },
            idx * 0.1
          );

          const caption = card.querySelector('.phone-caption');
          if (caption) {
            tl.fromTo(
              caption,
              { opacity: 0 },
              { opacity: 1, duration: 0.4, ease: 'power2.out' },
              idx * 0.1 + 0.2
            );
          }
        });

        // Center detection on swipe scroll: soft accent glow ring
        let ticking = false;
        const onScroll = () => {
          if (!ticking) {
            requestAnimationFrame(() => {
              const trackCenter = phones.getBoundingClientRect().left + phones.clientWidth / 2;

              phoneCards.forEach((card) => {
                const rect = card.getBoundingClientRect();
                const cardCenter = rect.left + rect.width / 2;
                const diff = Math.abs(trackCenter - cardCenter);
                const glow = card.querySelector<HTMLElement>('.phone-glow');

                if (glow) {
                  if (diff < rect.width * 0.6) {
                    const factor = 1 - diff / (rect.width * 0.6);
                    glow.style.opacity = `${factor}`;
                  } else {
                    glow.style.opacity = '0';
                  }
                }
              });
              ticking = false;
            });
            ticking = true;
          }
        };

        phones.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        return () => {
          phones.removeEventListener('scroll', onScroll);
        };
      });

      // Desktop: fan out on scroll scrub
      mm.add('(min-width: 1024px)', () => {
        const phoneCards = phones.querySelectorAll('.phone-card');
        const rotations = [-6, -3, 0, 3, 6];
        const xOffsets = [-36, -18, 0, 18, 36];

        phoneCards.forEach((card, idx) => {
          gsap.fromTo(
            card,
            { rotation: 0, x: 0 },
            {
              rotation: rotations[idx] || 0,
              x: xOffsets[idx] || 0,
              ease: 'power1.out',
              scrollTrigger: {
                trigger: container,
                start: 'top 75%',
                end: 'bottom 40%',
                scrub: 0.6,
              },
            }
          );
        });
      });
    },
    { scope: containerRef }
  );

  return (
    <section ref={containerRef} className="bg-night text-white py-16 sm:py-20 lg:py-28" id="apps" data-section="apps">
      <div className="wrap">
        <SectionHead
          label="(02)"
          word="Apps."
          sub="custom applications"
          description="When a plugin can't do it, we build it. Web apps, dashboards and tools shaped around how your business runs."
          tone="dark"
        />

        {/* Top Summary & Capabilities Rows */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-8 lg:gap-14 items-start mb-12">
          <div>
            <h3 className="text-[26px] sm:text-[30px] font-medium tracking-[-0.035em] leading-[1.1] text-white m-0 mb-4">
              Software built for how your brand actually works.
            </h3>
            <p className="text-[15px] sm:text-[16px] leading-[1.5] text-[#9A9F96] max-w-[480px] mb-6">
              Full-stack web applications and native Android builds published on Google Play. From custom checkout extensions to healthcare monitoring.
            </p>
            <Button href="/applications" variant="light">
              Explore applications
            </Button>
          </div>

          <ul className="list-none m-0 p-0 border-t border-[#2A2D27]">
            {appRows.map((row) => (
              <li
                key={row.key}
                className="flex flex-col sm:flex-row justify-between sm:items-baseline gap-1 sm:gap-4 py-3.5 border-b border-[#2A2D27]"
              >
                <span className="text-[16px] sm:text-[18px] font-medium tracking-[-0.025em] text-white">
                  {row.key}
                </span>
                <span className="text-[13px] text-[#8E9389] text-left sm:text-right">
                  {row.val}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* 5-Phone Row (Desktop: fanned row; Mobile: swipe with snap) */}
        <div className="my-6">
          <div className="flex items-center justify-between mb-4 px-1">
            <span className="lbl text-[#9A9F96] text-[13px]">
              Shipped applications ({apps.length})
            </span>
            <span className="text-[12px] text-[#8E9389] font-mono hidden sm:inline">
              Tap any app to view on Google Play
            </span>
          </div>

          <div
            ref={phonesRef}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory lg:overflow-visible lg:grid lg:grid-cols-[repeat(5,minmax(0,1fr))] no-scrollbar pb-4 pt-2"
          >
            {apps.map((app) => (
              <a
                key={app.id}
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="view"
                className="phone-card group flex-shrink-0 w-[200px] sm:w-[220px] lg:w-auto lg:min-w-0 snap-start flex flex-col bg-[#161814] rounded-[24px] p-2.5 border border-[#2A2D27] hover:border-accent/50 hover:-translate-y-1 transition-all duration-300 no-underline text-inherit"
              >
                {/* Phone frame: 9:19.5 aspect ratio */}
                <div className="relative aspect-[9/19.5] rounded-[18px] overflow-hidden bg-[#22251F] border border-[#2A2D27] shadow-xl">
                  {/* Soft accent glow ring for mobile active phone */}
                  <div
                    aria-hidden="true"
                    className="phone-glow absolute inset-0 rounded-[18px] ring-2 ring-accent/70 shadow-[0_0_24px_rgba(200,240,60,0.3)] opacity-0 pointer-events-none z-20 transition-opacity duration-200"
                  />
                  <Image
                    src={app.image}
                    alt={`${app.name} app interface`}
                    fill
                    sizes="(max-width: 640px) 200px, 20vw"
                    className="work-cover w-full h-full object-cover object-top"
                  />
                  {/* Phone top notch mock */}
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 w-12 h-2.5 bg-black/60 rounded-full backdrop-blur-sm pointer-events-none z-10" />
                </div>

                <div className="phone-caption pt-3 pb-1 px-1">
                  <strong className="relative inline-block text-[14px] sm:text-[15px] font-semibold text-white tracking-[-0.02em] truncate w-full">
                    <span className="relative z-10 truncate block">{app.name}</span>
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 w-full h-[1.5px] bg-accent scale-x-0 origin-left transition-transform duration-300 ease-out group-hover:scale-x-100"
                    />
                  </strong>
                  <span className="block text-[12px] text-[#8E9389] mt-0.5 truncate">
                    {app.category}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeApps;
