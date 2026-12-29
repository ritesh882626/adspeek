'use client';

import React, { useState, useEffect } from 'react';
import {
  AdjustItem,
  AdjustGroup,
  groupSum,
  itemGroup,
  pctChange,
  setItemPrice,
  setGroupTotal,
} from '@/lib/quote/adjust';
import {
  Currency,
  formatCurrency,
  formatDueToStartHint,
  formatGstLabel,
  getGstRates,
  getMilestones,
} from '@/lib/quote/pricing';
import { CatalogueData, FALLBACK_CATALOGUE } from '@/lib/quote/catalogue-types';

interface QuoteAdjustScreenProps {
  items: AdjustItem[];
  gst: string;
  currency: Currency;
  note: string;
  clientState?: string;
  catalogue?: CatalogueData;
  onChangeItems: (items: AdjustItem[]) => void;
  onChangeGst: (gst: string) => void;
  onChangeNote: (note: string) => void;
  onResetAll: () => void;
  onBack: () => void;
  onApply: () => void;
}

const fmtNum = (n: number) => Math.round(n).toLocaleString('en-IN');
const parseNum = (s: string) => Number(String(s).replace(/[^\d.]/g, '')) || 0;

function ChangeBadge({ actual, list }: { actual: number; list: number }) {
  const d = pctChange(actual, list);
  if (Math.abs(d) < 0.05) return null;
  const isUp = d > 0;
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[11px] font-semibold ${
        isUp ? 'bg-[#E8F1EE] text-[#0C5A48]' : 'bg-[#FDECEA] text-[#B42318]'
      }`}
    >
      {isUp ? '+' : '−'}
      {Math.abs(d).toFixed(1)}%
    </span>
  );
}

export const QuoteAdjustScreen: React.FC<QuoteAdjustScreenProps> = ({
  items,
  gst,
  currency,
  note,
  clientState,
  catalogue = FALLBACK_CATALOGUE,
  onChangeItems,
  onChangeGst,
  onChangeNote,
  onResetAll,
  onBack,
  onApply,
}) => {
  const freeDiscount = catalogue.settings?.freeDiscount ?? 10;
  const gstRates = getGstRates(catalogue);
  const milestones = getMilestones(catalogue);

  const onceItems = items.filter((i) => !i.quote && itemGroup(i) === 'once');
  const monthlyItems = items.filter((i) => !i.quote && itemGroup(i) === 'monthly');

  const once = groupSum(items, 'once', 'price');
  const onceList = groupSum(items, 'once', 'list');
  const mon = groupSum(items, 'monthly', 'price');
  const monList = groupSum(items, 'monthly', 'list');

  const [onceInput, setOnceInput] = useState<string>(fmtNum(once));
  const [monInput, setMonInput] = useState<string>(fmtNum(mon));
  const [editingOnce, setEditingOnce] = useState(false);
  const [editingMon, setEditingMon] = useState(false);

  useEffect(() => {
    if (!editingOnce) setOnceInput(fmtNum(once));
  }, [once, editingOnce]);

  useEffect(() => {
    if (!editingMon) setMonInput(fmtNum(mon));
  }, [mon, editingMon]);

  const onceAllLocked = onceItems.length > 0 && onceItems.every((i) => i.locked);
  const monAllLocked = monthlyItems.length > 0 && monthlyItems.every((i) => i.locked);

  const g = Number(gst) / 100;
  const setupSum = items
    .filter((i) => !i.quote && i.billing === 'Setup')
    .reduce((a, i) => a + i.price, 0);
  const onceGst = once * (1 + g);
  const monGst = mon * (1 + g);
  const firstMilestonePct = (milestones[0]?.percent ?? 10) / 100;
  const dueToStart = ((once - setupSum) * firstMilestonePct + setupSum + mon) * (1 + g);

  const allTotal = once + mon;
  const allList = onceList + monList;
  const overallPct = pctChange(allTotal, allList);

  const needNote = overallPct < -freeDiscount;
  const hasNote = note.trim().length > 2;
  const canApply = !needNote || hasNote;

  const changedCount = items.filter((i) => !i.quote && Math.round(i.price) !== Math.round(i.list)).length;
  const lockedCount = items.filter((i) => !i.quote && i.locked).length;

  const handleToggleLock = (key: string) => {
    onChangeItems(items.map((i) => (i.key === key ? { ...i, locked: !i.locked } : i)));
  };

  const handleResetItem = (key: string) => {
    onChangeItems(items.map((i) => (i.key === key ? { ...i, price: i.list } : i)));
  };

  const handleTotalCommit = (group: AdjustGroup, raw: string) => {
    const val = parseNum(raw);
    const res = setGroupTotal(items, group, val);
    if (res.ok) {
      onChangeItems(res.items);
    }
  };

  const renderGroupCard = (group: AdjustGroup, groupList: AdjustItem[], title: string, listTotal: number) => {
    if (groupList.length === 0) return null;
    return (
      <div className="bg-white border border-[#E4E5E7] rounded-2xl overflow-hidden">
        <div className="flex justify-between items-center px-5 py-4 border-b border-[#E4E5E7]">
          <h3 className="m-0 text-sm font-semibold text-[#111]">{title}</h3>
          <small className="text-xs text-[#6B6E72]">
            {groupList.length} {groupList.length === 1 ? 'item' : 'items'} · list ₹{fmtNum(listTotal)}
            {group === 'monthly' ? '/mo' : ''}
          </small>
        </div>

        <div>
          {groupList.map((it) => {
            const changed = Math.round(it.price) !== Math.round(it.list);
            const sliderMax = Math.max(it.list * 2, it.price, 1000);
            const sliderPct = it.list > 0 ? Math.min(200, Math.round((it.price / it.list) * 100)) : 100;

            return (
              <div
                key={it.key}
                className={`grid grid-cols-[1fr_36px] md:grid-cols-[1fr_230px_36px] gap-3 md:gap-4 px-5 py-4 border-b border-[#E4E5E7] last:border-b-0 items-center ${
                  it.locked ? 'bg-[#FAFAFA]' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#111] mb-0.5">{it.name}</div>
                  {it.detail && <div className="text-xs text-[#6B6E72] leading-snug">{it.detail}</div>}
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                    <span className={`text-[#6B6E72] ${changed ? 'line-through' : ''}`}>
                      List ₹{fmtNum(it.list)}
                    </span>
                    <ChangeBadge actual={it.price} list={it.list} />
                    {changed && !it.locked && (
                      <button
                        type="button"
                        onClick={() => handleResetItem(it.key)}
                        className="text-xs text-[#6B6E72] underline hover:text-[#111] cursor-pointer bg-transparent border-0 p-0"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {/* Price input + slider */}
                <div className="col-span-1 md:col-span-1 row-start-2 md:row-start-auto flex flex-col gap-2">
                  <div
                    className={`flex items-center border rounded-[10px] px-2.5 h-10 bg-white ${
                      it.locked
                        ? 'border-[#E4E5E7] bg-[#F6F6F7] opacity-70'
                        : 'border-[#E4E5E7] focus-within:border-[#111] focus-within:ring-2 focus-within:ring-black/5'
                    }`}
                  >
                    <span className="text-sm text-[#6B6E72] mr-1">₹</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label={`${it.name} price`}
                      disabled={it.locked}
                      value={fmtNum(it.price)}
                      onChange={(e) => {
                        const v = parseNum(e.target.value);
                        onChangeItems(setItemPrice(items, it.key, v));
                      }}
                      className="w-full text-right font-semibold text-[15px] bg-transparent border-0 outline-none text-[#111]"
                    />
                    {group === 'monthly' && (
                      <span className="text-xs text-[#6B6E72] ml-1 whitespace-nowrap">/mo</span>
                    )}
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={it.list > 0 ? 200 : sliderMax}
                    step={1}
                    aria-label={`${it.name} percentage slider`}
                    disabled={it.locked}
                    value={it.list > 0 ? sliderPct : it.price}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      const nextPrice = it.list > 0 ? Math.round((it.list * val) / 100) : val;
                      onChangeItems(setItemPrice(items, it.key, nextPrice));
                    }}
                    className="w-full accent-[#111] h-4 m-0 cursor-pointer disabled:opacity-40"
                  />
                </div>

                {/* Lock button */}
                <button
                  type="button"
                  onClick={() => handleToggleLock(it.key)}
                  title={it.locked ? 'Unlock' : 'Lock this price'}
                  aria-label={it.locked ? `Unlock ${it.name}` : `Lock ${it.name}`}
                  className={`row-start-1 col-start-2 md:row-start-auto md:col-start-auto self-start md:self-center w-9 h-9 rounded-[10px] border flex items-center justify-center cursor-pointer transition-colors ${
                    it.locked
                      ? 'bg-[#111] text-white border-[#111]'
                      : 'bg-white text-[#6B6E72] border-[#E4E5E7] hover:border-[#111]'
                  }`}
                >
                  {it.locked ? (
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="5" y="11" width="14" height="10" rx="2" />
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="5" y="11" width="14" height="10" rx="2" />
                      <path d="M8 11V7a4 4 0 0 1 7.5-2" />
                    </svg>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="pb-28 lg:pb-8">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 items-start">
        {/* Left: Line items */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B6E72]">
            <span>
              {changedCount} of {items.filter((i) => !i.quote).length} prices changed · {lockedCount} locked
            </span>
            <button
              type="button"
              onClick={onResetAll}
              className="text-xs font-medium border border-[#E4E5E7] bg-white text-[#111] rounded-lg px-3 py-1.5 cursor-pointer hover:bg-gray-50"
            >
              Reset all to list price
            </button>
          </div>

          {renderGroupCard('once', onceItems, 'One-time & setup', onceList)}
          {renderGroupCard('monthly', monthlyItems, 'Monthly', monList)}
        </div>

        {/* Right: Sticky Final Price Card */}
        <aside className="bg-white border border-[#E4E5E7] rounded-2xl p-5 lg:sticky lg:top-20">
          <h3 className="m-0 mb-1 text-[15px] font-semibold text-[#111]">Final price</h3>
          <p className="m-0 mb-4 text-xs text-[#6B6E72] leading-relaxed">
            Edit a total to spread the change across unlocked items, in proportion to their price.
          </p>

          {/* One-time total input */}
          {onceItems.length > 0 && (
            <div className="mb-4">
              <label className="flex justify-between text-xs text-[#6B6E72] mb-1.5">
                <span>One-time total (incl. setup)</span>
                <span>before GST</span>
              </label>
              <div
                className={`flex items-center border rounded-[10px] px-3 h-12 bg-white ${
                  onceAllLocked
                    ? 'border-[#E4E5E7] bg-[#F6F6F7] opacity-70'
                    : 'border-[#E4E5E7] focus-within:border-[#111] focus-within:ring-2 focus-within:ring-black/5'
                }`}
              >
                <span className="text-sm text-[#6B6E72] mr-1">₹</span>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="One-time total before GST"
                  disabled={onceAllLocked}
                  value={onceInput}
                  onFocus={() => setEditingOnce(true)}
                  onChange={(e) => {
                    setOnceInput(e.target.value);
                  }}
                  onBlur={() => {
                    setEditingOnce(false);
                    handleTotalCommit('once', onceInput);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setEditingOnce(false);
                      handleTotalCommit('once', onceInput);
                    }
                  }}
                  className="w-full text-right font-bold text-xl bg-transparent border-0 outline-none text-[#111]"
                />
              </div>
              {onceAllLocked ? (
                <div className="text-[11px] text-[#B42318] mt-1">Unlock an item to change this total</div>
              ) : (
                <div className="flex justify-between items-center text-xs text-[#6B6E72] mt-1.5">
                  <span>List ₹{fmtNum(onceList)}</span>
                  <ChangeBadge actual={once} list={onceList} />
                </div>
              )}
              {currency !== 'INR' && (
                <div className="text-[11px] text-[#6B6E72] mt-0.5 text-right">
                  ≈ {formatCurrency(once, currency, catalogue)} ({currency})
                </div>
              )}
            </div>
          )}

          {/* Monthly total input */}
          {monthlyItems.length > 0 && (
            <div className="mb-4">
              <label className="flex justify-between text-xs text-[#6B6E72] mb-1.5">
                <span>Monthly total</span>
                <span>before GST</span>
              </label>
              <div
                className={`flex items-center border rounded-[10px] px-3 h-12 bg-white ${
                  monAllLocked
                    ? 'border-[#E4E5E7] bg-[#F6F6F7] opacity-70'
                    : 'border-[#E4E5E7] focus-within:border-[#111] focus-within:ring-2 focus-within:ring-black/5'
                }`}
              >
                <span className="text-sm text-[#6B6E72] mr-1">₹</span>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Monthly total before GST"
                  disabled={monAllLocked}
                  value={monInput}
                  onFocus={() => setEditingMon(true)}
                  onChange={(e) => {
                    setMonInput(e.target.value);
                  }}
                  onBlur={() => {
                    setEditingMon(false);
                    handleTotalCommit('monthly', monInput);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setEditingMon(false);
                      handleTotalCommit('monthly', monInput);
                    }
                  }}
                  className="w-full text-right font-bold text-xl bg-transparent border-0 outline-none text-[#111]"
                />
                <span className="text-xs text-[#6B6E72] ml-1">/mo</span>
              </div>
              {monAllLocked ? (
                <div className="text-[11px] text-[#B42318] mt-1">Unlock an item to change this total</div>
              ) : (
                <div className="flex justify-between items-center text-xs text-[#6B6E72] mt-1.5">
                  <span>List ₹{fmtNum(monList)}</span>
                  <ChangeBadge actual={mon} list={monList} />
                </div>
              )}
              {currency !== 'INR' && (
                <div className="text-[11px] text-[#6B6E72] mt-0.5 text-right">
                  ≈ {formatCurrency(mon, currency, catalogue)}/mo ({currency})
                </div>
              )}
            </div>
          )}

          {/* GST & Due to start */}
          <div className="border-t border-[#E4E5E7] pt-3 mt-4 flex flex-col gap-1.5 text-[13px]">
            <div className="flex justify-between items-center">
              <span className="text-[#6B6E72]">
                {Number(gst) > 0 ? formatGstLabel(Number(gst), clientState) : 'GST'}
              </span>
              <select
                value={gst}
                onChange={(e) => onChangeGst(e.target.value)}
                className="text-[13px] font-medium border border-[#E4E5E7] rounded-lg px-2 py-1 bg-white text-[#111]"
              >
                {gstRates.map((r) => (
                  <option key={r} value={String(r)}>
                    {r === 0 ? 'No GST' : `${r}%`}
                  </option>
                ))}
              </select>
            </div>
            {onceItems.length > 0 && (
              <div className="flex justify-between">
                <span className="text-[#6B6E72]">One-time with GST</span>
                <strong className="text-[#111]">₹{fmtNum(onceGst)}</strong>
              </div>
            )}
            {monthlyItems.length > 0 && (
              <div className="flex justify-between">
                <span className="text-[#6B6E72]">Monthly with GST</span>
                <strong className="text-[#111]">₹{fmtNum(monGst)}/mo</strong>
              </div>
            )}
            <div className="flex justify-between font-bold text-[15px] pt-2 text-[#111]">
              <span>Due to start</span>
              <span>₹{fmtNum(dueToStart)}</span>
            </div>
            {currency !== 'INR' && (
              <div className="text-[11px] text-[#6B6E72] text-right">
                ≈ {formatCurrency(dueToStart, currency, catalogue)} ({currency})
              </div>
            )}
            <div className="text-[11.5px] text-[#6B6E72]">
              {formatDueToStartHint(catalogue.settings?.milestones?.[0])}
            </div>
          </div>

          {/* Approval Banner */}
          <div className="mt-3.5">
            {Math.abs(overallPct) < 0.05 ? (
              <div className="rounded-xl p-3 text-xs leading-relaxed bg-[#E8F1EE] text-[#0C5A48]">
                Prices match the list. Nothing to approve.
              </div>
            ) : overallPct > 0 ? (
              <div className="rounded-xl p-3 text-xs leading-relaxed bg-[#E8F1EE] text-[#0C5A48]">
                Total is {overallPct.toFixed(1)}% above list price.
              </div>
            ) : needNote ? (
              <div
                className={`rounded-xl p-3 text-xs leading-relaxed ${
                  hasNote ? 'bg-[#FFF4D6] text-[#9A6700]' : 'bg-[#FDECEA] text-[#B42318]'
                }`}
              >
                Total is <strong>{Math.abs(overallPct).toFixed(1)}% below list</strong>. Above {freeDiscount}% off needs a reason
                {hasNote ? ' ✓' : ' before you can continue'}.
              </div>
            ) : (
              <div className="rounded-xl p-3 text-xs leading-relaxed bg-[#FFF4D6] text-[#9A6700]">
                Total is {Math.abs(overallPct).toFixed(1)}% below list, within your {freeDiscount}% allowance.
              </div>
            )}
          </div>

          {/* Reason textarea */}
          {overallPct < -0.05 && (
            <textarea
              value={note}
              onChange={(e) => onChangeNote(e.target.value)}
              placeholder="Reason for the lower price (shown only to the adspeek team)"
              className={`w-full mt-2.5 border rounded-[10px] p-2.5 text-[13px] min-h-[68px] resize-y outline-none ${
                needNote && !hasNote
                  ? 'border-[#B42318] ring-2 ring-[#B42318]/10'
                  : 'border-[#E4E5E7] focus:border-[#111]'
              }`}
            />
          )}

          {/* Desktop Actions */}
          <div className="flex gap-2.5 mt-4">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 h-11 rounded-xl border border-[#E4E5E7] bg-white text-[#111] font-semibold text-sm cursor-pointer hover:bg-gray-50"
            >
              Back
            </button>
            <button
              type="button"
              disabled={!canApply}
              onClick={onApply}
              className="flex-1 h-11 rounded-xl bg-[#111] text-white font-semibold text-sm cursor-pointer hover:bg-black disabled:opacity-35 disabled:cursor-not-allowed"
            >
              Apply &amp; continue
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile Fixed Bottom Bar */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white border-t border-[#E4E5E7] px-4 py-3 shadow-[0_-8px_24px_rgba(0,0,0,0.06)]">
        <div className="flex justify-between items-center text-[11.5px] text-[#6B6E72] mb-2">
          <span>One-time total · before GST</span>
          <ChangeBadge actual={once} list={onceList} />
        </div>
        <div className="flex gap-2.5 items-center">
          <div className="flex-1 flex items-center border border-[#E4E5E7] rounded-[10px] px-2.5 h-11 bg-white">
            <span className="text-sm text-[#6B6E72] mr-1">₹</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Mobile one-time total"
              disabled={onceAllLocked}
              value={onceInput}
              onFocus={() => setEditingOnce(true)}
              onChange={(e) => setOnceInput(e.target.value)}
              onBlur={() => {
                setEditingOnce(false);
                handleTotalCommit('once', onceInput);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setEditingOnce(false);
                  handleTotalCommit('once', onceInput);
                }
              }}
              className="w-full text-right font-bold text-lg bg-transparent border-0 outline-none text-[#111]"
            />
          </div>
          <button
            type="button"
            disabled={!canApply}
            onClick={onApply}
            className="flex-none w-[120px] h-11 rounded-xl bg-[#111] text-white font-semibold text-sm cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};
