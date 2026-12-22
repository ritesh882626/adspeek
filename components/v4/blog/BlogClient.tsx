'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { GuideFrontmatter } from '@/lib/guides';
import { ArrowDiag } from '@/components/icons';
import { Button, Chip } from '@/components/v4/ui';
import { pushDataLayer } from '@/lib/analytics';

export function BlogNewsletterCard() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      return;
    }
    setStatus('submitting');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, page: '/guides', source: 'blog_hero' }),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok) throw new Error('failed');
      setStatus('success');
      pushDataLayer('newsletter_signup', { source: 'blog_hero' });
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="rounded-[24px] bg-v4-ink text-white border border-white/15 p-6 sm:p-7 shadow-soft">
      <div className="font-ui font-bold text-[11.5px] tracking-[0.14em] uppercase text-v4-lime mb-2">
        Growth notes
      </div>
      <h2 className="font-display uppercase text-[28px] sm:text-[32px] leading-none mb-2">
        One practical idea every two weeks.
      </h2>
      <p className="text-[14px] text-white/75 mb-5">
        Store CRO, Meta creative testing and tracking fixes. No fluff.
      </p>

      {status === 'success' ? (
        <div className="rounded-full bg-v4-card border border-v4-lime/50 px-5 py-3 text-[14px] font-ui font-bold text-v4-lime">
          ✓ You&apos;re in. One useful idea every two weeks.
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2">
          <label htmlFor="blog-hero-nl" className="sr-only">
            Email address
          </label>
          <input
            id="blog-hero-nl"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@brand.com"
            className="flex-1 min-w-0 h-12 rounded-full bg-v4-card border border-v4-line-dark px-5 text-[15px] text-white placeholder:text-white/45"
          />
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="h-12 px-5 rounded-full bg-v4-lime text-v4-ink font-ui font-extrabold text-[14px] shrink-0 cursor-pointer"
          >
            {status === 'submitting' ? 'Sending...' : 'Subscribe'}
          </button>
        </form>
      )}
      {status === 'error' && (
        <p role="alert" className="text-[13px] text-[#FF7B7B] mt-2">
          Something went wrong. Check your email or WhatsApp us.
        </p>
      )}
    </div>
  );
}

export function BlogGridClient({ guides }: { guides: GuideFrontmatter[] }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [visibleCount, setVisibleCount] = useState(6);

  const featured = useMemo(
    () => guides.find((g) => g.featured) || guides[0],
    [guides]
  );

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    guides.forEach((g) => set.add(g.category));
    return Array.from(set);
  }, [guides]);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const cat = sp.get('category');
    if (cat && categories.some((c) => c.toLowerCase() === cat.toLowerCase())) {
      const match = categories.find((c) => c.toLowerCase() === cat.toLowerCase()) || 'All';
      setSelectedCategory(match);
    }
  }, [categories]);

  const handleCategory = (cat: string) => {
    setSelectedCategory(cat);
    setVisibleCount(6);
    pushDataLayer('blog_filter', { category: cat });

    const url = new URL(window.location.href);
    if (cat === 'All') {
      url.searchParams.delete('category');
    } else {
      url.searchParams.set('category', cat.toLowerCase());
    }
    window.history.replaceState({}, '', url.toString());
  };

  const filtered = useMemo(() => {
    const list =
      selectedCategory === 'All'
        ? guides.filter((g) => g.slug !== featured?.slug)
        : guides.filter((g) => g.category === selectedCategory);
    return list;
  }, [guides, selectedCategory, featured]);

  const shown = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  return (
    <div className="flex flex-col gap-12">
      {/* Featured Article */}
      {featured && (
        <Link
          href={`/guides/${featured.slug}`}
          onClick={() => pushDataLayer('blog_click', { slug: featured.slug })}
          className="v4-cardx group rounded-[28px] bg-white border border-v4-line-light overflow-hidden grid grid-cols-1 desk:grid-cols-12"
        >
          <div className="desk:col-span-6 relative min-h-[260px] desk:min-h-[360px] overflow-hidden bg-v4-off">
            <Image
              src={featured.cover}
              alt={featured.title}
              fill
              sizes="(max-width: 768px) 92vw, 50vw"
              className="object-cover"
            />
            <span className="absolute top-5 left-5 rounded-full bg-v4-lime text-v4-ink px-3.5 py-1.5 font-ui font-extrabold text-[11.5px] uppercase tracking-[0.1em]">
              Featured · {featured.category}
            </span>
          </div>

          <div className="desk:col-span-6 p-7 sm:p-10 flex flex-col justify-between gap-6">
            <div>
              <div className="text-[13px] font-ui font-semibold text-v4-muted mb-3">
                {featured.date} · {featured.readMinutes} min read
              </div>
              <h2 className="font-display uppercase text-[34px] sm:text-[44px] leading-[0.98] text-v4-ink group-hover:text-v4-blue transition-colors mb-4">
                {featured.title}
              </h2>
              <p className="text-[16px] leading-[1.6] text-v4-muted">
                {featured.description}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-v4-line-light">
              <span className="font-ui font-bold text-[15px] text-v4-ink">
                Read featured guide
              </span>
              <span className="v4-ar w-11 h-11 rounded-full bg-v4-off grid place-items-center">
                <ArrowDiag size={17} color="#0E0F13" />
              </span>
            </div>
          </div>
        </Link>
      )}

      {/* Category Chips */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <Chip
            key={cat}
            active={selectedCategory === cat}
            onClick={() => handleCategory(cat)}
          >
            {cat}
          </Chip>
        ))}
      </div>

      {/* 3-Column Grid */}
      <div className="grid grid-cols-1 tab:grid-cols-2 desk:grid-cols-3 gap-6">
        {shown.map((post) => (
          <Link
            key={post.slug}
            href={`/guides/${post.slug}`}
            onClick={() => pushDataLayer('blog_click', { slug: post.slug })}
            className="v4-cardx group rounded-[24px] bg-white border border-v4-line-light overflow-hidden flex flex-col justify-between"
          >
            <div className="relative h-[200px] w-full overflow-hidden bg-v4-off">
              <Image
                src={post.cover}
                alt={post.title}
                fill
                sizes="(max-width: 768px) 92vw, 33vw"
                className="object-cover"
              />
              <span className="absolute top-4 left-4 rounded-full bg-v4-blue text-white px-3 py-1 font-ui font-bold text-[11px] uppercase tracking-[0.08em]">
                {post.category}
              </span>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-5">
              <div>
                <div className="text-[12.5px] font-ui font-semibold text-v4-muted mb-2">
                  {post.date} · {post.readMinutes} min read
                </div>
                <h3 className="font-ui font-extrabold text-[19px] leading-[1.3] text-v4-ink group-hover:text-v4-blue transition-colors mb-2">
                  {post.title}
                </h3>
                <p className="text-[14px] leading-[1.55] text-v4-muted line-clamp-2">
                  {post.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-v4-line-light">
                <span className="font-ui font-bold text-[13.5px] text-v4-ink">
                  Read article
                </span>
                <span className="v4-ar w-9 h-9 rounded-full bg-v4-off grid place-items-center">
                  <ArrowDiag size={14} color="#0E0F13" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center pt-4">
          <Button
            variant="ink"
            size="md"
            onClick={() => setVisibleCount((c) => c + 6)}
          >
            Load more articles
          </Button>
        </div>
      )}
    </div>
  );
}
