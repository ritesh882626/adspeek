'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowDiag } from '@/components/icons';
import { getWhatsAppUrl } from '@/content/site';
import { pushDataLayer } from '@/lib/analytics';

export type BoardCity = {
  slug: string;
  name: string;
  region: string;
  code: string;
};

type Props = {
  indiaCities: BoardCity[];
  abroadCities: BoardCity[];
};

const SERVICE_TAGS = ['STORES', 'APPS', 'ADS', 'TRACKING'];

export function LocationsBoards({ indiaCities, abroadCities }: Props) {
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const filteredIndia = useMemo(
    () =>
      q
        ? indiaCities.filter(
            (c) =>
              c.name.toLowerCase().includes(q) ||
              c.region.toLowerCase().includes(q) ||
              c.code.toLowerCase().includes(q)
          )
        : indiaCities,
    [indiaCities, q]
  );

  const filteredAbroad = useMemo(
    () =>
      q
        ? abroadCities.filter(
            (c) =>
              c.name.toLowerCase().includes(q) ||
              c.region.toLowerCase().includes(q) ||
              c.code.toLowerCase().includes(q)
          )
        : abroadCities,
    [abroadCities, q]
  );

  const noneFound = filteredIndia.length === 0 && filteredAbroad.length === 0;

  return (
    <div className="flex flex-col gap-16">
      {/* Live City Search */}
      <div className="max-w-[560px]">
        <label htmlFor="v4-city-search" className="sr-only">
          Search cities or regions
        </label>
        <input
          id="v4-city-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search city or state (e.g. Mumbai, Dubai, Gujarat)..."
          className="w-full h-[54px] rounded-full bg-v4-card border border-v4-line-dark text-white px-6 text-[15.5px] placeholder:text-white/45"
        />
      </div>

      {noneFound && (
        <div className="rounded-[24px] bg-v4-card border border-v4-line-dark p-8 text-center">
          <p className="font-ui font-bold text-[18px] text-white mb-3">
            No match — we probably still work there. Ask us.
          </p>
          <a
            href={getWhatsAppUrl(`Hi adspeek, do you work with brands in ${query.trim() || 'my city'}?`)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-ui font-bold text-v4-lime underline"
          >
            Chat on WhatsApp →
          </a>
        </div>
      )}

      {/* India Board */}
      {filteredIndia.length > 0 && (
        <div>
          <div className="mb-6">
            <span className="font-ui font-bold text-[12px] tracking-[0.16em] uppercase text-v4-lime">
              India
            </span>
            <h2 className="font-display uppercase text-[42px] md:text-[74px] leading-[0.95] text-white mt-2">
              Cities across India.
            </h2>
            <p className="text-[15.5px] text-white/75 mt-2 max-w-[600px]">
              Each city page covers local brands we work with, common questions, and how projects run
              remotely.
            </p>
          </div>

          <BoardTable cities={filteredIndia} />
        </div>
      )}

      {/* Abroad Board */}
      {filteredAbroad.length > 0 && (
        <div>
          <div className="mb-6">
            <span className="font-ui font-bold text-[12px] tracking-[0.16em] uppercase text-v4-lime">
              International
            </span>
            <h2 className="font-display uppercase text-[42px] md:text-[74px] leading-[0.95] text-white mt-2">
              And abroad.
            </h2>
          </div>

          <BoardTable cities={filteredAbroad} />
        </div>
      )}
    </div>
  );
}

function BoardTable({ cities }: { cities: BoardCity[] }) {
  return (
    <div
      className="rounded-[24px] bg-v4-card border border-v4-line-dark overflow-hidden"
      style={{ perspective: '900px' }}
    >
      <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3.5 border-b border-v4-line-dark font-ui font-bold text-[11.5px] tracking-[0.14em] uppercase text-white/50">
        <div className="col-span-2">Code</div>
        <div className="col-span-3">City</div>
        <div className="col-span-3">Region</div>
        <div className="col-span-3">Services</div>
        <div className="col-span-1 text-right">Go</div>
      </div>

      <div className="divide-y divide-v4-line-dark">
        {cities.map((c) => (
          <Link
            key={c.slug}
            href={`/shopify-development/${c.slug}`}
            data-flap-row
            onClick={() => pushDataLayer('city_click', { city: c.slug })}
            className="group grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 px-5 md:px-6 py-5 items-center hover:bg-white/[0.04] transition-colors"
          >
            <div className="md:col-span-2 font-display text-[24px] md:text-[28px] text-v4-lime leading-none">
              {c.code}
            </div>
            <div className="md:col-span-3 font-ui font-extrabold text-[19px] text-white group-hover:text-v4-lime transition-colors">
              {c.name}
            </div>
            <div className="md:col-span-3 text-[14.5px] text-white/70">{c.region}</div>
            <div className="md:col-span-3 flex flex-wrap gap-1.5">
              {SERVICE_TAGS.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-white/10 px-2.5 py-0.5 font-ui font-bold text-[10.5px] tracking-[0.08em] text-white/85"
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="md:col-span-1 flex md:justify-end">
              <span className="v4-ar w-9 h-9 rounded-full bg-white/10 group-hover:bg-v4-lime grid place-items-center transition-colors">
                <ArrowDiag size={15} color="#FFFFFF" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
