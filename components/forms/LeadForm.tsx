'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { gsap, useGSAP, GSAP_MM_CONDITIONS } from '@/lib/gsap';
import { captureAttribution, pushDataLayer } from '@/lib/analytics';

const STORAGE_KEY = 'adspeek_lead_form_v3';

export const SERVICE_TILES = [
  {
    id: 'Shopify Store',
    icon: 'M4 8h16l-1.2 11.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8L4 8z',
    icon2: 'M9 8V6.5a3 3 0 0 1 6 0V8M9.5 13.5l1.8 1.8 3.4-3.6',
    bg: '#D7F75B',
  },
  {
    id: 'App Development',
    icon: 'M8 2.5h8a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2zM11 18.5h2',
    icon2: 'M10.5 8.5L8.5 10.5l2 2M13.5 8.5l2 2-2 2',
    bg: '#E8EEFF',
  },
  {
    id: 'Marketing',
    icon: 'M3 10.5v3a1 1 0 0 0 1 1h2.5l6.5 4.5v-14L6.5 9.5H4a1 1 0 0 0-1 1z',
    icon2: 'M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11',
    bg: '#FFD6E8',
  },
  {
    id: 'Automation & Tracking',
    icon: 'M4 4v16h16',
    icon2: 'M7.5 14.5l3.5-3.5 3 3 5-5.5M16 8.5h3v3',
    bg: '#FFE3B8',
  },
  {
    id: 'Not sure yet',
    icon: 'M9.2 9a2.9 2.9 0 1 1 3.9 2.7c-.7.3-1.1.9-1.1 1.6v.7M12 17.5v.01M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z',
    icon2: '',
    bg: '#F1F3F8',
  },
] as const;

export const GOAL_OPTIONS = [
  { label: 'Launch something new', desc: 'A new store, app or campaign' },
  { label: 'Grow sales or leads', desc: 'Scale what is already working' },
  { label: 'Fix what is not working', desc: 'Low sales, broken tracking, slow app' },
  { label: 'Just exploring', desc: 'Want ideas and a rough plan' },
] as const;

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]/.test(digits.slice(2))) {
    return `+${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('0') && /^[6-9]/.test(digits.slice(1))) {
    return `+91${digits.slice(1)}`;
  }
  return raw.trim();
}

const leadFormSchema = z.object({
  services: z.array(z.string()).min(1, 'Please pick at least one service.'),
  goal: z.string().min(1, 'Please pick your main goal.'),
  note: z.string().max(1000).optional(),
  name: z.string().trim().min(2, 'Please enter your full name (at least 2 characters).'),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => /^\+91[6-9]\d{9}$/.test(normalizeIndianPhone(v)),
      'Please enter a valid 10-digit Indian WhatsApp number (e.g. +91 98765 43210).'
    ),
  email: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Please enter a valid email address.'),
  hp: z.string().optional(),
});

type LeadFormValues = z.infer<typeof leadFormSchema>;

interface LeadFormProps {
  page?: string;
  defaultNote?: string;
}

export function LeadForm({ page = '/', defaultNote = '' }: LeadFormProps) {
  const [step, setStep] = useState<number>(0);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [started, setStarted] = useState(false);

  const mountedAtRef = useRef<number>(Date.now());
  const containerRef = useRef<HTMLDivElement>(null);
  const stepWrapRef = useRef<HTMLDivElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const tickPathRef = useRef<SVGPathElement>(null);
  const prevStepRef = useRef<number>(0);

  const form = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    mode: 'onTouched',
    defaultValues: {
      services: [],
      goal: '',
      note: defaultNote,
      name: '',
      phone: '+91 ',
      email: '',
      hp: '',
    },
  });

  const { watch, setValue, register, trigger, getValues, formState } = form;
  const services = watch('services') || [];
  const goal = watch('goal') || '';
  const note = watch('note') || '';
  const name = watch('name') || '';
  const phone = watch('phone') || '';
  const email = watch('email') || '';

  // Capture UTMs & restore sessionStorage
  useEffect(() => {
    captureAttribution();
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.services)) setValue('services', parsed.services);
        if (typeof parsed.goal === 'string') setValue('goal', parsed.goal);
        if (typeof parsed.note === 'string' && parsed.note) setValue('note', parsed.note);
        if (typeof parsed.name === 'string') setValue('name', parsed.name);
        if (typeof parsed.phone === 'string' && parsed.phone) setValue('phone', parsed.phone);
        if (typeof parsed.email === 'string') setValue('email', parsed.email);
        if (typeof parsed.step === 'number' && parsed.step >= 0 && parsed.step <= 2) {
          setStep(parsed.step);
        }
      }
    } catch {}
  }, [setValue]);

  // Persist to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ step, services, goal, note, name, phone, email })
      );
    } catch {}
  }, [step, services, goal, note, name, phone, email]);

  // GSAP step slide transition + focus management
  useGSAP(
    () => {
      if (sent || !stepWrapRef.current) return;
      const dir = step >= prevStepRef.current ? 1 : -1;
      prevStepRef.current = step;

      const mm = gsap.matchMedia();
      mm.add(GSAP_MM_CONDITIONS, (ctx) => {
        if (ctx.conditions?.reduce) {
          gsap.fromTo(stepWrapRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
          return;
        }
        gsap.fromTo(
          stepWrapRef.current,
          { x: dir * 36, autoAlpha: 0 },
          { x: 0, autoAlpha: 1, duration: 0.35, ease: 'power3.out' }
        );
      });
    },
    { scope: containerRef, dependencies: [step, sent] }
  );

  // Success starburst + DrawSVG-style tick
  useGSAP(
    () => {
      if (!sent || !successRef.current) return;
      const mm = gsap.matchMedia();
      mm.add(GSAP_MM_CONDITIONS, (ctx) => {
        if (ctx.conditions?.reduce) {
          gsap.fromTo(successRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
          return;
        }
        const burst = successRef.current?.querySelector('.lf-burst');
        if (burst) {
          gsap.fromTo(
            burst,
            { scale: 0.4, rotation: -30, autoAlpha: 0 },
            { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.6, ease: 'back.out(2)' }
          );
        }
        if (tickPathRef.current) {
          const len = tickPathRef.current.getTotalLength();
          gsap.fromTo(
            tickPathRef.current,
            { strokeDasharray: len, strokeDashoffset: len },
            { strokeDashoffset: 0, duration: 0.45, delay: 0.22, ease: 'power2.out' }
          );
        }
      });
    },
    { scope: containerRef, dependencies: [sent] }
  );

  const markStarted = () => {
    if (!started) {
      setStarted(true);
      pushDataLayer('form_start', { page });
    }
  };

  const toggleService = (id: string, btnEl: HTMLButtonElement) => {
    markStarted();
    const exists = services.includes(id);
    const next = exists ? services.filter((x) => x !== id) : [...services, id];
    setValue('services', next, { shouldValidate: true, shouldTouch: true });

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) {
      gsap.fromTo(btnEl, { scale: 0.96 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' });
    }
  };

  const stepValid =
    step === 0
      ? services.length > 0
      : step === 1
      ? goal.length > 0
      : name.trim().length >= 2 && /^\+91[6-9]\d{9}$/.test(normalizeIndianPhone(phone)) && (!email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()));

  const goNext = async () => {
    setServerError(null);
    if (step === 0) {
      const ok = await trigger('services');
      if (!ok) {
        setLiveAnnouncement('Please pick at least one service.');
        return;
      }
      pushDataLayer('form_step', { step: 2, services, goal });
      setStep(1);
      setLiveAnnouncement('Question 2 of 3: What is the main goal?');
      setTimeout(() => stepHeadingRef.current?.focus(), 60);
      return;
    }

    if (step === 1) {
      const ok = await trigger('goal');
      if (!ok) {
        setLiveAnnouncement('Please pick your main goal.');
        return;
      }
      pushDataLayer('form_step', { step: 3, services, goal });
      setStep(2);
      setLiveAnnouncement('Question 3 of 3: How should we reach you?');
      setTimeout(() => stepHeadingRef.current?.focus(), 60);
      return;
    }

    // Step 2: submit
    const ok = await trigger(['name', 'phone', 'email']);
    if (!ok) {
      setLiveAnnouncement('Please check your name, WhatsApp number, and email.');
      return;
    }

    if (submitting) return;
    setSubmitting(true);

    try {
      const vals = getValues();
      const attr = captureAttribution();
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          services: vals.services,
          goal: vals.goal,
          note: vals.note || '',
          name: vals.name.trim(),
          phone: normalizeIndianPhone(vals.phone),
          email: (vals.email || '').trim(),
          hp: vals.hp || '',
          elapsedMs: Date.now() - mountedAtRef.current,
          page,
          ...attr,
          timestamp: new Date().toISOString(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not send right now. Please try again.');
      }

      pushDataLayer('generate_lead', {
        services: vals.services,
        goal: vals.goal,
        page,
      });

      setSent(true);
      setLiveAnnouncement(`Got it, ${vals.name.trim().split(' ')[0]}! Form submitted.`);
      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch {}
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong. Please retry.';
      setServerError(msg);
      setLiveAnnouncement(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const firstName = name.trim().split(/\s+/)[0] || 'friend';
  const svcText = services.join(', ') || 'your project';

  return (
    <div
      ref={containerRef}
      className="bg-white text-brand-navy border-2 border-brand-navy rounded-[28px] p-5 sm:p-9 shadow-hard relative"
    >
      {/* Screen-reader live region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {!sent ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            goNext();
          }}
          noValidate
        >
          {/* Honeypot */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
            {...register('hp')}
          />

          {/* Step header */}
          <div className="flex justify-between items-center gap-3 mb-4">
            <span className="text-[13px] font-bold uppercase tracking-[0.1em] text-brand-blue">
              Question {step + 1} of 3
            </span>
            <span className="font-hand text-[20px] text-brand-muted">takes ~30 seconds</span>
          </div>

          {/* 3-segment progress bar */}
          <div className="grid grid-cols-3 gap-1.5 mb-6" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`h-2 rounded-pill transition-colors duration-200 ${
                  i <= step ? 'bg-brand-blue' : 'bg-brand-border'
                }`}
              />
            ))}
          </div>

          <div ref={stepWrapRef}>
            {/* Q1 */}
            {step === 0 && (
              <div>
                <h3
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="font-display font-semibold text-[clamp(24px,3vw,30px)] tracking-[-0.02em] m-0 mb-1.5 outline-none"
                >
                  What can we help you with?
                </h3>
                <p className="m-0 mb-5 text-[15px] text-brand-muted">Pick one or more.</p>

                <div className="tiles-sm grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                  {SERVICE_TILES.map((s) => {
                    const on = services.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={on}
                        onClick={(e) => toggleService(s.id, e.currentTarget)}
                        className={`tile-sm relative text-left rounded-[20px] p-4 flex flex-col gap-3 min-h-[120px] transition-all cursor-pointer ${
                          on
                            ? 'bg-brand-navy text-white border-2 border-brand-navy -rotate-[1.5deg]'
                            : 'bg-white text-brand-navy border-2 border-brand-border hover:border-brand-navy/40'
                        }`}
                      >
                        <span
                          className="w-[46px] h-[46px] shrink-0 rounded-[14px] grid place-items-center"
                          style={{ backgroundColor: s.bg }}
                        >
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#0B1533"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d={s.icon} />
                            {s.icon2 && <path d={s.icon2} stroke="#2B59FF" />}
                          </svg>
                        </span>

                        <span
                          className={`absolute top-2.5 right-2.5 w-6 h-6 rounded-full grid place-items-center ${
                            on
                              ? 'bg-brand-lime text-brand-navy'
                              : 'border-2 border-brand-border-strong text-transparent'
                          }`}
                          aria-hidden="true"
                        >
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M5 12l5 5 9-10" />
                          </svg>
                        </span>

                        <span className="text-[14px] sm:text-[15px] font-bold leading-tight pr-4">
                          {s.id}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {formState.touchedFields.services && formState.errors.services && (
                  <p className="text-xs font-semibold text-[#B42318] mt-2 mb-0">
                    {formState.errors.services.message}
                  </p>
                )}
              </div>
            )}

            {/* Q2 */}
            {step === 1 && (
              <div>
                <h3
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="font-display font-semibold text-[clamp(24px,3vw,30px)] tracking-[-0.02em] m-0 mb-1.5 outline-none"
                >
                  What&apos;s the main goal?
                </h3>
                <p className="m-0 mb-5 text-[15px] text-brand-muted">
                  Pick the closest one. Add details if you like.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                  {GOAL_OPTIONS.map((g, idx) => {
                    const on = goal === g.label;
                    return (
                      <button
                        key={g.label}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          markStarted();
                          setValue('goal', g.label, { shouldValidate: true, shouldTouch: true });
                        }}
                        className={`text-left rounded-[18px] p-4 flex items-center gap-3 cursor-pointer transition-colors min-h-[64px] ${
                          on
                            ? 'bg-brand-blue text-white border-2 border-brand-blue'
                            : 'bg-[#F9FAFD] text-brand-navy border-2 border-brand-border hover:border-brand-navy/40'
                        }`}
                      >
                        <span
                          className={`font-display text-[20px] font-bold shrink-0 w-8 h-8 rounded-[10px] grid place-items-center ${
                            on
                              ? 'bg-brand-lime text-brand-navy'
                              : 'bg-brand-blue-tint text-brand-blue'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="flex flex-col gap-0.5">
                          <strong className="text-[15px] font-bold">{g.label}</strong>
                          <span className={`text-[13px] ${on ? 'text-white/85' : 'text-brand-muted'}`}>
                            {g.desc}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <label htmlFor="lf-note" className="block text-[14px] font-semibold mb-2">
                  Anything else? <span className="font-normal text-brand-muted">(optional)</span>
                </label>
                <textarea
                  id="lf-note"
                  rows={3}
                  placeholder="e.g. We sell handmade candles and want a Shopify store + Meta ads before Diwali"
                  className="w-full rounded-[16px] border-2 border-brand-border p-3.5 text-[16px] bg-[#F9FAFD] resize-y text-brand-navy"
                  {...register('note')}
                />
              </div>
            )}

            {/* Q3 */}
            {step === 2 && (
              <div>
                <h3
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="font-display font-semibold text-[clamp(24px,3vw,30px)] tracking-[-0.02em] m-0 mb-1.5 outline-none"
                >
                  How should we reach you?
                </h3>
                <p className="m-0 mb-5 text-[15px] text-brand-muted">
                  A real human replies within 1 working day.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="lf-name" className="text-[14px] font-semibold">
                      Your name
                    </label>
                    <input
                      id="lf-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Full name"
                      className="h-[54px] rounded-[16px] border-2 border-brand-border px-4 text-[16px] bg-[#F9FAFD] text-brand-navy"
                      {...register('name', { onChange: markStarted })}
                    />
                    {formState.touchedFields.name && formState.errors.name && (
                      <span className="text-xs font-semibold text-[#B42318]">
                        {formState.errors.name.message}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="lf-phone" className="text-[14px] font-semibold">
                      WhatsApp number
                    </label>
                    <input
                      id="lf-phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      className="h-[54px] rounded-[16px] border-2 border-brand-border px-4 text-[16px] bg-[#F9FAFD] text-brand-navy"
                      {...register('phone', { onChange: markStarted })}
                    />
                    {formState.touchedFields.phone && formState.errors.phone && (
                      <span className="text-xs font-semibold text-[#B42318]">
                        {formState.errors.phone.message}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-3.5 flex flex-col gap-1.5">
                  <label htmlFor="lf-email" className="text-[14px] font-semibold">
                    Email <span className="font-normal text-brand-muted">(optional)</span>
                  </label>
                  <input
                    id="lf-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@brand.com"
                    className="h-[54px] rounded-[16px] border-2 border-brand-border px-4 text-[16px] bg-[#F9FAFD] text-brand-navy"
                    {...register('email')}
                  />
                  {formState.touchedFields.email && formState.errors.email && (
                    <span className="text-xs font-semibold text-[#B42318]">
                      {formState.errors.email.message}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {serverError && (
            <div
              role="alert"
              className="mt-4 rounded-[14px] border-2 border-[#B42318] bg-[#FDECEA] text-[#B42318] px-4 py-3 text-sm font-medium"
            >
              {serverError}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-between items-center gap-3 mt-6 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setServerError(null);
                if (step > 0) setStep(step - 1);
              }}
              className={`h-[52px] px-5 rounded-pill border-2 border-brand-border bg-white text-[15px] font-semibold text-brand-navy cursor-pointer ${
                step === 0 ? 'invisible pointer-events-none' : 'hover:border-brand-navy'
              }`}
            >
              ← Back
            </button>

            <button
              type="submit"
              disabled={!stepValid || submitting}
              className={`h-[54px] px-7 rounded-pill font-display text-[16px] font-bold transition-all ${
                stepValid && !submitting
                  ? 'bg-brand-lime text-brand-navy border-2 border-brand-navy shadow-hard-sm cursor-pointer hover:-translate-y-0.5'
                  : 'bg-[#EEF1F7] text-brand-muted border-2 border-brand-border cursor-not-allowed'
              }`}
            >
              {submitting ? 'Sending…' : step === 2 ? 'Send it our way →' : 'Next →'}
            </button>
          </div>
        </form>
      ) : (
        <div
          ref={successRef}
          className="text-center py-7 flex flex-col items-center gap-3.5"
        >
          <div className="lf-burst relative w-[120px] h-[120px]">
            <svg
              width="120"
              height="120"
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="absolute inset-0"
            >
              <path
                d="M50.0 0.0 L59.8 13.3 L75.0 6.7 L76.9 23.1 L93.3 25.0 L86.7 40.2 L100.0 50.0 L86.7 59.8 L93.3 75.0 L76.9 76.9 L75.0 93.3 L59.8 86.7 L50.0 100.0 L40.2 86.7 L25.0 93.3 L23.1 76.9 L6.7 75.0 L13.3 59.8 L0.0 50.0 L13.3 40.2 L6.7 25.0 L23.1 23.1 L25.0 6.7 L40.2 13.3Z"
                fill="#D7F75B"
                stroke="#0B1533"
                strokeWidth="2"
              />
            </svg>
            <span className="absolute inset-0 grid place-items-center">
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#0B1533"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path ref={tickPathRef} d="M5 12l5 5 9-10" />
              </svg>
            </span>
          </div>

          <h3 className="font-display font-semibold text-[32px] tracking-[-0.02em] m-0">
            Got it, {firstName}!
          </h3>
          <p className="m-0 max-w-[400px] text-[16px] leading-[1.6] text-brand-muted">
            We&apos;ll WhatsApp you within 1 working day with next steps for{' '}
            <strong className="text-brand-navy">{svcText}</strong>.
          </p>
          <span className="font-hand text-[24px] text-brand-blue">talk soon ✌</span>
        </div>
      )}

      {/* No-JS single-page fallback */}
      <noscript>
        <form method="POST" action="/api/lead" className="mt-6 pt-6 border-t border-brand-border flex flex-col gap-4">
          <p className="font-bold text-sm m-0">JavaScript is off — fill all 3 questions below:</p>
          <input type="hidden" name="page" value={page} />
          <fieldset className="border-0 p-0 m-0 flex flex-wrap gap-3">
            <legend className="text-sm font-semibold mb-2">1. What can we help you with?</legend>
            {SERVICE_TILES.map((s) => (
              <label key={s.id} className="inline-flex items-center gap-1.5 text-sm">
                <input type="checkbox" name="services" value={s.id} />
                {s.id}
              </label>
            ))}
          </fieldset>
          <div>
            <label className="block text-sm font-semibold mb-1" htmlFor="nojs-goal">
              2. Main goal
            </label>
            <select id="nojs-goal" name="goal" required className="w-full h-11 border border-brand-border rounded-xl px-3">
              {GOAL_OPTIONS.map((g) => (
                <option key={g.label} value={g.label}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
          <input name="note" placeholder="Anything else? (optional)" className="h-11 border border-brand-border rounded-xl px-3" />
          <input name="name" required placeholder="Your name" className="h-11 border border-brand-border rounded-xl px-3" />
          <input name="phone" required placeholder="WhatsApp (+91...)" className="h-11 border border-brand-border rounded-xl px-3" />
          <input name="email" type="email" placeholder="Email (optional)" className="h-11 border border-brand-border rounded-xl px-3" />
          <button type="submit" className="h-12 px-6 rounded-pill bg-brand-lime text-brand-navy font-bold border-2 border-brand-navy">
            Send it our way →
          </button>
        </form>
      </noscript>
    </div>
  );
}

export default LeadForm;
