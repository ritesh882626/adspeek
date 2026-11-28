'use client';

import React from 'react';

export const HomeProcess: React.FC = () => {
  const steps = [
    {
      step: 'step 1',
      title: 'Discovery',
      desc: 'We learn your products, customers and numbers, then agree a scope in writing.',
    },
    {
      step: 'step 2',
      title: 'Design',
      desc: 'Homepage, product and collection pages designed for your brand, desktop and phone.',
    },
    {
      step: 'step 3',
      title: 'Build',
      desc: 'Developed on Shopify with clean code, fast pages and the apps you actually need.',
    },
    {
      step: 'step 4',
      title: 'Launch',
      desc: 'Testing, redirects, tracking and payments checked before a single order goes through.',
    },
    {
      step: 'step 5',
      title: 'Grow',
      desc: 'Ads, automations and monthly improvements once the store is live.',
    },
  ];

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-28" data-section="process">
      <div className="wrap">
        {/* Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)] gap-4 lg:gap-8 mb-16 lg:mb-20">
          <span className="lbl text-muted">(Process)</span>
          <p className="serif text-[32px] sm:text-[42px] lg:text-[54px] leading-[1.02] tracking-[-0.02em] text-ink indent-0 sm:indent-[1.6em] lg:indent-[3.2em] m-0">
            We work closely with you at every step,{' '}
            <span className="text-[#A4A89F]">with a clear scope, weekly check-ins</span> and a store
            your team can run <span className="text-[#A4A89F]">long after launch.</span>
          </p>
        </div>

        {/* 5 Big Steps */}
        <div className="divide-y divide-line border-b border-line">
          {steps.map((st) => (
            <div
              key={st.step}
              className="grid grid-cols-1 sm:grid-cols-[120px_minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)_300px] gap-2 sm:gap-6 lg:gap-8 items-start py-8 lg:py-10 border-t border-line"
            >
              <span className="lbl text-muted pt-1">{st.step}</span>
              <h3 className="text-[44px] sm:text-[64px] lg:text-[92px] leading-[0.92] tracking-[-0.055em] font-medium text-ink m-0 lg:pl-[12%]">
                {st.title}
              </h3>
              <p className="text-[15px] sm:text-[16px] leading-[1.5] text-muted m-0 sm:col-start-2 lg:col-start-3 pt-2">
                {st.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeProcess;
