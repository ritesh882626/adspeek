'use client';

import React, { useMemo, useState } from 'react';
import { formatCurrency } from '@/lib/quote/pricing';
import type { WorkspaceLead, WorkspaceQuote } from '@/lib/quote/workspace';

type Tab = 'menu' | 'lead' | 'revise' | 'upgrade';

interface Props {
  leads: WorkspaceLead[];
  openQuotes: WorkspaceQuote[];
  projects: WorkspaceQuote[];
  loading: boolean;
  loadError: string | null;
  onNewQuote: () => void;
  onPickLead: (lead: WorkspaceLead) => void;
  onPickRevise: (quote: WorkspaceQuote) => void;
  onPickUpgrade: (quote: WorkspaceQuote, upgradeType: 'Upgrade' | 'Extra') => void;
}

export const QuoteTeamStartScreen: React.FC<Props> = ({
  leads,
  openQuotes,
  projects,
  loading,
  loadError,
  onNewQuote,
  onPickLead,
  onPickRevise,
  onPickUpgrade,
}) => {
  const [tab, setTab] = useState<Tab>('menu');
  const [query, setQuery] = useState('');
  const [upgradeType, setUpgradeType] = useState<'Upgrade' | 'Extra'>('Upgrade');

  const q = query.trim().toLowerCase();

  const filteredLeads = useMemo(
    () =>
      q
        ? leads.filter(
            (l) =>
              l.name.toLowerCase().includes(q) ||
              (l.business || '').toLowerCase().includes(q) ||
              (l.whatsapp || '').toLowerCase().includes(q) ||
              (l.email || '').toLowerCase().includes(q) ||
              (l.needs || '').toLowerCase().includes(q)
          )
        : leads,
    [leads, q]
  );

  const filteredOpen = useMemo(
    () =>
      q
        ? openQuotes.filter(
            (qt) =>
              qt.quoteNo.toLowerCase().includes(q) ||
              (qt.client?.name || '').toLowerCase().includes(q) ||
              (qt.client?.business || '').toLowerCase().includes(q)
          )
        : openQuotes,
    [openQuotes, q]
  );

  const filteredProjects = useMemo(
    () =>
      q
        ? projects.filter(
            (qt) =>
              qt.quoteNo.toLowerCase().includes(q) ||
              (qt.client?.name || '').toLowerCase().includes(q) ||
              (qt.client?.business || '').toLowerCase().includes(q)
          )
        : projects,
    [projects, q]
  );

  if (tab === 'menu') {
    return (
      <div className="max-w-[820px] mx-auto flex flex-col gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1A1A1A] m-0 mb-2">
            What would you like to create?
          </h1>
          <p className="text-sm text-[#5C5F62] m-0">
            Start fresh, pull from a website lead, revise an open quote, or add an upgrade to an
            active project.
          </p>
        </div>

        {loadError && (
          <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 text-sm text-amber-900">
            Workspace list notice: {loadError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setTab('lead');
            }}
            className="text-left bg-white border border-[#E3E3E3] hover:border-[#008060] rounded-2xl p-6 flex flex-col gap-2 transition-colors cursor-pointer"
          >
            <span className="text-xs font-semibold uppercase tracking-wider text-[#008060]">
              From workspace leads
            </span>
            <span className="text-lg font-bold text-[#1A1A1A]">New quote from a lead</span>
            <span className="text-sm text-[#5C5F62]">
              Pick an enquiry to pre-fill client details and link the lead ID.
            </span>
          </button>

          <button
            type="button"
            onClick={onNewQuote}
            className="text-left bg-white border-2 border-[#008060] rounded-2xl p-6 flex flex-col gap-2 transition-colors cursor-pointer"
          >
            <span className="text-xs font-semibold uppercase tracking-wider text-[#008060]">
              Blank quote
            </span>
            <span className="text-lg font-bold text-[#1A1A1A]">New quote</span>
            <span className="text-sm text-[#5C5F62]">
              Enter client details manually and build a fresh scope.
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuery('');
              setTab('revise');
            }}
            className="text-left bg-white border border-[#E3E3E3] hover:border-[#008060] rounded-2xl p-6 flex flex-col gap-2 transition-colors cursor-pointer"
          >
            <span className="text-xs font-semibold uppercase tracking-wider text-[#5C5F62]">
              Open quotes ({loading ? '…' : openQuotes.length})
            </span>
            <span className="text-lg font-bold text-[#1A1A1A]">Revise a quote</span>
            <span className="text-sm text-[#5C5F62]">
              Load an existing quote and create its next version.
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuery('');
              setTab('upgrade');
            }}
            className="text-left bg-white border border-[#E3E3E3] hover:border-[#008060] rounded-2xl p-6 flex flex-col gap-2 transition-colors cursor-pointer"
          >
            <span className="text-xs font-semibold uppercase tracking-wider text-[#5C5F62]">
              Active projects ({loading ? '…' : projects.length})
            </span>
            <span className="text-lg font-bold text-[#1A1A1A]">Upgrade a project</span>
            <span className="text-sm text-[#5C5F62]">
              Add new scope or extra work on top of a signed project.
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[820px] mx-auto flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setTab('menu')}
          className="text-sm font-semibold text-[#5C5F62] hover:text-[#1A1A1A] cursor-pointer"
        >
          ← Back to choices
        </button>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, quote #, business or email…"
          className="w-full max-w-[320px] h-10 rounded-xl border border-[#D4D4D4] bg-white px-3.5 text-sm"
        />
      </div>

      {tab === 'lead' && (
        <div className="flex flex-col gap-3">
          <h2 className="text-xl font-bold text-[#1A1A1A] m-0">Pick a lead</h2>
          {filteredLeads.length === 0 ? (
            <div className="bg-white border border-[#E3E3E3] rounded-2xl p-6 text-sm text-[#5C5F62]">
              {loading ? 'Loading leads…' : 'No matching leads found.'}
            </div>
          ) : (
            filteredLeads.map((l) => (
              <button
                key={l.leadId}
                type="button"
                onClick={() => onPickLead(l)}
                className="text-left bg-white border border-[#E3E3E3] hover:border-[#008060] rounded-2xl p-5 flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="font-bold text-base text-[#1A1A1A]">
                    {l.name} {l.business ? `· ${l.business}` : ''}
                  </div>
                  <div className="text-xs text-[#5C5F62] mt-1">
                    {[l.whatsapp, l.email, l.needs].filter(Boolean).join(' · ')}
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#008060] shrink-0">Use lead →</span>
              </button>
            ))
          )}
        </div>
      )}

      {tab === 'revise' && (
        <div className="flex flex-col gap-3">
          <h2 className="text-xl font-bold text-[#1A1A1A] m-0">Revise an open quote</h2>
          {filteredOpen.length === 0 ? (
            <div className="bg-white border border-[#E3E3E3] rounded-2xl p-6 text-sm text-[#5C5F62]">
              {loading ? 'Loading open quotes…' : 'No open quotes found.'}
            </div>
          ) : (
            filteredOpen.map((qt) => (
              <button
                key={qt.quoteNo}
                type="button"
                onClick={() => onPickRevise(qt)}
                className="text-left bg-white border border-[#E3E3E3] hover:border-[#008060] rounded-2xl p-5 flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="font-bold text-base text-[#1A1A1A]">
                    {qt.quoteNo} {qt.version ? `· v${qt.version}` : ''} — {qt.client?.name || 'Client'}
                  </div>
                  <div className="text-xs text-[#5C5F62] mt-1">
                    {qt.items.length} items · {qt.total ? formatCurrency(qt.total, 'INR') : ''}
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#008060] shrink-0">Revise →</span>
              </button>
            ))
          )}
        </div>
      )}

      {tab === 'upgrade' && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#1A1A1A] m-0">Upgrade a signed project</h2>
            <div className="flex items-center gap-2">
              {(['Upgrade', 'Extra'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setUpgradeType(t)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                    upgradeType === t
                      ? 'bg-[#008060] border-[#008060] text-white'
                      : 'bg-white border-[#D4D4D4] text-[#1A1A1A]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="bg-white border border-[#E3E3E3] rounded-2xl p-6 text-sm text-[#5C5F62]">
              {loading ? 'Loading projects…' : 'No active projects found.'}
            </div>
          ) : (
            filteredProjects.map((qt) => (
              <button
                key={qt.quoteNo}
                type="button"
                onClick={() => onPickUpgrade(qt, upgradeType)}
                className="text-left bg-white border border-[#E3E3E3] hover:border-[#008060] rounded-2xl p-5 flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="font-bold text-base text-[#1A1A1A]">
                    {qt.quoteNo} — {qt.client?.name || 'Project'}
                  </div>
                  <div className="text-xs text-[#5C5F62] mt-1">
                    {qt.items.length} existing items
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#008060] shrink-0">
                  Add {upgradeType} →
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
