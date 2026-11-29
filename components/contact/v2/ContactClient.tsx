'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { trackEvent } from '@/lib/metaPixel';

const NEED_OPTIONS = [
  'Shopify store',
  'Custom app',
  'Automation',
  'Meta / Google ads',
  'Not sure yet',
];

export function ContactClient() {
  const searchParams = useSearchParams();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    brand: '',
    needs: ['Shopify store'],
    msg: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Handle ?brief=... search param from ShopifyBriefBuilder
  useEffect(() => {
    const briefParam = searchParams.get('brief');
    if (briefParam) {
      setFormData((prev) => ({
        ...prev,
        needs: prev.needs.includes('Shopify store')
          ? prev.needs
          : [...prev.needs, 'Shopify store'],
        msg: briefParam,
      }));
    }
  }, [searchParams]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage('');
  };

  const handleNeedToggle = (option: string) => {
    setFormData((prev) => {
      const exists = prev.needs.includes(option);
      if (exists) {
        return { ...prev, needs: prev.needs.filter((item) => item !== option) };
      } else {
        return { ...prev, needs: [...prev.needs, option] };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    const leadId = `lead_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'contact_form',
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          brandOrCompany: formData.brand,
          service: formData.needs.join(', ') || 'General Inquiry',
          notes: formData.msg,
          timeline: '',
          budget: '',
          sourceUrl: typeof window !== 'undefined' ? window.location.href : '',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit inquiry');
      }

      // Track Meta Pixel Lead event
      trackEvent('Lead', {
        content_name: 'Contact Page Submission',
        content_category: formData.needs.join(', '),
      }, leadId);

      setIsSuccess(true);
    } catch (err: any) {
      setErrorMessage(
        err.message || 'Something went wrong. Please check your connection or reach us on WhatsApp.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-paper text-ink">
      {/* 1. Contact hero + form [data-section="hero"] */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-7 lg:px-8 pt-14 pb-16 lg:pb-24" data-section="hero">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-6 items-start">
          {/* Left Column */}
          <div>
            <span className="text-[14px] font-medium tracking-[-0.01em] text-muted">
              (Contact)
            </span>
            <h1
              data-anim="split-chars"
              className="text-[76px] sm:text-[120px] lg:text-[150px] font-semibold leading-[0.86] tracking-[-0.065em] mt-4.5 mb-8"
            >
              Let's <span className="font-serif italic font-normal tracking-[-0.01em] text-muted text-[0.9em]">talk.</span>
            </h1>
            <p
              data-anim="fade-up"
              className="text-[17px] sm:text-[20px] leading-[1.4] tracking-[-0.02em] text-[#4A4E47] max-w-[500px] m-0"
            >
              Tell us about your store or idea. The more you share, the more useful our first reply will be.
            </p>

            <div className="border-t border-ink mt-10" data-anim="stagger">
              <a
                href="https://wa.me/918796279223"
                target="_blank"
                rel="noopener noreferrer"
                className="flex justify-between items-baseline gap-5 py-[18px] border-b border-line text-inherit no-underline text-[19px] tracking-[-0.02em] font-medium hover:text-ink/70 transition-colors"
              >
                <span className="text-[13px] font-medium text-muted">WhatsApp</span>
                +91 87962 79223
              </a>

              <a
                href="mailto:support@adspeek.in"
                className="flex justify-between items-baseline gap-5 py-[18px] border-b border-line text-inherit no-underline text-[19px] tracking-[-0.02em] font-medium hover:text-ink/70 transition-colors"
              >
                <span className="text-[13px] font-medium text-muted">Email</span>
                support@adspeek.in
              </a>

              <div className="flex justify-between items-baseline gap-5 py-[18px] border-b border-line text-[19px] tracking-[-0.02em] font-medium">
                <span className="text-[13px] font-medium text-muted">Studio</span>
                Sector 22, Gurugram
              </div>

              <a
                href="https://instagram.com/adspeeek"
                target="_blank"
                rel="noopener noreferrer"
                className="flex justify-between items-baseline gap-5 py-[18px] border-b border-line text-inherit no-underline text-[19px] tracking-[-0.02em] font-medium hover:text-ink/70 transition-colors"
              >
                <span className="text-[13px] font-medium text-muted">Instagram</span>
                @adspeeek
              </a>
            </div>
          </div>

          {/* Right Column (Form) */}
          <div className="bg-white rounded-[24px] p-5 sm:p-8 shadow-sm">
            {isSuccess ? (
              <div role="status" className="flex flex-col gap-4 py-8">
                <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center text-ink text-xl font-bold">
                  ✓
                </div>
                <h2 className="text-[30px] font-medium tracking-[-0.035em] m-0">
                  Message received.
                </h2>
                <p className="text-[16px] leading-[1.55] text-[#4A4E47] m-0">
                  Thank you for reaching out. We will review your notes and reply on WhatsApp or email within 12 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setIsSuccess(false)}
                  className="self-start mt-4 px-6 py-3 rounded-full bg-ink text-white text-[15px] font-semibold cursor-pointer"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="grid gap-[18px]" data-anim="form">
                <h2 className="text-[30px] font-medium tracking-[-0.035em] m-0">
                  Start a project
                </h2>

                {errorMessage && (
                  <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-[14px] rounded-xl">
                    {errorMessage}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="grid gap-2 text-[13px] font-semibold text-[#3A3E37]">
                    Your name
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      autoComplete="name"
                      placeholder="Full name"
                      className="font-sans text-[16px] font-normal text-ink bg-paper border border-line rounded-[12px] px-4 py-3.5 min-h-[52px] w-full focus:outline-ink focus:outline-2 focus:border-transparent transition-all"
                    />
                  </label>

                  <label className="grid gap-2 text-[13px] font-semibold text-[#3A3E37]">
                    WhatsApp number
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleInputChange}
                      autoComplete="tel"
                      placeholder="+91"
                      className="font-sans text-[16px] font-normal text-ink bg-paper border border-line rounded-[12px] px-4 py-3.5 min-h-[52px] w-full focus:outline-ink focus:outline-2 focus:border-transparent transition-all"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="grid gap-2 text-[13px] font-semibold text-[#3A3E37]">
                    Email
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      autoComplete="email"
                      placeholder="you@brand.com"
                      className="font-sans text-[16px] font-normal text-ink bg-paper border border-line rounded-[12px] px-4 py-3.5 min-h-[52px] w-full focus:outline-ink focus:outline-2 focus:border-transparent transition-all"
                    />
                  </label>

                  <label className="grid gap-2 text-[13px] font-semibold text-[#3A3E37]">
                    Brand or website
                    <input
                      type="text"
                      name="brand"
                      value={formData.brand}
                      onChange={handleInputChange}
                      placeholder="yourbrand.com"
                      className="font-sans text-[16px] font-normal text-ink bg-paper border border-line rounded-[12px] px-4 py-3.5 min-h-[52px] w-full focus:outline-ink focus:outline-2 focus:border-transparent transition-all"
                    />
                  </label>
                </div>

                {/* What do you need? chips */}
                <fieldset className="border-0 m-0 p-0 grid gap-2">
                  <legend className="text-[13px] font-semibold text-[#3A3E37] mb-2">
                    What do you need?
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {NEED_OPTIONS.map((option) => {
                      const isChecked = formData.needs.includes(option);
                      return (
                        <label
                          key={option}
                          className="relative cursor-pointer select-none"
                        >
                          <input
                            type="checkbox"
                            name="need"
                            checked={isChecked}
                            onChange={() => handleNeedToggle(option)}
                            className="sr-only"
                          />
                          <span
                            className={`inline-flex items-center gap-2 min-h-[46px] px-[18px] rounded-full border text-[15px] font-medium transition-all ${
                              isChecked
                                ? 'bg-ink text-white border-ink'
                                : 'bg-paper text-ink border-line hover:border-ink/40'
                            }`}
                          >
                            <span
                              className={`w-2.5 h-2.5 rounded-full border-[1.5px] flex-none ${
                                isChecked
                                  ? 'bg-accent border-accent'
                                  : 'border-[#9A9F96]'
                              }`}
                            />
                            {option}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <label className="grid gap-2 text-[13px] font-semibold text-[#3A3E37]">
                  Tell us more
                  <textarea
                    name="msg"
                    rows={4}
                    value={formData.msg}
                    onChange={handleInputChange}
                    placeholder="What do you sell, and what would you like to change?"
                    className="font-sans text-[16px] font-normal text-ink bg-paper border border-line rounded-[12px] p-4 min-h-[120px] resize-y w-full focus:outline-ink focus:outline-2 focus:border-transparent transition-all"
                  />
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  data-anim="magnetic"
                  className={`inline-flex items-center gap-2.5 min-h-[46px] rounded-full bg-ink text-white font-semibold text-[15px] justify-self-start border-0 cursor-pointer disabled:opacity-80 transition-all duration-300 ${
                    isSubmitting ? 'w-[46px] !p-0 justify-center' : 'pl-5 pr-2'
                  }`}
                >
                  {isSubmitting ? (
                    <span className="w-5 h-5 border-2 border-white/20 border-t-accent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Send message</span>
                      <span
                        aria-hidden="true"
                        className="w-[30px] h-[30px] rounded-full bg-accent flex items-center justify-center relative flex-none"
                      >
                        <span className="w-2 h-2 rounded-full bg-ink" />
                      </span>
                    </>
                  )}
                </button>

                <small className="text-[13px] text-muted block">
                  We reply within 12 hours. No spam, ever.
                </small>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 2. What happens next with 07-client-meeting (U3) */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-7 lg:px-8 py-16 sm:py-20 lg:py-24" data-section="next">
        <span className="text-[14px] font-medium tracking-[-0.01em] text-muted">
          (What happens next)
        </span>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-end mt-2.5 mb-12">
          <h2
            data-anim="split"
            className="text-[36px] sm:text-[48px] lg:text-[64px] font-medium leading-[0.95] tracking-[-0.05em] m-0 max-w-[700px]"
          >
            Four steps to kick-off.
          </h2>
          <div data-anim="img-reveal" className="relative h-[110px] rounded-[16px] overflow-hidden bg-[#E7E9E1] shadow-sm">
            <Image
              src="/images/lifestyle/07-client-meeting.jpg"
              alt="Client strategy and onboarding consultation"
              fill
              sizes="360px"
              className="object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-ink" data-anim="timeline">
          <div className="pt-5.5 pr-6 border-b sm:border-b-0 pb-6 sm:pb-0">
            <em className="block not-italic text-[13px] text-muted mb-7">step 1</em>
            <strong className="block text-[22px] font-medium leading-[1.1] tracking-[-0.03em] text-ink">We reply</strong>
            <span className="block mt-2 text-[14px] leading-[1.5] text-muted max-w-[280px]">On WhatsApp or email within 12 hours.</span>
          </div>

          <div className="pt-5.5 pr-6 border-b sm:border-b-0 pb-6 sm:pb-0">
            <em className="block not-italic text-[13px] text-muted mb-7">step 2</em>
            <strong className="block text-[22px] font-medium leading-[1.1] tracking-[-0.03em] text-ink">Quick call</strong>
            <span className="block mt-2 text-[14px] leading-[1.5] text-muted max-w-[280px]">20 minutes to understand your store and goals.</span>
          </div>

          <div className="pt-5.5 pr-6 border-b sm:border-b-0 pb-6 sm:pb-0">
            <em className="block not-italic text-[13px] text-muted mb-7">step 3</em>
            <strong className="block text-[22px] font-medium leading-[1.1] tracking-[-0.03em] text-ink">Clear scope</strong>
            <span className="block mt-2 text-[14px] leading-[1.5] text-muted max-w-[280px]">A written scope, timeline and quote.</span>
          </div>

          <div className="pt-5.5 pr-6">
            <em className="block not-italic text-[13px] text-muted mb-7">step 4</em>
            <strong className="block text-[22px] font-medium leading-[1.1] tracking-[-0.03em] text-ink">We start</strong>
            <span className="block mt-2 text-[14px] leading-[1.5] text-muted max-w-[280px]">Kick-off within a week of saying yes.</span>
          </div>
        </div>
      </section>

      {/* 3. FAQ [data-section="faq"] */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-7 lg:px-8 pt-0 pb-16 sm:pb-20 lg:pb-24" data-section="faq">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-12">
          <div>
            <span className="text-[14px] font-medium tracking-[-0.01em] text-muted">
              (FAQ)
            </span>
            <h2 className="text-[36px] sm:text-[48px] lg:text-[64px] font-medium leading-[0.95] tracking-[-0.05em] mt-2.5 mb-0">
              Questions we get asked.
            </h2>
          </div>

          <div data-anim="stagger">
            <details open className="group border-t border-line py-5.5">
              <summary className="list-none cursor-pointer flex justify-between items-center gap-6 text-[21px] font-medium tracking-[-0.025em] text-ink">
                <span>Do you work with small brands?</span>
                <span className="text-[26px] font-light leading-none group-open:rotate-45 transition-transform duration-300">
                  +
                </span>
              </summary>
              <p className="mt-3.5 text-[16px] leading-[1.55] text-[#4A4E47] max-w-[640px] m-0">
                Yes. Many of our clients are launching their first store.
              </p>
            </details>

            <details className="group border-t border-line py-5.5">
              <summary className="list-none cursor-pointer flex justify-between items-center gap-6 text-[21px] font-medium tracking-[-0.025em] text-ink">
                <span>Can we meet in person?</span>
                <span className="text-[26px] font-light leading-none group-open:rotate-45 transition-transform duration-300">
                  +
                </span>
              </summary>
              <p className="mt-3.5 text-[16px] leading-[1.55] text-[#4A4E47] max-w-[640px] m-0">
                Yes, at our studio in Sector 22, Gurugram. Book a time on WhatsApp.
              </p>
            </details>

            <details className="group border-t border-b border-line py-5.5">
              <summary className="list-none cursor-pointer flex justify-between items-center gap-6 text-[21px] font-medium tracking-[-0.025em] text-ink">
                <span>Do you sign an NDA?</span>
                <span className="text-[26px] font-light leading-none group-open:rotate-45 transition-transform duration-300">
                  +
                </span>
              </summary>
              <p className="mt-3.5 text-[16px] leading-[1.55] text-[#4A4E47] max-w-[640px] m-0">
                Yes, happily, before you share anything sensitive.
              </p>
            </details>
          </div>
        </div>
      </section>
    </div>
  );
}
