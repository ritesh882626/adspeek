import type { Metadata } from 'next';
import SectionHead from '@/components/shared/SectionHead';
import Button from '@/components/shared/Button';
import FaqAccordion from '@/components/shared/FaqAccordion';
import CtaBand from '@/components/shared/CtaBand';

export const metadata: Metadata = {
  title: 'E-commerce & Shopify Automation — adspeek Gurugram',
  description:
    'Automate COD confirmation, WhatsApp order alerts, abandoned cart recovery, low-stock reordering, and customer workflows that run while your team sleeps.',
  alternates: {
    canonical: 'https://www.adspeek.in/automation/',
  },
};

export default function AutomationPage() {
  const flows = [
    {
      group: '(Orders)',
      num: '01',
      when: 'COD order placed',
      then: 'WhatsApp interactive confirmation sent',
      result: 'Fake orders held, RTO cut by 28%',
    },
    {
      group: '(Orders)',
      num: '02',
      when: 'Order dispatched from warehouse',
      then: 'Live tracking link sent on WhatsApp',
      result: '"Where is my order?" tickets drop 60%',
    },
    {
      group: '(Marketing)',
      num: '03',
      when: 'Cart abandoned with phone number',
      then: 'Smart WhatsApp reminder + dynamic checkout link',
      result: '18%–24% of abandoned checkouts recovered',
    },
    {
      group: '(Marketing)',
      num: '04',
      when: 'Order delivered successfully',
      then: 'Review request sent 3 days post-delivery',
      result: 'Verified UGC & 5-star ratings collected automatically',
    },
    {
      group: '(Operations)',
      num: '05',
      when: 'Inventory dips below threshold',
      then: 'Procurement alert sent to internal team chat',
      result: 'Reorder spreadsheet updated with zero stockouts',
    },
    {
      group: '(Operations)',
      num: '06',
      when: 'New quote or lead inquiry submitted',
      then: 'Lead validated, enriched and routed to rep',
      result: 'Client response time under 15 minutes',
    },
  ];

  const tools = [
    'WhatsApp Business API',
    'Shopify Flow',
    'Make / Integromat',
    'Google Sheets API',
    'Klaviyo',
    'Shiprocket',
    'Razorpay',
    'Slack & Teams',
    'Custom Webhooks',
  ];

  const setupSteps = [
    {
      step: 'Step 1',
      title: 'Workflow Audit',
      desc: 'We map every repetitive manual task your customer support, sales, and warehouse teams perform.',
    },
    {
      step: 'Step 2',
      title: 'Template & API Setup',
      desc: 'Meta-approved WhatsApp Business templates, webhook listeners, and conditional branching.',
    },
    {
      step: 'Step 3',
      title: 'Testing in Sandbox',
      desc: 'End-to-end dry runs verifying error handling, edge cases, and automated fallback triggers.',
    },
    {
      step: 'Step 4',
      title: 'Go-Live & Logging',
      desc: 'Live automation enabled with automatic failure alerting and monthly execution audits.',
    },
  ];

  const faqs = [
    {
      q: 'Do I need WhatsApp Business API or can I use a standard phone?',
      a: 'Automated messaging requires the official WhatsApp Business Cloud API (via Meta or official BSPs). We set up your verified Green Tick application, number routing, and template approvals.',
    },
    {
      q: 'How does WhatsApp COD confirmation reduce returns (RTO)?',
      a: 'As soon as a Cash on Delivery order is placed, an automated WhatsApp message with interactive "Confirm" and "Cancel" buttons is dispatched. Unconfirmed orders are flagged so fake or impulsive orders are never dispatched.',
    },
    {
      q: 'Can automations connect to our third-party logistics (3PL) or ERP?',
      a: 'Yes. We build webhook listeners and middleware that sync status updates between Shopify, Shiprocket, Delhivery, Bluedart, and your internal inventory sheets.',
    },
  ];

  return (
    <>
      {/* 1. Page Hero (Forest) */}
      <div className="px-2 sm:px-3 pt-2 sm:pt-3">
        <section
          data-section="hero"
          className="relative bg-forest text-white rounded-[22px] sm:rounded-[28px] p-6 sm:p-10 lg:p-12 overflow-hidden isolate grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-10 min-h-0 lg:min-h-[580px] items-center"
        >
          <div>
            <span className="lbl text-[#A8C2B6]">(03 / Services)</span>
            <h1
              data-anim="split-lines"
              className="text-[52px] sm:text-[84px] lg:text-[112px] font-semibold leading-[0.9] tracking-[-0.055em] my-5"
            >
              Zero manual
              <span className="serif block text-accent italic font-normal text-[0.95em]">
                operations.
              </span>
            </h1>
            <p className="text-[17px] sm:text-[20px] leading-[1.4] tracking-[-0.02em] text-[#DCE7E1] max-w-[500px] m-0 mb-8">
              Order confirmations, cart reminders, stock alerts and lead follow-ups{' '}
              <b className="text-white font-medium">that run while your team sleeps.</b>
            </p>
            <div className="flex items-center gap-3 flex-wrap">
              <Button href="/contact" variant="dark" className="!bg-white !text-ink hover:!bg-[#f0f0eb]">
                Automate your store
              </Button>
              <Button href="#flows" variant="ghost">
                View flow library
              </Button>
            </div>
          </div>

          {/* Right Hero Vertical Flow Mock */}
          <div className="bg-white/[0.06] border border-white/10 rounded-[20px] p-6 flex flex-col gap-4 shadow-2xl">
            <span className="text-[12px] font-mono text-[#A8C2B6] block">LIVE AUTOMATION SEQUENCE</span>
            <div className="flex flex-col gap-3">
              <div className="bg-white/10 rounded-full px-5 py-3 text-[15px] font-medium text-white flex justify-between items-center">
                <span>When: COD order placed</span>
                <span className="text-accent text-[11px] font-mono uppercase">Trigger</span>
              </div>
              <div className="w-[1.5px] h-4 bg-white/30 ml-8" />
              <div className="bg-white/10 rounded-full px-5 py-3 text-[15px] font-medium text-white flex justify-between items-center">
                <span>Then: WhatsApp interactive prompt</span>
                <span className="text-[#A8C2B6] text-[11px] font-mono uppercase">Action</span>
              </div>
              <div className="w-[1.5px] h-4 bg-white/30 ml-8" />
              <div className="bg-accent text-ink rounded-full px-5 py-3 text-[15px] font-semibold flex justify-between items-center">
                <span>Result: Unconfirmed orders held</span>
                <span className="text-[#3B4A1A] text-[11px] font-mono uppercase">Saved RTO</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 2. The Problem */}
      <section className="wrap py-16 sm:py-20 lg:py-28" data-section="problem">
        <span className="lbl text-muted block mb-4">(The problem)</span>
        <p
          data-anim="words"
          className="serif text-[32px] sm:text-[44px] lg:text-[54px] leading-[1.05] tracking-[-0.02em] text-ink indent-0 sm:indent-[2em] m-0 max-w-[1100px]"
        >
          Most brands hire three people to do work{' '}
          <span className="text-dim">that a 50-line webhook script executes in 200 milliseconds.</span>{' '}
          When orders surge on a holiday, manual steps break, customers wait, and returns pile up.
        </p>
      </section>

      {/* 3. Flow Library */}
      <section className="wrap pb-16 sm:pb-20 lg:pb-28" id="flows" data-section="flows">
        <div className="bg-forest text-white rounded-[22px] sm:rounded-[28px] p-6 sm:p-10 lg:p-14">
          <SectionHead
            label="(Flow library)"
            word="Pre-built flows."
            sub="tested across 100k+ monthly orders"
            description="Battle-tested automation recipes ready to integrate with your Shopify store."
            className="!border-white/10 [&_.lbl]:!text-[#A8C2B6] [&_.sh-word]:!text-white [&_.serif]:!text-[#A8C2B6] [&_p]:!text-[#A8C2B6]"
          />

          <div className="flex flex-col gap-3 my-8">
            {flows.map((flow, i) => (
              <div
                key={i}
                className="grid grid-cols-1 lg:grid-cols-[80px_minmax(0,1fr)_40px_minmax(0,1.1fr)_40px_minmax(0,1.1fr)] items-center bg-white/[0.06] border border-white/10 rounded-[16px] p-4 lg:px-6 lg:py-3.5 gap-3 lg:gap-0"
              >
                <div className="text-[12px] font-mono text-[#A8C2B6]">
                  <span>{flow.group}</span>
                </div>

                <div className="bg-white/[0.08] rounded-full py-2.5 px-4 text-[14px] sm:text-[15px] font-medium text-white">
                  <small className="block text-[10px] uppercase text-[#A8C2B6]">When</small>
                  <span>{flow.when}</span>
                </div>

                <div className="hidden lg:flex justify-center text-white/40">&rarr;</div>

                <div className="bg-white/[0.08] rounded-full py-2.5 px-4 text-[14px] sm:text-[15px] font-medium text-white">
                  <small className="block text-[10px] uppercase text-[#A8C2B6]">Then</small>
                  <span>{flow.then}</span>
                </div>

                <div className="hidden lg:flex justify-center text-white/40">&rarr;</div>

                <div className="bg-accent text-ink rounded-full py-2.5 px-4 text-[14px] sm:text-[15px] font-semibold">
                  <small className="block text-[10px] uppercase text-[#3B4A1A]">Outcome</small>
                  <span>{flow.result}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mt-10 pt-8 border-t border-white/10">
            <div className="flex flex-wrap gap-2">
              {tools.map((t, idx) => (
                <span
                  key={idx}
                  className="border border-white/20 rounded-full px-3.5 py-1.5 text-[13px] text-[#DCE7E1]"
                >
                  {t}
                </span>
              ))}
            </div>
            <Button href="/contact" variant="light" className="self-start sm:self-auto">
              Automate my store
            </Button>
          </div>
        </div>
      </section>

      {/* 4. What Your Customer Sees (Phone Mock) */}
      <section className="wrap pb-16 sm:pb-20 lg:pb-28" data-section="whatsapp">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_360px] gap-10 lg:gap-14 items-center">
          <div>
            <span className="lbl text-muted">(Customer experience)</span>
            <h2 className="serif text-[36px] sm:text-[48px] lg:text-[64px] leading-[0.95] tracking-[-0.05em] font-normal text-ink mt-2 mb-6">
              Frictionless, branded <em className="text-muted">WhatsApp messaging.</em>
            </h2>
            <ul className="divide-y divide-line border-y border-line list-none m-0 p-0 text-[17px]">
              <li className="py-4 flex items-center gap-3 font-medium text-ink">
                <span className="w-2 h-2 rounded-full bg-forest block flex-shrink-0" />
                <span>Interactive quick-reply buttons (Confirm / Cancel in 1 tap)</span>
              </li>
              <li className="py-4 flex items-center gap-3 font-medium text-ink">
                <span className="w-2 h-2 rounded-full bg-forest block flex-shrink-0" />
                <span>Automatic 3PL address validation before warehouse picking</span>
              </li>
              <li className="py-4 flex items-center gap-3 font-medium text-ink">
                <span className="w-2 h-2 rounded-full bg-forest block flex-shrink-0" />
                <span>Instant cancellation updates synced directly to Shopify Admin</span>
              </li>
            </ul>
          </div>

          {/* WhatsApp Phone Mock */}
          <div className="w-full max-w-[340px] mx-auto bg-night rounded-[40px] p-3 shadow-2xl border border-line">
            <div className="bg-[#ECE5DD] rounded-[30px] overflow-hidden text-ink text-[13px]">
              <div className="bg-forest text-white p-3.5 flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-accent flex-shrink-0" />
                <div>
                  <b className="block text-[13px] leading-tight">Your Store</b>
                  <small className="block text-[10px] text-[#A8C2B6] leading-tight">Official Account</small>
                </div>
              </div>
              <div className="p-3.5 flex flex-col gap-2 min-h-[320px]">
                <div className="bg-white rounded-lg p-3 max-w-[85%] shadow-sm self-start">
                  <p className="m-0 leading-snug">
                    Hi Ritesh! 👋 Thanks for your order #10842 for ₹3,499.
                    <br />
                    <br />
                    Please confirm your COD order so we can dispatch it today:
                  </p>
                  <div className="mt-2.5 flex flex-col gap-1.5">
                    <span className="bg-[#F4F4F0] rounded py-1.5 text-center text-[#0F7A5A] font-semibold text-[12px] block">
                      Confirm order ✅
                    </span>
                    <span className="bg-[#F4F4F0] rounded py-1.5 text-center text-[#9A9F96] font-medium text-[12px] block">
                      Cancel order
                    </span>
                  </div>
                </div>
                <div className="bg-[#D9FDD3] rounded-lg p-2.5 max-w-[70%] shadow-sm self-end">
                  <p className="m-0 text-[12px]">Confirmed! Thank you 😊</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. How It's Set Up (Strip4) */}
      <section className="wrap py-14 lg:py-20" data-section="process">
        <span className="lbl text-muted block mb-6">(Deployment)</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 pt-6 border-t border-ink">
          {setupSteps.map((st, i) => (
            <div key={i} className="pr-4">
              <em className="block not-italic text-[13px] text-muted mb-4">{st.step}</em>
              <strong className="block text-[20px] sm:text-[22px] font-medium tracking-tight text-ink mb-2 leading-tight">
                {st.title}
              </strong>
              <span className="text-[14px] leading-relaxed text-muted block">{st.desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 6. FAQ */}
      <section className="wrap py-16 sm:py-20 lg:py-28" data-section="faq">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-10 lg:gap-14 items-start">
          <div>
            <span className="lbl text-muted">(Questions)</span>
            <h2 className="serif text-[36px] sm:text-[48px] lg:text-[64px] leading-[0.95] tracking-[-0.05em] font-normal text-ink mt-2 mb-0">
              Automation <em className="text-muted">FAQ.</em>
            </h2>
          </div>
          <FaqAccordion items={faqs} />
        </div>
      </section>

      {/* 7. CTA Band */}
      <CtaBand
        label="(End manual work)"
        heading={
          <>
            Ready to stop doing it <em className="italic">by hand?</em>
          </>
        }
        description="Tell us your current bottlenecks across order processing, WhatsApp and fulfillment. We'll map the exact automated flows."
        primaryButtonText="Set up automation"
        primaryButtonHref="/contact"
      />
    </>
  );
}
