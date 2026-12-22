import React from 'react';
import Link from 'next/link';
import { SITE_CONFIG } from '@/content/site';

export type CrumbItem = {
  label: string;
  href?: string;
};

type Props = {
  items: CrumbItem[];
  tone?: 'onBlue' | 'onLight' | 'onDark';
  className?: string;
};

export function Breadcrumb({ items, tone = 'onBlue', className = '' }: Props) {
  const baseUrl = SITE_CONFIG.domain;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label,
      ...(item.href ? { item: `${baseUrl}${item.href}` } : {}),
    })),
  };

  const textCls =
    tone === 'onLight'
      ? 'text-v4-muted'
      : 'text-white/75';
  const activeCls = tone === 'onLight' ? 'text-v4-ink' : 'text-v4-lime';

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <nav
        aria-label="Breadcrumb"
        className={`flex flex-wrap items-center gap-2 font-ui font-bold text-[12px] tracking-[0.08em] uppercase ${textCls} ${className}`}
      >
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <React.Fragment key={`${item.label}-${idx}`}>
              {idx > 0 && <span aria-hidden="true">/</span>}
              {item.href && !isLast ? (
                <Link href={item.href} className="inline-flex items-center min-h-[44px] md:min-h-0 hover:underline">
                  {item.label}
                </Link>
              ) : (
                <span className={`inline-flex items-center min-h-[44px] md:min-h-0 ${isLast ? activeCls : ''}`}>{item.label}</span>
              )}
            </React.Fragment>
          );
        })}
      </nav>
    </>
  );
}
