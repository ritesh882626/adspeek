'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ArrowDiag, Spark } from '@/components/icons';
import { Button, Container, Highlight, Label, Section } from '@/components/v4/ui';
import {
  CLIENTS,
  SELECTED_WORK_FALLBACK_IMAGES,
  type NdaClient,
} from '@/lib/v4/clients';
import { ProjectEnquiryModal } from '@/components/v4/modals/ProjectEnquiryModal';
import { pushDataLayer } from '@/lib/analytics';

export function SelectedWork() {
  const [activeClient, setActiveClient] = useState<NdaClient | null>(null);

  const items = CLIENTS.slice(0, 6).map((c, idx) => ({
    ...c,
    photo: c.image || SELECTED_WORK_FALLBACK_IMAGES[idx],
  }));

  const col1 = items.slice(0, 2);
  const col2 = items.slice(2, 4);
  const col3 = items.slice(4, 6);

  return (
    <Section bg="off" id="work">
      <Container>
        <div className="flex flex-col desk:flex-row desk:items-end justify-between gap-6 mb-10 md:mb-12">
          <div className="max-w-[780px]">
            <Label tone="onLight" className="mb-4">
              Selected work
            </Label>
            <h2 className="isolate font-display uppercase text-[42px] tab:text-[64px] desk:text-[88px] leading-[0.98] text-v4-ink">
              Transforming ideas into brands people <Highlight>remember.</Highlight>
            </h2>
          </div>

          <Button href="/work" variant="ink" size="md">
            See all work
          </Button>
        </div>

        {/* Mobile 1-col, Tablet 2-col (intro card spans 2), Desktop 3 parallax columns */}
        <div className="flex flex-col tab:grid tab:grid-cols-2 desk:grid-cols-3 gap-4 tab:gap-6 desk:mb-[120px]">
          <div data-par="a" className="contents desk:flex desk:flex-col desk:gap-6">
            {col1.map((item) => (
              <WorkCard
                key={item.slug}
                item={item}
                onOpen={() => {
                  pushDataLayer('work_click', { slug: item.slug });
                  setActiveClient(item);
                }}
              />
            ))}
          </div>

          <div data-par="b" className="contents desk:flex desk:flex-col desk:gap-6 desk:mt-10">
            <div className="order-first tab:col-span-2 desk:order-none desk:col-span-1 rounded-[24px] bg-v4-blue text-white v4-dots p-7 flex flex-col justify-between min-h-[200px] md:min-h-[220px]">
              <Spark size={28} color="#D7FF3A" />
              <div>
                <h3 className="font-display uppercase text-[30px] md:text-[32px] leading-[0.96] mb-2">
                  Our work speaks for itself.
                </h3>
                <p className="text-[14.5px] leading-[1.55] text-white/85">
                  Each project is under NDA — ask us for a private walkthrough of the build.
                </p>
              </div>
            </div>
            {col2.map((item) => (
              <WorkCard
                key={item.slug}
                item={item}
                onOpen={() => {
                  pushDataLayer('work_click', { slug: item.slug });
                  setActiveClient(item);
                }}
              />
            ))}
          </div>

          <div data-par="a" className="contents desk:flex desk:flex-col desk:gap-6">
            {col3.map((item) => (
              <WorkCard
                key={item.slug}
                item={item}
                onOpen={() => {
                  pushDataLayer('work_click', { slug: item.slug });
                  setActiveClient(item);
                }}
              />
            ))}
          </div>
        </div>
      </Container>

      <ProjectEnquiryModal client={activeClient} onClose={() => setActiveClient(null)} />
    </Section>
  );
}

function WorkCard({
  item,
  onOpen,
}: {
  item: NdaClient & { photo: string };
  onOpen: () => void;
}) {
  const badge = item.service || item.category;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="v4-cardx group relative rounded-[24px] overflow-hidden bg-v4-card border border-v4-line-light flex flex-col justify-between min-h-[340px] md:min-h-[380px] text-left cursor-pointer w-full"
    >
      <div className="relative h-[240px] md:h-[270px] w-full overflow-hidden">
        <Image
          src={item.photo}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 92vw, 33vw"
          className="object-cover"
        />
        {badge && (
          <span className="absolute top-4 left-4 rounded-full bg-v4-ink/85 text-white px-3.5 py-1.5 font-ui font-bold text-[12px] uppercase tracking-[0.08em]">
            {badge}
          </span>
        )}
      </div>

      <div className="p-5 bg-white text-v4-ink flex items-center justify-between gap-4 w-full">
        <div>
          <div className="font-ui font-extrabold text-[17px] leading-snug">
            {item.name}
          </div>
          <div className="text-[13px] text-v4-muted mt-0.5">Ask about this project →</div>
        </div>
        <span className="v4-ar w-10 h-10 rounded-full bg-v4-off border border-v4-line-light grid place-items-center shrink-0">
          <ArrowDiag size={16} color="#0E0F13" />
        </span>
      </div>
    </button>
  );
}
