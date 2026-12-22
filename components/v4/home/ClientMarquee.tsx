'use client';

import React, { useState } from 'react';
import { Spark } from '@/components/icons';
import { CLIENTS, type NdaClient } from '@/lib/v4/clients';
import { ProjectEnquiryModal } from '@/components/v4/modals/ProjectEnquiryModal';

export function ClientMarquee() {
  const [activeClient, setActiveClient] = useState<NdaClient | null>(null);

  return (
    <section className="bg-v4-ink text-white border-t border-b border-v4-line-dark py-4 overflow-hidden">
      <div className="flex items-center gap-4 px-[20px] md:px-[64px] mb-2">
        <span className="font-ui font-bold text-[12px] tracking-[0.14em] uppercase text-white/55">
          Brands we&apos;ve built for
        </span>
      </div>

      <div className="overflow-hidden">
        <div className="v4-marquee items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0" aria-hidden={dup === 1}>
              {CLIENTS.map((client) => (
                <React.Fragment key={`${dup}-${client.slug}`}>
                  <button
                    type="button"
                    tabIndex={dup === 1 ? -1 : 0}
                    onClick={() => setActiveClient(client)}
                    className="font-display uppercase text-[20px] md:text-[28px] leading-none text-white/40 hover:text-white transition-colors px-4 py-2 cursor-pointer whitespace-nowrap"
                  >
                    {client.name}
                  </button>
                  <Spark size={14} color="#D7FF3A" />
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>

      <ProjectEnquiryModal client={activeClient} onClose={() => setActiveClient(null)} />
    </section>
  );
}
