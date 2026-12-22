import React from 'react';
import Link from 'next/link';
import { getAllGuides } from '@/lib/guides';
import { ArrowDiag } from '@/components/icons';
import { Button, Container, Highlight, Label, Section } from '@/components/v4/ui';

export function Insights() {
  const all = getAllGuides();
  const featured = all.filter((g) => g.featured);
  const others = all.filter((g) => !g.featured);
  const top3 = [...featured, ...others].slice(0, 3);

  return (
    <Section bg="white" id="insights" className="pb-24 md:pb-[120px]">
      <Container>
        <div className="flex flex-col desk:flex-row desk:items-end justify-between gap-6 mb-12">
          <div>
            <Label tone="onLight" className="mb-4">
              Insights
            </Label>
            <h2 className="isolate font-display uppercase text-[42px] tab:text-[64px] desk:text-[84px] leading-[0.98] text-v4-ink">
              Stay ahead with our <Highlight>latest</Highlight> insights.
            </h2>
          </div>

          <Button href="/guides" variant="ink" size="md">
            All articles
          </Button>
        </div>

        <div className="v4-hs grid grid-cols-1 tab:grid-cols-2 desk:grid-cols-3 gap-6">
          {top3.map((post) => (
            <Link
              key={post.slug}
              href={`/guides/${post.slug}`}
              className="v4-cardx group rounded-[24px] bg-v4-off border border-v4-line-light p-7 flex flex-col justify-between gap-8 min-h-[260px]"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="rounded-full bg-v4-blue text-white px-3 py-1 font-ui font-bold text-[11.5px] uppercase tracking-[0.08em]">
                    {post.category}
                  </span>
                  <span className="text-[13px] text-v4-muted font-ui font-semibold">
                    {post.date} · {post.readMinutes} min read
                  </span>
                </div>

                <h3 className="font-ui font-extrabold text-[20px] md:text-[22px] leading-[1.25] text-v4-ink group-hover:text-v4-blue transition-colors">
                  {post.title}
                </h3>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-v4-line-light">
                <span className="font-ui font-bold text-[14px] text-v4-ink">
                  Read article
                </span>
                <span className="v4-ar w-9 h-9 rounded-full bg-white border border-v4-line-light grid place-items-center">
                  <ArrowDiag size={15} color="#0E0F13" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </Section>
  );
}
