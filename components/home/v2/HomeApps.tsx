'use client';

import React from 'react';
import Image from 'next/image';
import SectionHead from '@/components/shared/SectionHead';
import Button from '@/components/shared/Button';

export const HomeApps: React.FC = () => {
  const appRows = [
    { key: 'Customer portals', val: 'Logins, orders, documents' },
    { key: 'Admin dashboards', val: 'Sales, stock, teams in one view' },
    { key: 'Quote & booking systems', val: 'Forms to proposals to invoices' },
    { key: 'Custom Shopify apps', val: 'Private apps for one store' },
    { key: 'Mobile apps', val: 'iOS and Android from one codebase' },
  ];

  const featuredApps = [
    {
      name: 'Sathee: AI Exam Prep',
      category: 'Education · Android',
      image: '/images/apps/sathee.jpg',
      url: 'https://play.google.com/store/apps/details?id=com.sathee_app',
    },
    {
      name: 'Diagnostick',
      category: 'Health & Diagnostics · Android',
      image: '/images/apps/diagnostick.jpg',
      url: 'https://play.google.com/store/apps/details?id=com.medentum.diagnostick',
    },
    {
      name: 'WORTH Network',
      category: 'Social Impact · Android',
      image: '/images/apps/worth-network.jpg',
      url: 'https://play.google.com/store/apps/details?id=com.rm.worth_network',
    },
  ];

  return (
    <section className="bg-night text-white py-16 sm:py-20 lg:py-28" id="apps" data-section="apps">
      <div className="wrap">
        <SectionHead
          label="(02)"
          word="Apps."
          sub="custom applications"
          description="When a plugin can't do it, we build it. Web apps, dashboards and tools shaped around how your business runs."
          className="!border-white/10 [&_.lbl]:!text-[#9A9F96] [&_.sh-word]:!text-white [&_.serif]:!text-muted [&_p]:!text-[#9A9F96]"
        />

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] gap-10 lg:gap-14 items-center">
          {/* Left Column: 3 Phone Screenshots showcase */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-5" data-anim="apps-phones">
            {featuredApps.map((app, index) => (
              <a
                key={app.name}
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col bg-[#1A1D18] rounded-[24px] p-3 border border-[#2A2D27] hover:border-accent/40 transition-all duration-300 no-underline text-inherit"
              >
                <div className="relative aspect-[9/16] rounded-[18px] overflow-hidden bg-[#22251F] border border-[#2A2D27] shadow-xl">
                  <Image
                    src={app.image}
                    alt={`${app.name} mobile screenshot`}
                    fill
                    sizes="(max-width: 640px) 100vw, 30vw"
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  {/* Phone top notch bar mock */}
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-3 bg-black/40 rounded-full backdrop-blur-sm pointer-events-none" />
                </div>
                <div className="pt-3 pb-1 px-1">
                  <strong className="block text-[15px] font-semibold text-white tracking-[-0.02em] group-hover:text-accent transition-colors truncate">
                    {app.name}
                  </strong>
                  <span className="block text-[12px] text-[#8E9389] mt-0.5 truncate">
                    {app.category}
                  </span>
                </div>
              </a>
            ))}
          </div>

          {/* Right Column: Rows & CTA */}
          <div className="flex flex-col justify-between gap-8">
            <div>
              <h3 className="text-[26px] sm:text-[30px] font-medium tracking-[-0.035em] leading-[1.1] text-white m-0 mb-7">
                Software built for how your brand actually works.
              </h3>
              <ul className="list-none m-0 p-0 border-t border-[#2A2D27]">
                {appRows.map((row) => (
                  <li
                    key={row.key}
                    className="flex flex-col sm:flex-row justify-between sm:items-baseline gap-1 sm:gap-4 py-4 border-b border-[#2A2D27]"
                  >
                    <span className="text-[17px] sm:text-[19px] font-medium tracking-[-0.025em] text-white">
                      {row.key}
                    </span>
                    <span className="text-[13px] text-[#8E9389] text-left sm:text-right">
                      {row.val}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <Button href="/applications" variant="light" className="self-start">
              Explore applications
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeApps;
