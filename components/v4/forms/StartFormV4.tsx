'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ServiceIcon, type ServiceIconName } from '@/components/icons';
import { Button } from '@/components/v4/ui';
import { SITE_CONFIG, getWhatsAppUrl } from '@/content/site';
import { pushDataLayer } from '@/lib/analytics';
import { captureV4Attribution, getTrackingContext } from '@/lib/v4/track';

const DRAFT_KEY = 'adspeek_v4_start_draft';

const SERVICES: { key: string; label: string; icon?: ServiceIconName; dashed?: boolean }[] = [
  { key: 'shopify', label: 'Shopify store', icon: 'store' },
  { key: 'apps', label: 'App development', icon: 'app' },
  { key: 'marketing', label: 'Performance marketing', icon: 'ads' },
  { key: 'automation', label: 'Automation & tracking', icon: 'auto' },
  { key: 'audit', label: 'Not sure yet, help me choose', dashed: true },
];

const GOALS = [
  'Launch a new store or app',
  'Get more sales from ads',
  'Fix a slow or broken store',
  'Fix my tracking',
  'Save time with automation',
  'Something else',
];

const TIMINGS = [
  'As soon as possible',
  'This month',
  'Next month or later',
  'Just exploring',
];

const NEXT_STEPS = [
  { num: '01', title: 'We read your request', desc: 'A strategist looks at your brand and current setup.' },
  { num: '02', title: 'We message you', desc: 'On WhatsApp within one working day.' },
  { num: '03', title: 'A short call', desc: '30 minutes to understand what you need.' },
  { num: '04', title: 'A fixed quote', desc: 'Scope, timeline and price, in writing.' },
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
  services: z.array(z.string()).min(1, 'Pick at least one service'),
  goal: z.string().min(1, 'Pick your closest goal'),
  when: z.string().min(1, 'Pick when you want to start'),
  note: z.string().max(1000, 'Maximum 1000 characters').optional(),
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
  whatsappOptIn: z.boolean(),
  hp: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function StartFormV4() {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const mountTimeRef = useRef(Date.now());

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      services: [],
      goal: '',
      when: 'This month',
      note: '',
      name: '',
      phone: '',
      email: '',
      website: '',
      whatsappOptIn: true,
      hp: '',
    },
  });

  const watchedAll = watch();
  const selectedServices = watchedAll.services || [];
  const selectedGoal = watchedAll.goal || '';
  const selectedWhen = watchedAll.when || 'This month';
  const noteVal = watchedAll.note || '';

  // On mount: capture attribution, restore draft, apply query params once
  useEffect(() => {
    captureV4Attribution();
    let initial: Partial<FormValues> = {};
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) initial = JSON.parse(raw);
    } catch {
      // ignore
    }

    const sp = new URLSearchParams(window.location.search);
    const svcParam = sp.get('service');
    const cityParam = sp.get('city');

    if (svcParam && SERVICES.some((s) => s.key === svcParam)) {
      const cur = Array.isArray(initial.services) ? initial.services : [];
      if (!cur.includes(svcParam)) {
        initial.services = [...cur, svcParam];
      }
    }
    if (cityParam) {
      const cityNote = `City: ${cityParam}`;
      if (!initial.note || !initial.note.includes(cityNote)) {
        initial.note = initial.note ? `${cityNote}\n${initial.note}` : cityNote;
      }
    }

    reset({
      services: initial.services || [],
      goal: initial.goal || '',
      when: initial.when || 'This month',
      note: initial.note || '',
      name: initial.name || '',
      phone: initial.phone || '',
      email: initial.email || '',
      website: initial.website || '',
      whatsappOptIn: initial.whatsappOptIn ?? true,
      hp: '',
    });
  }, [reset]);

  // Save draft to sessionStorage
  useEffect(() => {
    if (submittedName) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(watchedAll));
    } catch {
      // ignore
    }
  }, [watchedAll, submittedName]);

  const toggleService = (key: string) => {
    const next = selectedServices.includes(key)
      ? selectedServices.filter((s) => s !== key)
      : [...selectedServices, key];
    setValue('services', next, { shouldValidate: true });
  };

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    setSubmitError('');

    const eventId = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const tracking = getTrackingContext('/start');
    const normalizedPhone = normalizePhoneClient(values.phone);

    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'lead',
          eventId,
          ...values,
          phone: normalizedPhone,
          ...tracking,
          elapsedMs: Date.now() - mountTimeRef.current,
        }),
        signal: AbortSignal.timeout(10000),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || 'Request failed');
      }

      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }

      pushDataLayer('generate_lead', { services: values.services });
      if (typeof window !== 'undefined' && typeof (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq === 'function') {
        (window as unknown as { fbq: (...a: unknown[]) => void }).fbq('track', 'Lead', {}, { eventID: eventId });
      }

      setSubmittedName(values.name);
    } catch {
      pushDataLayer('lead_error', {});
      setSubmitError(
        `That didn't go through. Please try again, or WhatsApp us at ${SITE_CONFIG.contact.phoneDisplay}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedName) {
    const firstName = submittedName.trim().split(/\s+/)[0] || submittedName;
    const waHref = getWhatsAppUrl(
      `Hi, I just sent a request on your site. My name is ${submittedName}.`
    );

    return (
      <div className="rounded-[28px] bg-white border border-v4-line-light p-8 sm:p-12 shadow-soft animate-in fade-in duration-300">
        <div className="w-16 h-16 rounded-full bg-v4-lime text-v4-ink grid place-items-center text-[28px] font-bold mb-6">
          ✓
        </div>
        <h2 className="font-display uppercase text-[42px] sm:text-[56px] leading-[0.95] text-v4-ink mb-4">
          Got it, {firstName}.
        </h2>
        <p className="text-[18px] text-v4-muted leading-[1.6] max-w-[540px] mb-8">
          We&apos;ll message you on WhatsApp within one working day.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {NEXT_STEPS.map((st) => (
            <div key={st.num} className="rounded-[18px] bg-v4-off p-5">
              <span className="font-display text-[22px] text-v4-blue">{st.num}</span>
              <div className="font-ui font-bold text-[16px] text-v4-ink mt-1">{st.title}</div>
              <div className="text-[14px] text-v4-muted mt-0.5">{st.desc}</div>
            </div>
          ))}
        </div>

        <Button href={waHref} external variant="lime">
          Chat now on WhatsApp
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 desk:grid-cols-12 gap-8 items-start">
      {/* Main Form Card */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="desk:col-span-8 rounded-[28px] bg-white border border-v4-line-light p-6 sm:p-10 shadow-soft flex flex-col gap-10"
      >
        {/* Honeypot */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          {...register('hp')}
          className="hidden"
        />

        {/* Q1: Services */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-8 h-8 rounded-full bg-v4-blue text-white font-display text-[18px] grid place-items-center">
              1
            </span>
            <h2 className="font-display uppercase text-[28px] sm:text-[34px] leading-none text-v4-ink">
              What do you need?
            </h2>
          </div>
          <p className="text-[14.5px] text-v4-muted mb-5">Pick one or more.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {SERVICES.map((svc) => {
              const checked = selectedServices.includes(svc.key);
              return (
                <label
                  key={svc.key}
                  className={`relative rounded-[20px] p-5 flex items-center gap-4 cursor-pointer transition-all border-2 ${
                    checked
                      ? 'bg-v4-lime border-v4-ink text-v4-ink shadow-hard-sm'
                      : svc.dashed
                        ? 'bg-v4-off border-dashed border-v4-ink/35 text-v4-ink hover:border-v4-ink'
                        : 'bg-v4-off border-transparent text-v4-ink hover:border-v4-ink/40'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleService(svc.key)}
                    className="sr-only"
                  />
                  <span className="w-11 h-11 rounded-[12px] bg-v4-ink text-white grid place-items-center shrink-0">
                    {svc.icon ? (
                      <ServiceIcon name={svc.icon} size={26} />
                    ) : (
                      <span className="font-display text-[22px] text-v4-lime">?</span>
                    )}
                  </span>
                  <span className="font-ui font-extrabold text-[16px] flex-1">{svc.label}</span>
                  <span
                    aria-hidden="true"
                    className={`w-6 h-6 rounded-[6px] border-2 grid place-items-center text-[12px] font-bold shrink-0 ${
                      checked
                        ? 'bg-v4-ink border-v4-ink text-v4-lime'
                        : 'border-v4-ink/30 bg-white text-transparent'
                    }`}
                  >
                    ✓
                  </span>
                </label>
              );
            })}
          </div>
          {errors.services && (
            <p role="alert" aria-live="polite" className="text-[13.5px] font-semibold text-red-600 mt-2.5">
              {errors.services.message}
            </p>
          )}
        </div>

        {/* Q2: Goal, timing, note */}
        <div className="pt-8 border-t border-v4-line-light">
          <div className="flex items-center gap-3 mb-2">
            <span className="w-8 h-8 rounded-full bg-v4-blue text-white font-display text-[18px] grid place-items-center">
              2
            </span>
            <h2 className="font-display uppercase text-[28px] sm:text-[34px] leading-none text-v4-ink">
              What&apos;s the goal?
            </h2>
          </div>
          <p className="text-[14.5px] text-v4-muted mb-5">
            Pick the closest one, and when you want to start.
          </p>

          <div className="flex flex-wrap gap-2.5 mb-4">
            {GOALS.map((g) => {
              const active = selectedGoal === g;
              return (
                <label
                  key={g}
                  className={`rounded-full px-4 py-2.5 font-ui font-bold text-[14px] border-2 cursor-pointer transition-colors ${
                    active
                      ? 'bg-v4-lime border-v4-ink text-v4-ink'
                      : 'bg-v4-off border-transparent text-v4-ink hover:border-v4-ink/30'
                  }`}
                >
                  <input
                    type="radio"
                    value={g}
                    {...register('goal')}
                    className="sr-only"
                  />
                  {g}
                </label>
              );
            })}
          </div>
          {errors.goal && (
            <p role="alert" aria-live="polite" className="text-[13.5px] font-semibold text-red-600 mb-4">
              {errors.goal.message}
            </p>
          )}

          <div className="mt-6">
            <div className="font-ui font-bold text-[14px] text-v4-ink mb-3">
              When do you want to start?
            </div>
            <div className="flex flex-wrap gap-2.5">
              {TIMINGS.map((t) => {
                const active = selectedWhen === t;
                return (
                  <label
                    key={t}
                    className={`rounded-full px-4 py-2 font-ui font-bold text-[13.5px] border-2 cursor-pointer transition-colors ${
                      active
                        ? 'bg-v4-lime border-v4-ink text-v4-ink'
                        : 'bg-white border-v4-line-light text-v4-ink hover:border-v4-ink'
                    }`}
                  >
                    <input
                      type="radio"
                      value={t}
                      {...register('when')}
                      className="sr-only"
                    />
                    {t}
                  </label>
                );
              })}
            </div>
          </div>

          <div className="mt-6">
            <label htmlFor="start-note" className="block font-ui font-bold text-[14px] text-v4-ink mb-2">
              Anything we should know? (optional)
            </label>
            <textarea
              id="start-note"
              rows={3}
              maxLength={1000}
              {...register('note')}
              placeholder="Current store link, monthly orders, or specific goals..."
              className="w-full rounded-[18px] border border-v4-line-light bg-v4-off p-4 text-[16px] text-v4-ink placeholder:text-v4-muted/60"
            />
            {noteVal.length >= 800 && (
              <div className="text-[12px] text-v4-muted text-right mt-1">
                {noteVal.length} / 1000
              </div>
            )}
          </div>
        </div>

        {/* Q3: Contact details */}
        <div className="pt-8 border-t border-v4-line-light">
          <div className="flex items-center gap-3 mb-2">
            <span className="w-8 h-8 rounded-full bg-v4-blue text-white font-display text-[18px] grid place-items-center">
              3
            </span>
            <h2 className="font-display uppercase text-[28px] sm:text-[34px] leading-none text-v4-ink">
              Where do we reply?
            </h2>
          </div>
          <p className="text-[14.5px] text-v4-muted mb-6">
            We reply on WhatsApp within one working day.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="start-name" className="block font-ui font-bold text-[13.5px] text-v4-ink mb-1.5">
                Your name *
              </label>
              <input
                id="start-name"
                type="text"
                autoComplete="name"
                {...register('name')}
                placeholder="Rohan Sharma"
                className="w-full h-12 rounded-[14px] border border-v4-line-light bg-v4-off px-4 text-[16px] text-v4-ink"
              />
              {errors.name && (
                <p role="alert" aria-live="polite" className="text-[12.5px] font-semibold text-red-600 mt-1">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="start-phone" className="block font-ui font-bold text-[13.5px] text-v4-ink mb-1.5">
                WhatsApp number *
              </label>
              <input
                id="start-phone"
                type="tel"
                autoComplete="tel"
                {...register('phone')}
                placeholder="+91 98XXX XXXXX"
                className="w-full h-12 rounded-[14px] border border-v4-line-light bg-v4-off px-4 text-[16px] text-v4-ink"
              />
              {errors.phone && (
                <p role="alert" aria-live="polite" className="text-[12.5px] font-semibold text-red-600 mt-1">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="start-email" className="block font-ui font-bold text-[13.5px] text-v4-ink mb-1.5">
                Email
              </label>
              <input
                id="start-email"
                type="email"
                autoComplete="email"
                {...register('email')}
                placeholder="rohan@brand.in"
                className="w-full h-12 rounded-[14px] border border-v4-line-light bg-v4-off px-4 text-[16px] text-v4-ink"
              />
              {errors.email && (
                <p role="alert" aria-live="polite" className="text-[12.5px] font-semibold text-red-600 mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="start-website" className="block font-ui font-bold text-[13.5px] text-v4-ink mb-1.5">
                Brand or website
              </label>
              <input
                id="start-website"
                type="text"
                {...register('website')}
                placeholder="mybrand.in"
                className="w-full h-12 rounded-[14px] border border-v4-line-light bg-v4-off px-4 text-[16px] text-v4-ink"
              />
            </div>
          </div>

          <label className="mt-5 inline-flex items-center gap-3 cursor-pointer text-[14.5px] text-v4-ink">
            <input
              type="checkbox"
              {...register('whatsappOptIn')}
              className="w-5 h-5 rounded accent-[#2540FF]"
            />
            <span>Send me updates on WhatsApp</span>
          </label>
        </div>

        {submitError && (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-[16px] bg-red-50 border border-red-300 px-5 py-4 text-[14.5px] font-semibold text-red-700"
          >
            {submitError}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <p className="text-[13px] text-v4-muted">
            No spam. Your details go only to the adspeek team.
          </p>
          <Button type="submit" variant="lime" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send my request'}
          </Button>
        </div>
      </form>

      {/* Right Sticky Column */}
      <aside className="desk:col-span-4 desk:sticky desk:top-[116px] flex flex-col gap-5">
        <div className="rounded-[24px] bg-white border border-v4-line-light p-7">
          <h3 className="font-display uppercase text-[28px] leading-none text-v4-ink mb-5">
            What happens next
          </h3>
          <div className="flex flex-col gap-4">
            {NEXT_STEPS.map((st) => (
              <div key={st.num} className="flex items-start gap-3.5">
                <span className="font-display text-[22px] text-v4-blue leading-none mt-0.5">
                  {st.num}
                </span>
                <div>
                  <div className="font-ui font-bold text-[15px] text-v4-ink">{st.title}</div>
                  <div className="text-[13.5px] text-v4-muted">{st.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <a
          href={getWhatsAppUrl("Hi adspeek, I'd rather chat on WhatsApp about a project.")}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-[24px] bg-v4-ink text-white p-7 flex flex-col gap-2 hover:bg-v4-blue transition-colors"
        >
          <span className="font-ui font-bold text-[12px] tracking-[0.14em] uppercase text-v4-lime">
            Rather just chat?
          </span>
          <span className="font-display uppercase text-[26px] leading-tight">
            WhatsApp us at {SITE_CONFIG.contact.phoneDisplay} →
          </span>
        </a>
      </aside>
    </div>
  );
}
