'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { gsap } from '@/lib/gsap';
import { Button } from '@/components/v4/ui';
import { SITE_CONFIG } from '@/content/site';
import { pushDataLayer } from '@/lib/analytics';
import { captureV4Attribution, getTrackingContext } from '@/lib/v4/track';
import type { NdaClient } from '@/lib/v4/clients';

const SEE_OPTIONS = [
  'Store design',
  'Product page',
  'Checkout & COD',
  'Ads & creatives',
  'Tracking setup',
];

function normalizePhoneClient(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('+') && !trimmed.startsWith('+91')) {
    return `+${trimmed.replace(/\D/g, '')}`;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]/.test(digits.slice(2))) {
    return `+${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('0') && /^[6-9]/.test(digits.slice(1))) {
    return `+91${digits.slice(1)}`;
  }
  if (trimmed.startsWith('+')) return `+${digits}`;
  return trimmed;
}

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name'),
  phone: z
    .string()
    .trim()
    .refine((v) => {
      const n = normalizePhoneClient(v);
      return /^\+91[6-9]\d{9}$/.test(n) || /^\+[1-9]\d{7,14}$/.test(n);
    }, 'Enter a valid WhatsApp number (10 digits or +country code)'),
  email: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email address'),
  website: z.string().max(240).optional(),
  topics: z.array(z.string()),
  hp: z.string().optional(),
});

type ModalValues = z.infer<typeof schema>;

type Props = {
  client: NdaClient | null;
  onClose: () => void;
};

export function ProjectEnquiryModal({ client, onClose }: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const openTimeRef = useRef(Date.now());
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ModalValues>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      website: '',
      topics: [],
      hp: '',
    },
  });

  const selectedTopics = watch('topics') || [];

  // Open lifecycle: scroll lock, pause Lenis, hide floating WhatsApp, focus trap, GSAP open
  useEffect(() => {
    if (!client) return undefined;

    openTimeRef.current = Date.now();
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    setSubmitted(false);
    setSubmitError('');
    reset({ name: '', phone: '', email: '', website: '', topics: [], hp: '' });
    captureV4Attribution();
    pushDataLayer('nda_popup_open', { client: client.slug });

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.dataset.modalOpen = 'true';
    window.dispatchEvent(new Event('adspeek:modal'));

    const lenis = (window as unknown as { __adspeekLenis?: { stop?: () => void; start?: () => void } }).__adspeekLenis;
    lenis?.stop?.();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced && dialogRef.current) {
      const isMobile = window.innerWidth <= 700;
      gsap.fromTo(
        dialogRef.current,
        isMobile ? { y: 40, opacity: 0 } : { scale: 0.96, opacity: 0 },
        isMobile
          ? { y: 0, opacity: 1, duration: 0.22, ease: 'power3.out' }
          : { scale: 1, opacity: 1, duration: 0.22, ease: 'power3.out' }
      );
    }

    const firstInput = dialogRef.current?.querySelector<HTMLElement>('input:not([tabindex="-1"]), button');
    setTimeout(() => firstInput?.focus(), 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      delete document.body.dataset.modalOpen;
      window.dispatchEvent(new Event('adspeek:modal'));
      lenis?.start?.();
      prevFocusRef.current?.focus();
    };
  }, [client, onClose, reset]);

  if (!client) return null;

  const toggleTopic = (t: string) => {
    const next = selectedTopics.includes(t)
      ? selectedTopics.filter((x) => x !== t)
      : [...selectedTopics, t];
    setValue('topics', next);
  };

  const onSubmit = async (values: ModalValues) => {
    setSubmitting(true);
    setSubmitError('');

    const tracking = getTrackingContext();
    const servicesList = values.topics.length > 0 ? values.topics : ['NDA walkthrough'];

    try {
      const res = await fetch('/api/lead/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'lead',
          source: 'work-nda-popup',
          client: client.slug,
          services: servicesList,
          goal: 'NDA walkthrough',
          name: values.name,
          phone: normalizePhoneClient(values.phone),
          email: values.email || '',
          website: values.website || '',
          hp: values.hp || '',
          elapsedMs: Date.now() - openTimeRef.current,
          ...tracking,
        }),
        signal: AbortSignal.timeout(10000),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || 'Request failed');
      }
      pushDataLayer('nda_popup_submit', { client: client.slug });
      setSubmitted(true);
    } catch {
      setSubmitError(
        `That didn't go through. Please try again, or WhatsApp us at ${SITE_CONFIG.contact.phoneDisplay}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm p-0 md:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="nda-modal-title"
        className="w-full md:max-w-[560px] max-h-[88vh] overflow-y-auto rounded-t-[28px] md:rounded-[28px] bg-white text-v4-ink border border-v4-line-light p-6 sm:p-8 shadow-soft"
      >
        {/* Mobile drag handle */}
        <div className="md:hidden w-12 h-1.5 rounded-full bg-v4-line-light mx-auto mb-5" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <div className="font-ui font-bold text-[12px] tracking-[0.16em] uppercase text-v4-blue mb-2">
              UNDER NDA
            </div>
            <h2
              id="nda-modal-title"
              className="font-display uppercase text-[32px] sm:text-[42px] leading-[0.95] text-v4-ink"
            >
              We can&apos;t link to {client.name}.
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-11 h-11 rounded-full bg-v4-off border border-v4-line-light grid place-items-center text-[18px] font-bold shrink-0 hover:bg-v4-ink hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        <p className="text-[15.5px] leading-[1.6] text-v4-muted mb-6">
          Our client agreements keep live store links private. Leave your details and we&apos;ll
          walk you through the design and how we built it on a short call.
        </p>

        {submitted ? (
          <div className="rounded-[20px] bg-v4-off border border-v4-line-light p-6">
            <div className="w-12 h-12 rounded-full bg-v4-lime text-v4-ink grid place-items-center text-[22px] font-bold mb-4">
              ✓
            </div>
            <p className="font-ui font-extrabold text-[18px] text-v4-ink mb-5">
              Thanks — we&apos;ll message you on WhatsApp shortly.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Button href="/start" variant="lime" size="md">
                Start a project
              </Button>
              <button
                type="button"
                onClick={onClose}
                className="font-ui font-bold text-[14px] text-v4-muted hover:text-v4-ink min-h-[44px] px-2"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
            <input type="text" tabIndex={-1} aria-hidden="true" {...register('hp')} className="hidden" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="nda-name" className="block font-ui font-bold text-[13px] text-v4-ink mb-1">
                  Name *
                </label>
                <input
                  id="nda-name"
                  type="text"
                  autoComplete="name"
                  {...register('name')}
                  className="w-full h-12 rounded-[14px] border border-v4-line-light bg-v4-off px-4 text-[16px] text-v4-ink"
                />
                {errors.name && (
                  <p role="alert" aria-live="polite" className="text-[12px] font-semibold text-red-600 mt-1">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="nda-phone" className="block font-ui font-bold text-[13px] text-v4-ink mb-1">
                  WhatsApp number *
                </label>
                <input
                  id="nda-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+91 98XXX XXXXX"
                  {...register('phone')}
                  className="w-full h-12 rounded-[14px] border border-v4-line-light bg-v4-off px-4 text-[16px] text-v4-ink"
                />
                {errors.phone && (
                  <p role="alert" aria-live="polite" className="text-[12px] font-semibold text-red-600 mt-1">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="nda-email" className="block font-ui font-bold text-[13px] text-v4-ink mb-1">
                  Email
                </label>
                <input
                  id="nda-email"
                  type="email"
                  autoComplete="email"
                  {...register('email')}
                  className="w-full h-12 rounded-[14px] border border-v4-line-light bg-v4-off px-4 text-[16px] text-v4-ink"
                />
                {errors.email && (
                  <p role="alert" aria-live="polite" className="text-[12px] font-semibold text-red-600 mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="nda-website" className="block font-ui font-bold text-[13px] text-v4-ink mb-1">
                  Your brand / website
                </label>
                <input
                  id="nda-website"
                  type="text"
                  {...register('website')}
                  className="w-full h-12 rounded-[14px] border border-v4-line-light bg-v4-off px-4 text-[16px] text-v4-ink"
                />
              </div>
            </div>

            <div>
              <div className="font-ui font-bold text-[13px] text-v4-ink mb-2">
                What would you like to see?
              </div>
              <div className="flex flex-wrap gap-2">
                {SEE_OPTIONS.map((opt) => {
                  const active = selectedTopics.includes(opt);
                  return (
                    <label
                      key={opt}
                      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 min-h-[40px] font-ui font-bold text-[12.5px] border-2 cursor-pointer transition-colors ${
                        active
                          ? 'bg-v4-lime border-v4-ink text-v4-ink'
                          : 'bg-v4-off border-transparent text-v4-ink hover:border-v4-ink/30'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() => toggleTopic(opt)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`w-4 h-4 rounded-[4px] border grid place-items-center text-[10px] ${
                          active
                            ? 'bg-v4-ink border-v4-ink text-v4-lime'
                            : 'border-v4-ink/40 bg-white text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                aria-live="polite"
                className="rounded-[14px] bg-red-50 border border-red-300 px-4 py-3 text-[13.5px] font-semibold text-red-700"
              >
                {submitError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <Button type="submit" variant="lime" disabled={submitting}>
                {submitting ? 'Sending...' : 'Request a walkthrough'}
              </Button>
              <Link
                href="/start"
                onClick={onClose}
                className="font-ui font-bold text-[13.5px] text-v4-muted hover:text-v4-ink min-h-[44px] inline-flex items-center"
              >
                Or start a project →
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
