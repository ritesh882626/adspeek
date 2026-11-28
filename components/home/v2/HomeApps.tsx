'use client';

import React from 'react';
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
          {/* Left Column: Dashboard Window Mock */}
          <div className="bg-[#1A1D18] rounded-[18px] sm:rounded-[20px] p-2.5 sm:p-3 border border-[#2A2D27] shadow-2xl">
            {/* Window title bar */}
            <div className="flex items-center gap-3 px-3 py-2 text-[13px] text-[#8E9389]">
              <span className="flex items-center gap-1.5" aria-hidden="true">
                <i className="w-2 h-2 rounded-full bg-[#3A3E36] block" />
                <i className="w-2 h-2 rounded-full bg-[#3A3E36] block" />
                <i className="w-2 h-2 rounded-full bg-[#3A3E36] block" />
              </span>
              <span>[App project name] &middot; dashboard</span>
            </div>

            {/* Window body */}
            <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-2 min-h-[380px] sm:min-h-[440px]">
              {/* Sidebar (hidden on mobile) */}
              <div className="hidden sm:flex flex-col gap-3 bg-[#22251F] rounded-[10px] p-4">
                <span className="h-2 rounded-[4px] bg-accent w-[70%]" />
                <span className="h-2 rounded-[4px] bg-[#3A3E36] w-[80%]" />
                <span className="h-2 rounded-[4px] bg-[#3A3E36] w-[60%]" />
                <span className="h-2 rounded-[4px] bg-[#3A3E36] w-[75%]" />
                <span className="h-2 rounded-[4px] bg-[#3A3E36] w-[50%]" />
                <span className="h-2 rounded-[4px] bg-[#3A3E36] w-[65%]" />
              </div>

              {/* Main Workspace */}
              <div className="grid grid-rows-[auto_1fr_auto] gap-2">
                {/* 3 KPIs */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-[#22251F] rounded-[10px] p-3.5">
                    <small className="block text-[11px] text-[#8E9389]">Orders today</small>
                    <b className="block text-[20px] sm:text-[24px] font-semibold text-white mt-1">[000]</b>
                  </div>
                  <div className="bg-[#22251F] rounded-[10px] p-3.5">
                    <small className="block text-[11px] text-[#8E9389]">To dispatch</small>
                    <b className="block text-[20px] sm:text-[24px] font-semibold text-white mt-1">[00]</b>
                  </div>
                  <div className="bg-[#22251F] rounded-[10px] p-3.5">
                    <small className="block text-[11px] text-[#8E9389]">Quotes sent</small>
                    <b className="block text-[20px] sm:text-[24px] font-semibold text-white mt-1">[00]</b>
                  </div>
                </div>

                {/* Chart Area */}
                <div className="bg-[#22251F] rounded-[10px] p-4 flex items-end gap-2 min-h-[140px]">
                  {[34, 42, 38, 55, 48, 62, 58, 70, 66, 82, 74, 90].map((h, i) => {
                    const isHi = h >= 80;
                    return (
                      <i
                        key={i}
                        className={`flex-1 rounded-t-[4px] block transition-all ${
                          isHi ? 'bg-accent' : 'bg-[#3A3E36]'
                        }`}
                        style={{ height: `${h}%` }}
                      />
                    );
                  })}
                </div>

                {/* Table Rows Area */}
                <div className="bg-[#22251F] rounded-[10px] p-3.5 flex flex-col gap-2.5">
                  {[1, 2, 3].map((row) => (
                    <div key={row} className="grid grid-cols-[2fr_1fr_1fr] gap-4">
                      <span className="h-2 rounded-full bg-[#3A3E36] block" />
                      <span className="h-2 rounded-full bg-[#3A3E36] block" />
                      <span className="h-2 rounded-full bg-[#3A3E36] block" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Rows & CTA */}
          <div className="flex flex-col justify-between gap-8">
            <div>
              <h3 className="text-[24px] sm:text-[30px] font-medium leading-[1.08] tracking-[-0.035em] mb-7 text-white">
                Software that fits your business, not the other way round.
              </h3>
              <ul className="divide-y divide-white/10 border-t border-white/10 list-none m-0 p-0 mb-8">
                {appRows.map((row, i) => (
                  <li
                    key={i}
                    className="flex flex-col sm:flex-row sm:items-baseline justify-between py-3.5 gap-1 sm:gap-4 text-[15px]"
                  >
                    <span className="font-semibold text-white text-[16px] sm:text-[18px]">
                      {row.key}
                    </span>
                    <span className="text-[#9A9F96] text-[13px] sm:text-[14px] sm:text-right">
                      {row.val}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <Button href="/contact" variant="light" className="self-start">
              Discuss an app
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeApps;
