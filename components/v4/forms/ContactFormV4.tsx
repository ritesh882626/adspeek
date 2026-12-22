'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/v4/ui';
import { SITE_CONFIG } from '@/content/site';
import { pushDataLayer } from '@/lib/analytics';
import { captureV4Attribution, getTrackingContext } from '@/lib/v4/track';

const TOPICS = [
  'A new project',
  'A question',
  'Partnership',
  'Careers',
  'Something else',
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
  topic: z.string().min(1, 'Pick a topic'),
  name: z.string().trim().min(2, 'Please enter your name'),
  phone: z
    .string()
    .trim()
    .refine((v) => {
      const n = normalizePhoneClient(v);
      return /^\+91[6-9]\d{9}$/.test(n) || /^\+[1-9]\d{7,14}$/.test(n);
    }, 'Enter a valid WhatsApp / phone number'),
  email: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email address'),
  message: z.string().trim().min(3, 'Please write a short message').max(1500),
  hp: z.string().optional(),
});

type ContactValues = z.infer<typeof schema>;

export function ContactFormV4() {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const mountTimeRef = useRef(Date.now());

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ContactValues>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      topic: 'A new project',
      name: '',
      phone: '',
      email: '',
      message: '',
      hp: '',
    },
  });

  const selectedTopic = watch('topic');

  useEffect(() => {
    captureV4Attribution();
    const sp = new URLSearchParams(window.location.search);
    const t = sp.get('topic');
    if (t && TOPICS.includes(t)) {
      setValue('topic', t);
    }
  }, [setValue]);

  const onSubmit = async (values: ContactValues) => {
    setSubmitting(true);
    setSubmitError('');

    const tracking = getTrackingContext('/contact');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'contact',
          ...values,
          phone: normalizePhoneClient(values.phone),
          ...tracking,
          elapsedMs: Date.now() - mountTimeRef.current,
        }),
        signal: AbortSignal.timeout(10000),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || 'Request failed');
      }
      pushDataLayer('contact_submit', { topic: values.topic });
      setSubmittedName(values.name);
    } catch {
      setSubmitError(
        `That didn't go through. Please try again, or WhatsApp us at ${SITE_CONFIG.contact.phoneDisplay}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedName) {
    const firstName = submittedName.trim().split(/\s+/)[0] || submittedName;
    return (
      <div className="rounded-[24px] bg-white border border-v4-line-light p-8 shadow-soft">
        <div className="w-14 h-14 rounded-full bg-v4-lime text-v4-ink grid place-items-center text-[24px] font-bold mb-5">
          ✓
        </div>
        <h3 className="font-display uppercase text-[38px] leading-none text-v4-ink mb-3">
          Thanks, {firstName}.
        </h3>
        <p className="text-[17px] text-v4-muted leading-[1.6]">
          We&apos;ll reply within one working day.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-[24px] bg-white border border-v4-line-light p-6 sm:p-8 shadow-soft flex flex-col gap-6"
    >
      <input type="text" tabIndex={-1} aria-hidden="true" {...register('hp')} className="hidden" />

      <div>
        <div className="font-ui font-bold text-[14px] text-v4-ink mb-3">What is it about?</div>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((t) => {
            const active = selectedTopic === t;
            return (
              <label
                key={t}
                className={`rounded-full px-4 py-2 font-ui font-bold text-[13.5px] border-2 cursor-pointer transition-colors ${
                  active
                    ? 'bg-v4-lime border-v4-ink text-v4-ink'
                    : 'bg-v4-off border-transparent text-v4-ink hover:border-v4-ink/30'
                }`}
              >
                <input type="radio" value={t} {...register('topic')} className="sr-only" />
                {t}
              </label>
            );
          })}
        </div>
        {selectedTopic === 'A new project' && (
          <p className="text-[13px] text-v4-blue font-ui font-bold mt-2.5">
            Quicker:{' '}
            <Link href="/start" className="underline">
              use the Start a project form →
            </Link>
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="c-name" className="block font-ui font-bold text-[13.5px] text-v4-ink mb-1.5">
            Your name *
          </label>
          <input
            id="c-name"
            type="text"
            autoComplete="name"
            {...register('name')}
            className="w-full h-12 rounded-[14px] border border-v4-line-light bg-v4-off px-4 text-[16px] text-v4-ink"
          />
          {errors.name && (
            <p role="alert" aria-live="polite" className="text-[12.5px] font-semibold text-red-600 mt-1">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="c-phone" className="block font-ui font-bold text-[13.5px] text-v4-ink mb-1.5">
            WhatsApp or phone *
          </label>
          <input
            id="c-phone"
            type="tel"
            autoComplete="tel"
            {...register('phone')}
            className="w-full h-12 rounded-[14px] border border-v4-line-light bg-v4-off px-4 text-[16px] text-v4-ink"
          />
          {errors.phone && (
            <p role="alert" aria-live="polite" className="text-[12.5px] font-semibold text-red-600 mt-1">
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="c-email" className="block font-ui font-bold text-[13.5px] text-v4-ink mb-1.5">
          Email
        </label>
        <input
          id="c-email"
          type="email"
          autoComplete="email"
          {...register('email')}
          className="w-full h-12 rounded-[14px] border border-v4-line-light bg-v4-off px-4 text-[16px] text-v4-ink"
        />
        {errors.email && (
          <p role="alert" aria-live="polite" className="text-[12.5px] font-semibold text-red-600 mt-1">
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="c-message" className="block font-ui font-bold text-[13.5px] text-v4-ink mb-1.5">
          Message *
        </label>
        <textarea
          id="c-message"
          rows={4}
          {...register('message')}
          className="w-full rounded-[14px] border border-v4-line-light bg-v4-off p-4 text-[16px] text-v4-ink"
        />
        {errors.message && (
          <p role="alert" aria-live="polite" className="text-[12.5px] font-semibold text-red-600 mt-1">
            {errors.message.message}
          </p>
        )}
      </div>

      {submitError && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-[14px] bg-red-50 border border-red-300 px-4 py-3 text-[14px] font-semibold text-red-700"
        >
          {submitError}
        </div>
      )}

      <div>
        <Button type="submit" variant="lime" disabled={submitting}>
          {submitting ? 'Sending...' : 'Send message'}
        </Button>
      </div>
    </form>
  );
}
