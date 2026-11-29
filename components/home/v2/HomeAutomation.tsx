'use client';

import React from 'react';
import SectionHead from '@/components/shared/SectionHead';
import Button from '@/components/shared/Button';
import WorkflowCanvas from '@/components/automation/WorkflowCanvas';

export const HomeAutomation: React.FC = () => {
  const tools = [
    'WhatsApp Cloud API',
    'Shopify Flow',
    'Klaviyo',
    'Google Sheets',
    'PostgreSQL',
    'Custom webhooks',
    'Node.js microservices',
  ];

  return (
    <section className="wrap py-16 sm:py-20 lg:py-28" id="automation" data-section="automation">
      <div className="bg-forest text-white rounded-[22px] sm:rounded-[28px] p-6 sm:p-10 lg:p-14">
        <SectionHead
          label="(03)"
          word="Automate."
          sub="the work nobody should do by hand"
          description="Order confirmations, cart reminders, stock alerts and lead follow-ups that run on their own."
          tone="forest"
        />

        {/* Revamped Animated Workflow Canvas (U6) */}
        <WorkflowCanvas mode="autoplay" />

        {/* Bottom Tools Chips & CTA */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mt-10 pt-8 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="lbl text-[#A8C2B6] text-[13px] mr-2">Integrations:</span>
            {tools.map((t, idx) => (
              <span
                key={idx}
                className="bg-white/[0.08] border border-white/15 rounded-full px-3.5 py-1.5 text-[13px] text-[#DCE7E1]"
              >
                {t}
              </span>
            ))}
          </div>

          <Button href="/automation" variant="light">
            Explore automations
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HomeAutomation;
