'use client';

import React, { useEffect, useState } from 'react';
import { pushDataLayer } from '@/lib/analytics';

export type TocHeading = {
  id: string;
  text: string;
};

export function ReadingProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-transparent pointer-events-none"
    >
      <div
        className="h-full bg-v4-lime transition-[width] duration-75"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function ArticleToc({ headings }: { headings: TocHeading[] }) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id || '');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (headings.length === 0) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-120px 0px -65% 0px', threshold: 0.1 }
    );

    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) obs.observe(el);
    });

    return () => obs.disconnect();
  }, [headings]);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 112;
    window.scrollTo({ top: y, behavior: 'smooth' });
    window.history.replaceState(null, '', `#${id}`);
    setActiveId(id);
    setMobileOpen(false);
  };

  if (headings.length === 0) return null;

  return (
    <>
      {/* Mobile collapsible box */}
      <div className="lg:hidden mb-8 rounded-[20px] bg-white border border-v4-line-light overflow-hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-expanded={mobileOpen}
          className="w-full px-5 py-4 flex items-center justify-between font-ui font-bold text-[15px] text-v4-ink"
        >
          <span>In this article</span>
          <span>{mobileOpen ? '−' : '+'}</span>
        </button>
        {mobileOpen && (
          <ul className="px-5 pb-4 m-0 list-none flex flex-col gap-2 border-t border-v4-line-light pt-3">
            {headings.map((h) => (
              <li key={h.id}>
                <button
                  type="button"
                  onClick={() => jumpTo(h.id)}
                  className={`text-left text-[14px] ${
                    activeId === h.id
                      ? 'font-bold text-v4-blue'
                      : 'text-v4-muted hover:text-v4-ink'
                  }`}
                >
                  {h.text}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Desktop sticky TOC */}
      <aside className="hidden lg:block sticky top-[120px]">
        <div className="font-ui font-bold text-[11.5px] tracking-[0.14em] uppercase text-v4-muted mb-3">
          In this article
        </div>
        <ul className="m-0 p-0 list-none flex flex-col gap-2.5 border-l-2 border-v4-line-light pl-4">
          {headings.map((h) => (
            <li key={h.id}>
              <button
                type="button"
                onClick={() => jumpTo(h.id)}
                className={`text-left text-[14px] leading-snug transition-colors cursor-pointer ${
                  activeId === h.id
                    ? 'font-bold text-v4-blue border-l-2 border-v4-blue -ml-[18px] pl-4'
                    : 'text-v4-muted hover:text-v4-ink'
                }`}
              >
                {h.text}
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
}

export function ArticleShare({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      pushDataLayer('share', { network: 'copy' });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="flex lg:flex-col gap-2.5 lg:sticky lg:top-[120px]">
      <div className="hidden lg:block font-ui font-bold text-[11.5px] tracking-[0.14em] uppercase text-v4-muted mb-1">
        Share
      </div>
      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => pushDataLayer('share', { network: 'whatsapp' })}
        className="rounded-full bg-white border border-v4-line-light px-4 py-2 font-ui font-bold text-[13px] text-v4-ink hover:border-v4-ink"
      >
        WhatsApp
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => pushDataLayer('share', { network: 'linkedin' })}
        className="rounded-full bg-white border border-v4-line-light px-4 py-2 font-ui font-bold text-[13px] text-v4-ink hover:border-v4-ink"
      >
        LinkedIn
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => pushDataLayer('share', { network: 'x' })}
        className="rounded-full bg-white border border-v4-line-light px-4 py-2 font-ui font-bold text-[13px] text-v4-ink hover:border-v4-ink"
      >
        X
      </a>
      <button
        type="button"
        onClick={copyLink}
        className="rounded-full bg-v4-ink text-white px-4 py-2 font-ui font-bold text-[13px] cursor-pointer text-left"
      >
        {copied ? 'Link copied ✓' : 'Copy link'}
      </button>
    </div>
  );
}
