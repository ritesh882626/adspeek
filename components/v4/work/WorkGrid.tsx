'use client';

import React, { useState } from 'react';
import { ArrowDiag } from '@/components/icons';
import { Chip } from '@/components/v4/ui';
import { CLIENTS, type NdaClient } from '@/lib/v4/clients';
import { ProjectEnquiryModal } from '@/components/v4/modals/ProjectEnquiryModal';
import { pushDataLayer } from '@/lib/analytics';

export function WorkGrid() {
  const [activeClient, setActiveClient] = useState<NdaClient | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 tab:grid-cols-2 desk:grid-cols-3 gap-6">
        {CLIENTS.map((client) => (
          <button
            key={client.slug}
            type="button"
            onClick={() => {
              pushDataLayer('work_click', { slug: client.slug });
              setActiveClient(client);
            }}
            className="v4-cardx group rounded-[24px] bg-white border border-v4-line-light p-7 flex flex-col justify-between gap-8 min-h-[240px] text-left cursor-pointer hover:border-v4-ink transition-colors w-full"
          >
            <div>
              <div className="flex flex-wrap gap-2 mb-4 min-h-[28px]">
                {client.category && <Chip>{client.category}</Chip>}
                {client.service && <Chip tone="lime">{client.service}</Chip>}
              </div>

              <h2 className="font-display uppercase text-[32px] md:text-[38px] leading-[0.96] text-v4-ink group-hover:text-v4-blue transition-colors">
                {client.name}
              </h2>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-v4-line-light w-full">
              <span className="font-ui font-bold text-[14px] text-v4-ink">
                Ask about this project
              </span>
              <span className="v4-ar w-10 h-10 rounded-full bg-v4-off border border-v4-line-light grid place-items-center shrink-0">
                <ArrowDiag size={16} color="#0E0F13" />
              </span>
            </div>
          </button>
        ))}
      </div>

      <ProjectEnquiryModal client={activeClient} onClose={() => setActiveClient(null)} />
    </>
  );
}
