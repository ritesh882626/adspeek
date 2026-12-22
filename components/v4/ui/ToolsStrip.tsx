import React from 'react';
import { ToolIcon, type ToolIconName } from '@/components/icons';
import { Container } from './Container';
import { Label } from './Label';

const TOOLS: { name: string; role: string; icon: ToolIconName }[] = [
  { name: 'Shopify', role: 'Storefront & checkout', icon: 'bag' },
  { name: 'Meta Ads', role: 'Reels, statics & scaling', icon: 'loop' },
  { name: 'Google Ads', role: 'Search & Shopping', icon: 'search' },
  { name: 'GA4 & Looker', role: 'Attribution & reporting', icon: 'chart' },
  { name: 'Server CAPI', role: 'First-party event match', icon: 'server' },
  { name: 'WhatsApp API', role: 'COD & cart recovery', icon: 'chat' },
  { name: 'React & Flutter', role: 'iOS, Android & web apps', icon: 'react' },
  { name: 'Klaviyo', role: 'Retention email flows', icon: 'mail' },
];

export function ToolsStrip() {
  return (
    <section className="bg-v4-dark text-white pt-[56px] md:pt-[84px] pb-[24px] md:pb-[32px] border-t border-v4-line-dark">
      <Container>
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <Label tone="onDark">The stack we build with</Label>
          <p className="text-[14px] md:text-[15px] text-white/65 max-w-[420px]">
            Every tool connects to the next — no disconnected agencies or broken pixels.
          </p>
        </div>

        <div className="v4-hs grid grid-cols-2 tab:grid-cols-4 desk:grid-cols-8 gap-3.5">
          {TOOLS.map((t) => (
            <div
              key={t.name}
              className="max-tab:!w-[156px] max-tab:!flex-[0_0_156px] snap-start rounded-[20px] bg-v4-card border border-v4-line-dark p-5 flex flex-col justify-between gap-4 min-h-[146px]"
            >
              <ToolIcon name={t.icon} size={38} color="#D7FF3A" />
              <div>
                <div className="font-ui font-bold text-[15px] text-white">
                  {t.name}
                </div>
                <div className="text-[12.5px] text-white/65 mt-0.5 leading-snug">
                  {t.role}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
