import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import {
  extractHeadings,
  getAllGuides,
  getGuide,
  getRelatedGuides,
} from '@/lib/guides';
import { SITE_CONFIG } from '@/content/site';
import { ArrowDiag } from '@/components/icons';
import { SiteShellV4 } from '@/components/v4/layout/SiteShellV4';
import {
  Breadcrumb,
  Button,
  Chip,
  Container,
  CtaBand,
  Faq,
  Highlight,
  Label,
  Section,
} from '@/components/v4/ui';
import {
  ArticleShare,
  ArticleToc,
  ReadingProgressBar,
} from '@/components/v4/blog/ArticleClient';

export function generateStaticParams() {
  return getAllGuides().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getGuide(slug);
  if (!article) return { title: 'Article Not Found | adspeek' };

  const { frontmatter } = article;
  return {
    title: `${frontmatter.title} | adspeek`,
    description: frontmatter.description,
    alternates: {
      canonical: `${SITE_CONFIG.domain}/guides/${frontmatter.slug}`,
    },
  };
}

export default async function GuideArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getGuide(slug);
  if (!article) notFound();

  const { frontmatter, content } = article;
  const headings = extractHeadings(content);
  const related = getRelatedGuides(slug, 3);
  const fullUrl = `${SITE_CONFIG.domain}/guides/${frontmatter.slug}`;

  let h2Count = 0;

  const mdxComponents = {
    h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => {
      h2Count += 1;
      const showInlineCta = h2Count === 3;
      return (
        <>
          {showInlineCta && (
            <div className="my-10 rounded-[24px] bg-v4-blue text-white v4-dots p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div>
                <div className="font-ui font-bold text-[11.5px] tracking-[0.14em] uppercase text-v4-lime mb-1">
                  Need a hand?
                </div>
                <div className="font-display uppercase text-[28px] leading-none">
                  Want us to audit this for your brand?
                </div>
              </div>
              <Button href={`/start?service=${frontmatter.service}`} variant="lime" size="md">
                Start a project
              </Button>
            </div>
          )}
          <h2
            {...props}
            className="font-display uppercase text-[32px] md:text-[42px] leading-[0.98] text-v4-ink mt-10 mb-4 scroll-mt-[110px]"
          />
        </>
      );
    },
    h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <h3
        {...props}
        className="font-ui font-extrabold text-[21px] text-v4-ink mt-7 mb-2.5"
      />
    ),
    p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
      <p {...props} className="text-[17px] leading-[1.75] text-v4-muted mb-5" />
    ),
    ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
      <ul {...props} className="list-disc pl-6 mb-6 flex flex-col gap-2 text-[16.5px] text-v4-muted" />
    ),
    ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
      <ol {...props} className="list-decimal pl-6 mb-6 flex flex-col gap-2 text-[16.5px] text-v4-muted" />
    ),
    blockquote: (props: React.HTMLAttributes<HTMLQuoteElement>) => (
      <blockquote
        {...props}
        className="my-7 rounded-[20px] bg-v4-lime text-v4-ink p-6 font-ui font-bold text-[17px] leading-[1.55] border border-v4-ink/15"
      />
    ),
    table: (props: React.HTMLAttributes<HTMLTableElement>) => (
      <div className="my-7 overflow-x-auto rounded-[18px] border border-v4-line-light bg-white">
        <table {...props} className="w-full text-left border-collapse text-[14.5px]" />
      </div>
    ),
    th: (props: React.ThHTMLAttributes<HTMLTableCellElement>) => (
      <th {...props} className="p-3.5 bg-v4-off font-ui font-bold text-v4-ink border-b border-v4-line-light" />
    ),
    td: (props: React.TdHTMLAttributes<HTMLTableCellElement>) => (
      <td {...props} className="p-3.5 text-v4-muted border-b border-v4-line-light" />
    ),
  };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: frontmatter.title,
    description: frontmatter.description,
    datePublished: frontmatter.date,
    dateModified: frontmatter.updated || frontmatter.date,
    author: {
      '@type': 'Organization',
      name: 'adspeek',
      url: SITE_CONFIG.domain,
    },
    publisher: {
      '@type': 'Organization',
      name: 'adspeek',
      url: SITE_CONFIG.domain,
    },
    mainEntityOfPage: fullUrl,
  };

  return (
    <SiteShellV4 headerVariant="onBlue">
      <ReadingProgressBar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      {/* Blue Title Band */}
      <section className="bg-v4-blue text-white v4-dots pt-[112px] md:pt-[144px] pb-[110px] md:pb-[150px]">
        <Container>
          <Breadcrumb
            tone="onBlue"
            className="mb-6"
            items={[
              { label: 'Home', href: '/' },
              { label: 'Blog', href: '/guides' },
              { label: frontmatter.category },
            ]}
          />

          <div className="max-w-[920px]">
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <Chip tone="lime">{frontmatter.category}</Chip>
              <span className="text-[14px] font-ui font-semibold text-white/80">
                By the adspeek team · {frontmatter.date} · {frontmatter.readMinutes} min read
              </span>
            </div>

            <h1 className="font-display uppercase text-[44px] sm:text-[64px] md:text-[88px] leading-[0.94]">
              {frontmatter.title}
            </h1>
          </div>
        </Container>
      </section>

      {/* Overlapping Cover Image */}
      <div className="-mt-[72px] md:-mt-[100px] mb-12 relative z-10">
        <Container>
          <div className="relative w-full aspect-[16/8] max-h-[480px] rounded-[28px] overflow-hidden border-[6px] border-white shadow-soft bg-v4-card">
            <Image
              src={frontmatter.cover}
              alt={frontmatter.title}
              fill
              priority
              sizes="(max-width: 768px) 92vw, 1300px"
              className="object-cover"
            />
          </div>
        </Container>
      </div>

      {/* 3-Column Body */}
      <Section bg="off" compact>
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-3">
              <ArticleToc headings={headings} />
            </div>

            <article className="lg:col-span-7 min-w-0">
              <MDXRemote
                source={content}
                components={mdxComponents}
                options={{
                  mdxOptions: {
                    remarkPlugins: [remarkGfm],
                    rehypePlugins: [rehypeSlug],
                  },
                }}
              />
            </article>

            <div className="lg:col-span-2">
              <ArticleShare title={frontmatter.title} url={fullUrl} />
            </div>
          </div>
        </Container>
      </Section>

      {/* FAQ from frontmatter */}
      {frontmatter.faq && frontmatter.faq.length > 0 && (
        <Section bg="white">
          <Container>
            <div className="max-w-[920px]">
              <Faq
                label="FAQ"
                heading={
                  <>
                    Quick <Highlight>answers.</Highlight>
                  </>
                }
                items={frontmatter.faq}
              />
            </div>
          </Container>
        </Section>
      )}

      {/* Keep Reading */}
      {related.length > 0 && (
        <Section bg="off">
          <Container>
            <Label tone="onLight" className="mb-3">
              Keep reading
            </Label>
            <h2 className="font-display uppercase text-[40px] md:text-[64px] leading-[0.95] text-v4-ink mb-8">
              More <Highlight>guides.</Highlight>
            </h2>
            <div className="v4-hs grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((post) => (
                <Link
                  key={post.slug}
                  href={`/guides/${post.slug}`}
                  className="v4-cardx group rounded-[24px] bg-white border border-v4-line-light p-6 flex flex-col justify-between gap-6"
                >
                  <div>
                    <div className="text-[12px] font-ui font-bold uppercase tracking-[0.1em] text-v4-blue mb-2">
                      {post.category}
                    </div>
                    <h3 className="font-ui font-extrabold text-[18px] leading-[1.3] text-v4-ink group-hover:text-v4-blue">
                      {post.title}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-v4-line-light">
                    <span className="font-ui font-bold text-[13px] text-v4-muted">
                      {post.readMinutes} min read
                    </span>
                    <ArrowDiag size={14} color="#0E0F13" />
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </Section>
      )}

      <CtaBand service={frontmatter.service} />
    </SiteShellV4>
  );
}
