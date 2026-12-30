'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { get, newId } from '@/lib/crm2/client';
import { BASE } from '@/lib/crm2/env';
import type { ActionInput } from '@/lib/crm2/actions';
import { useCrm2Me } from '../Frame';
import {
  ErrorBanner,
  SearchBox,
  Select,
  formatMoney,
  useSave,
  useToast,
} from '../ui';

interface QuoteLine {
  key: string;
  price_item_id: string | null;
  name: string;
  billing: 'One-time' | 'Setup' | 'Monthly';
  qty: number;
  unit_price: number;
}

interface PayPart {
  name: string;
  share: number;
  gate: 'None' | 'Start' | 'Build' | 'Support';
}

const PRESETS: Record<string, PayPart[]> = {
  '25 / 50 / 25': [
    { name: 'At start', share: 25, gate: 'Start' },
    { name: 'Design approved', share: 50, gate: 'Build' },
    { name: 'Before launch', share: 25, gate: 'Support' },
  ],
  '50 / 50': [
    { name: 'At start', share: 50, gate: 'Start' },
    { name: 'Before launch', share: 50, gate: 'Support' },
  ],
  'All at start': [{ name: 'Full payment', share: 100, gate: 'Start' }],
};

export default function QuoteNewClient({
  initialForm,
  existingQuote,
}: {
  initialForm: any;
  existingQuote?: any | null;
}) {
  const router = useRouter();
  const { me } = useCrm2Me();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();

  const isOwner = me.roles[0] === 'super_admin';
  const prices: any[] = initialForm?.prices ?? [];
  const [itemQ, setItemQ] = useState('');
  const rules = initialForm?.rules ?? { free: 10, max: 30, gst: 18, days: 14 };
  const template = initialForm?.template ?? {
    subject: 'Your quote from adspeek',
    body: 'Hi [name],\n\nHere is your quote: [link]\n\nBest,\nadspeek',
  };

  const eq = existingQuote?.quote;
  const eqItems: any[] = existingQuote?.items ?? [];
  const eqParts: any[] = existingQuote?.parts ?? [];

  const [step, setStep] = useState<'build' | 'send'>('build');
  const [quoteId, setQuoteId] = useState<string | null>(eq?.id ?? null);
  const [quoteVersion, setQuoteVersion] = useState<number | null>(
    eq?.version ? Number(eq.version) : null
  );
  const [serverTotals, setServerTotals] = useState<{
    total: number;
    monthly: number;
    status?: string;
    number?: string;
  } | null>(
    eq
      ? {
          total: Number(eq.total),
          monthly: Number(eq.monthly ?? 0),
          status: eq.status,
          number: eq.number,
        }
      : null
  );

  const [person, setPerson] = useState<any>(
    initialForm?.person ??
      (eq?.person_id
        ? { id: eq.person_id, name: eq.person || eq.who, email: eq.email, phone: eq.phone }
        : null)
  );
  const [client, setClient] = useState<any>(
    initialForm?.client ??
      (eq?.client_id ? { id: eq.client_id, business: eq.who, email: eq.email } : null)
  );
  const [whoQuery, setWhoQuery] = useState('');
  const [whoResults, setWhoResults] = useState<any[]>([]);

  const [title, setTitle] = useState<string>(eq?.title ?? 'Shopify store');
  const [notes, setNotes] = useState<string>(eq?.notes ?? '');
  const [discountPct, setDiscountPct] = useState<number>(
    Number(eq?.discount_pct ?? 0)
  );
  const [discountReason, setDiscountReason] = useState<string>(
    eq?.discount_reason ?? ''
  );

  const [lines, setLines] = useState<QuoteLine[]>(() => {
    if (eqItems.length > 0) {
      return eqItems.map((it, idx) => ({
        key: it.id || `eq-${idx}`,
        price_item_id: it.price_item_id ?? null,
        name: it.name,
        billing: it.billing,
        qty: Number(it.qty ?? 1),
        unit_price: Number(it.unit_price ?? 0),
      }));
    }
    return [];
  });

  const [parts, setParts] = useState<PayPart[]>(() => {
    if (eqParts.length > 0) {
      return eqParts.map((p) => ({
        name: p.name,
        share: Number(p.share),
        gate: p.gate || 'None',
      }));
    }
    return PRESETS['25 / 50 / 25'];
  });

  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [customBilling, setCustomBilling] = useState<'One-time' | 'Setup' | 'Monthly'>('One-time');

  const [saveLabel, setSaveLabel] = useState<string>('');
  const [dirty, setDirty] = useState(false);

  // Step 2 send state
  const [subject, setSubject] = useState<string>(template.subject || 'Your quote');
  const [body, setBody] = useState<string>(template.body || 'Here is your quote: [link]');
  const lastDoc = existingQuote?.doc;
  const [kind, setKind] = useState<'Quotation' | 'Proposal'>(lastDoc?.kind ?? 'Quotation');
  const [withAgreement, setWithAgreement] = useState<boolean>(lastDoc?.agreement ?? false);
  const [asked, setAsked] = useState<string>(lastDoc?.asked ?? '');
  const [deliver, setDeliver] = useState<string>(lastDoc?.deliver ?? '');
  const [days, setDays] = useState<string>(lastDoc?.days ? String(lastDoc.days) : '');
  function pickKind(k: 'Quotation' | 'Proposal') {
    const words = (x: string) => (x === 'Proposal' ? initialForm?.proposal : template) ?? template;
    // Change the message only while nobody has edited it.
    if (subject === words(kind).subject) setSubject(words(k).subject);
    if (body === words(kind).body) setBody(words(k).body);
    setKind(k); if (k === 'Proposal' && kind !== 'Proposal') setWithAgreement(true);
  }
  async function saveDoc() {
    if (!quoteId) return false;
    const r = await run('quote.doc', { id: quoteId, kind, agreement: withAgreement, asked: kind === 'Proposal' ? asked : null, deliver: kind === 'Proposal' ? deliver : null, days: (kind === 'Proposal' || withAgreement) && days ? Number(days) : null });
    return r.ok;
  }
  async function openPaper() {
    const w = window.open('', '_blank');
    if (await saveDoc()) { const u = `${BASE}/quotes/${quoteId}/paper/`; if (w) w.location.href = u; else router.push(u); } else w?.close();
  }
  const [missingEmail, setMissingEmail] = useState(false);
  const [quickEmail, setQuickEmail] = useState('');
  const [sentLink, setSentLink] = useState<string | null>(null);

  const isRevision =
    eq && ['Sent', 'Seen', 'Wants a change', 'Needs approval'].includes(eq.status);

  // Search people for "Who"
  useEffect(() => {
    const q = whoQuery.trim();
    if (q.length < 2) {
      setWhoResults([]);
      return;
    }
    let cancelled = false;
    const t = setTimeout(async () => {
      const res = await get<{ rows: any[] }>('leads.people', { q, page: 1 });
      if (!cancelled && res.ok) setWhoResults((res.data?.rows ?? []).slice(0, 6));
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [whoQuery]);

  // Warn before unload if dirty
  useEffect(() => {
    if (!dirty) return;
    const onBefore = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBefore);
    return () => window.removeEventListener('beforeunload', onBefore);
  }, [dirty]);

  // Totals preview
  const preview = useMemo(() => {
    const onceRaw = lines
      .filter((l) => l.billing !== 'Monthly')
      .reduce((s, l) => s + l.unit_price * l.qty, 0);
    const monthly = lines
      .filter((l) => l.billing === 'Monthly')
      .reduce((s, l) => s + l.unit_price * l.qty, 0);
    const discountAmt = Math.round((onceRaw * discountPct) / 100);
    const afterDiscount = Math.max(0, onceRaw - discountAmt);
    const gstAmt = Math.round((afterDiscount * Number(rules.gst ?? 18)) / 100);
    const total = afterDiscount + gstAmt;
    return { onceRaw, discountAmt, afterDiscount, gstAmt, total, monthly };
  }, [lines, discountPct, rules.gst]);

  const partsSum = parts.reduce((s, p) => s + (Number(p.share) || 0), 0);
  const needsOwnerApproval = discountPct > Number(rules.free ?? 10);
  const needsReason = needsOwnerApproval && !discountReason.trim();

  function addCatalogItem(p: any) {
    setDirty(true);
    setLines((prev) => {
      const existing = prev.find((l) => l.price_item_id === p.id);
      if (existing) {
        return prev.map((l) =>
          l.price_item_id === p.id ? { ...l, qty: l.qty + 1 } : l
        );
      }
      return [
        ...prev,
        {
          key: p.id,
          price_item_id: p.id,
          name: p.name,
          billing: p.billing,
          qty: 1,
          unit_price: Number(p.price),
        },
      ];
    });
  }

  function changeQty(key: string, delta: number) {
    setDirty(true);
    setLines((prev) =>
      prev
        .map((l) => (l.key === key ? { ...l, qty: l.qty + delta } : l))
        .filter((l) => l.qty > 0)
    );
  }

  function addCustomItem(e: React.FormEvent) {
    e.preventDefault();
    const price = Number(customPrice);
    if (!customName.trim() || !Number.isFinite(price) || price < 0) return;
    setDirty(true);
    setLines((prev) => [
      ...prev,
      {
        key: `custom-${newId()}`,
        price_item_id: null,
        name: customName.trim(),
        billing: customBilling,
        qty: 1,
        unit_price: price,
      },
    ]);
    setCustomName('');
    setCustomPrice('');
  }

  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function saveNow(): Promise<any | null> {
    if ((!person?.id && !client?.id) || lines.length === 0 || !title.trim()) {
      return null;
    }
    if (Math.round(partsSum) !== 100 || needsReason) {
      return null;
    }
    const payload: ActionInput<'quote.save'> = {
      ...(quoteId ? { id: quoteId, version: quoteVersion } : {}),
      title: title.trim(),
      ...(person?.id ? { person_id: person.id } : {}),
      ...(client?.id ? { client_id: client.id } : {}),
      notes: notes.trim() || null,
      discount_pct: discountPct,
      discount_reason: discountReason.trim() || null,
      items: lines.map((l) => ({
        ...(l.price_item_id ? { price_item_id: l.price_item_id } : {}),
        name: l.name,
        qty: l.qty,
        ...(isOwner ? { unit_price: l.unit_price, billing: l.billing } : {}),
      })),
      parts: parts.map((p) => ({
        name: p.name.trim() || 'Part',
        share: Number(p.share),
        gate: p.gate,
      })),
    };

    const res = await run('quote.save', payload);
    if (res.ok && res.data) {
      const saved = res.data;
      setQuoteId(saved.id);
      setQuoteVersion(Number(saved.version ?? 1));
      setServerTotals({
        total: Number(saved.total),
        monthly: Number(saved.monthly ?? 0),
        status: saved.status,
        number: saved.number,
      });
      setDirty(false);
      setSaveLabel('Saved just now');
      if (typeof window !== 'undefined' && !window.location.search.includes(saved.id)) {
        window.history.replaceState(null, '', `${BASE}/quotes/new/?id=${saved.id}`);
      }
      return saved;
    }
    setSaveLabel('Not saved');
    return null;
  }

  // Auto-save 2s after last change
  useEffect(() => {
    if (!dirty) return;
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => {
      void saveNow();
    }, 2000);
    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dirty, title, notes, discountPct, discountReason, lines, parts, person, client]);

  async function goToSend() {
    const saved = await saveNow();
    if (!saved) {
      show('Check recipient, items and payment parts first', 'err');
      return;
    }
    setStep('send');
  }

  async function sendQuote(mode: 'email_wa' | 'email' | 'copy') {
    if (!quoteId || !(await saveDoc())) return;
    const res = await run('quote.send', {
      id: quoteId,
      version: quoteVersion,
      email: mode !== 'copy',
      subject: subject.trim(),
      body: body.trim(),
    });
    if (!res.ok) {
      if (res.code === 'NO_EMAIL') {
        setMissingEmail(true);
      } else if (res.code === 'NEEDS_APPROVAL') {
        show('Needs Ritesh’s approval for this discount', 'err');
      }
      return;
    }
    const url = res.data?.link;
    setSentLink(url);
    if (mode === 'copy' && url) {
      await navigator.clipboard?.writeText(url).catch(() => {});
      show('Link copied');
    } else if (mode === 'email_wa' && url) {
      const digits = (person?.phone || client?.phone || '').replace(/[^\d]/g, '');
      show('Email sent');
      if (digits) {
        window.open(
          `https://wa.me/${digits}?text=${encodeURIComponent(
            `Hi ${person?.name || ''}, here is your adspeek ${kind.toLowerCase()}: ${url}`
          )}`,
          '_blank',
          'noopener,noreferrer'
        );
      }
    } else {
      show(`${kind} sent`);
    }
    router.push(`${BASE}/quotes/${quoteId}/`);
  }

  async function saveQuickEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!person?.id || !quickEmail.trim()) return;
    const res = await run('person.edit', {
      id: person.id,
      version: Number(person.version ?? 1),
      set: {
        email: quickEmail.trim(),
      },
    });
    if (res.ok) {
      setPerson({ ...person, email: quickEmail.trim() });
      setMissingEmail(false);
      show('Email saved');
    }
  }

  // Group prices by service
  const groupedPrices = useMemo(() => {
    const map = new Map<string, any[]>();
    const words = itemQ.trim().toLowerCase().split(/\s+/).filter(Boolean);
    for (const p of prices) {
      const hay = `${p.name} ${p.service} ${p.description ?? ''} ${p.billing}`.toLowerCase();
      if (!words.every((w) => hay.includes(w))) continue;
      const g = p.service || 'Other';
      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push(p);
    }
    return Array.from(map.entries());
  }, [prices, itemQ]);

  const phoneDigits = (person?.phone || '').replace(/[^\d]/g, '');

  return (
    <div>
      <ErrorBanner error={error} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <Link href={`${BASE}/quotes/`} className="mu sm">
            ← Quotes
          </Link>
          <h1 style={{ marginTop: 4 }}>
            {step === 'send'
              ? 'Send to client'
              : quoteId
                ? `Edit ${serverTotals?.number || 'quote'}`
                : 'New quote'}
          </h1>
          {saveLabel ? <p className="mu sm">{saveLabel}</p> : null}
        </div>
        <div className="fx">
          {step === 'send' ? (
            <button
              type="button"
              className="btn"
              onClick={() => setStep('build')}
            >
              Back to items
            </button>
          ) : (
            <button
              type="button"
              className="btn bk"
              disabled={saving || lines.length === 0 || (!person && !client)}
              onClick={goToSend}
            >
              {saving ? 'Saving...' : 'Next: send quote'}
            </button>
          )}
        </div>
      </div>

      {isRevision ? (
        <div
          className="card"
          style={{ background: '#FFE9BF', marginBottom: 12, padding: '10px 14px' }}
        >
          <strong>This makes version {(eq?.revision ?? 1) + 1}.</strong> The old link stops working once sent.
        </div>
      ) : null}

      {step === 'build' ? (
        <div className="a" style={{ alignItems: 'flex-start' }}>
          <div className="col" style={{ gap: 12 }}>
            <section className="card col" style={{ gap: 12 }}>
              <h2>Who & what</h2>
              {person || client ? (
                <div className="fx sb" style={{ background: '#F6F7F8', padding: '10px 12px', borderRadius: 8 }}>
                  <div>
                    <p style={{ fontWeight: 600 }}>
                      {person ? person.name : client.business}
                    </p>
                    <p className="mu sm">
                      {person?.company || person?.email || client?.email || 'No email'}
                    </p>
                  </div>
                  {!quoteId ? (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        setPerson(null);
                        setClient(null);
                      }}
                    >
                      Change
                    </button>
                  ) : null}
                </div>
              ) : (
                <div className="fld">
                  <label htmlFor="q-who">Search a person</label>
                  <input
                    id="q-who"
                    className="inp"
                    placeholder="Type a name or company..."
                    value={whoQuery}
                    onChange={(e) => setWhoQuery(e.target.value)}
                  />
                  {whoResults.length > 0 ? (
                    <div className="card" style={{ padding: 6 }}>
                      {whoResults.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          className="pop-item"
                          onClick={() => {
                            setPerson(r);
                            setWhoQuery('');
                            setWhoResults([]);
                            setDirty(true);
                          }}
                        >
                          <span>
                            <strong>{r.name}</strong>{' '}
                            <span className="mu sm">{r.company}</span>
                          </span>
                          <span className="mu sm">{r.email || 'No email'}</span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              )}

              <div className="fld">
                <label htmlFor="q-title">Title</label>
                <input
                  id="q-title"
                  className="inp"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setDirty(true);
                  }}
                />
              </div>

              <div className="fld">
                <label htmlFor="q-notes">What do they need?</label>
                <textarea
                  id="q-notes"
                  className="txa"
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    setDirty(true);
                  }}
                />
              </div>
            </section>

            <section className="card col" style={{ gap: 12 }}>
              <div className="fx sb">
                <h2>Items</h2>
                <SearchBox label="Search items" placeholder="Search store, ads, app..." value={itemQ} onChange={setItemQ} />
              </div>
              <div className="col pick" style={{ gap: 12 }}>
              {groupedPrices.length === 0 ? <p className="mu sm">No item with these words.</p> : null}
              {groupedPrices.map(([svc, items]) => (
                <div key={svc}>
                  <p className="mu sm" style={{ fontWeight: 600, marginBottom: 6 }}>
                    {svc}
                  </p>
                  <div className="col" style={{ gap: 4 }}>
                    {items.map((p) => {
                      const inQuote = lines.find((l) => l.price_item_id === p.id);
                      return (
                        <div key={p.id} className="li">
                          <div className="grow">
                            <p style={{ fontWeight: 500 }}>{p.name}</p>
                            <p className="mu sm">
                              {formatMoney(p.price)} · {p.billing}
                            </p>
                          </div>
                          {inQuote ? (
                            <div className="fx nw" style={{ gap: 6 }}>
                              <button
                                type="button"
                                className="btn ic"
                                aria-label={`Decrease ${p.name}`}
                                onClick={() => changeQty(inQuote.key, -1)}
                              >
                                −
                              </button>
                              <span className="n" style={{ fontWeight: 600 }}>
                                {inQuote.qty}
                              </span>
                              <button
                                type="button"
                                className="btn ic"
                                aria-label={`Increase ${p.name}`}
                                onClick={() => changeQty(inQuote.key, 1)}
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="btn"
                              onClick={() => addCatalogItem(p)}
                            >
                              + Add
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
              </div>

              {isOwner ? (
                <form
                  onSubmit={addCustomItem}
                  className="card"
                  style={{ background: '#F6F7F8', padding: 12 }}
                >
                  <p style={{ fontWeight: 600, marginBottom: 8 }}>
                    Add your own item
                  </p>
                  <div className="fx" style={{ gap: 8 }}>
                    <input
                      className="inp grow"
                      placeholder="Item name"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                    />
                    <input
                      type="number"
                      className="inp"
                      style={{ width: 110 }}
                      placeholder="Price"
                      value={customPrice}
                      onChange={(e) => setCustomPrice(e.target.value)}
                    />
                    <Select
                      className="sel"
                      style={{ width: 110 }}
                      value={customBilling}
                      onChange={(e) => setCustomBilling(e.target.value as any)}
                    >
                      <option value="One-time">One-time</option>
                      <option value="Setup">Setup</option>
                      <option value="Monthly">Monthly</option>
                    </Select>
                    <button type="submit" className="btn bk">
                      Add
                    </button>
                  </div>
                </form>
              ) : null}
            </section>

            <section className="card col" style={{ gap: 12 }}>
              <div className="fx sb">
                <h2>Payment parts</h2>
                <div className="fx" style={{ gap: 6 }}>
                  {Object.keys(PRESETS).map((k) => (
                    <button
                      key={k}
                      type="button"
                      className="btn"
                      onClick={() => {
                        setParts(PRESETS[k]);
                        setDirty(true);
                      }}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>

              {parts.map((pt, idx) => (
                <div key={idx} className="fx" style={{ gap: 8 }}>
                  <input
                    className="inp grow"
                    aria-label={`Part ${idx + 1} name`}
                    value={pt.name}
                    onChange={(e) => {
                      setParts((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, name: e.target.value } : x
                        )
                      );
                      setDirty(true);
                    }}
                  />
                  <input
                    type="number"
                    className="inp"
                    style={{ width: 80 }}
                    aria-label={`Part ${idx + 1} share`}
                    value={pt.share}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setParts((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, share: val } : x
                        )
                      );
                      setDirty(true);
                    }}
                  />
                  <Select
                    className="sel"
                    style={{ width: 110 }}
                    aria-label={`Part ${idx + 1} gate`}
                    value={pt.gate}
                    onChange={(e) => {
                      setParts((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, gate: e.target.value as any } : x
                        )
                      );
                      setDirty(true);
                    }}
                  >
                    <option value="None">No gate</option>
                    <option value="Start">Start</option>
                    <option value="Build">Build</option>
                    <option value="Support">Support</option>
                  </Select>
                </div>
              ))}
              {Math.round(partsSum) !== 100 ? (
                <p className="sm" style={{ color: '#8A1C10', fontWeight: 600 }}>
                  The parts add up to {partsSum}% (must be 100%).
                </p>
              ) : null}
            </section>
          </div>

          <aside className="card col" style={{ gap: 12, position: 'sticky', top: 14 }}>
            <h2>Summary</h2>
            {lines.length === 0 ? (
              <p className="mu sm">Add items from the left to build the quote.</p>
            ) : (
              <div className="col" style={{ gap: 6 }}>
                {lines.map((l) => (
                  <div key={l.key} className="fx sb sm">
                    <span className="grow">
                      {l.qty} × {l.name}
                    </span>
                    <span className="n" style={{ fontWeight: 600 }}>
                      {formatMoney(l.unit_price * l.qty)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="fld" style={{ paddingTop: 10, borderTop: '1px solid #ECEEF1' }}>
              <label htmlFor="q-disc">
                Discount % (max {rules.max}%, free up to {rules.free}%)
              </label>
              <input
                id="q-disc"
                type="number"
                min={0}
                max={Number(rules.max ?? 30)}
                className="inp"
                value={discountPct}
                onChange={(e) => {
                  setDiscountPct(Math.max(0, Math.min(Number(rules.max ?? 30), Number(e.target.value) || 0)));
                  setDirty(true);
                }}
              />
            </div>

            {needsOwnerApproval ? (
              <div className="fld">
                <label htmlFor="q-reason">Reason for discount</label>
                <input
                  id="q-reason"
                  className="inp"
                  placeholder="Why give this discount?"
                  value={discountReason}
                  onChange={(e) => {
                    setDiscountReason(e.target.value);
                    setDirty(true);
                  }}
                />
                {!isOwner ? (
                  <p className="sm" style={{ color: '#6B4200' }}>
                    This needs Ritesh’s yes before sending.
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="col" style={{ gap: 6, paddingTop: 10, borderTop: '1px solid #ECEEF1' }}>
              <div className="fx sb sm">
                <span className="mu">Subtotal</span>
                <span className="n">{formatMoney(preview.onceRaw)}</span>
              </div>
              {preview.discountAmt > 0 ? (
                <div className="fx sb sm">
                  <span className="mu">Discount ({discountPct}%)</span>
                  <span className="n">-{formatMoney(preview.discountAmt)}</span>
                </div>
              ) : null}
              <div className="fx sb sm">
                <span className="mu">GST ({rules.gst}%)</span>
                <span className="n">{formatMoney(preview.gstAmt)}</span>
              </div>
              <div className="fx sb" style={{ fontSize: 18, fontWeight: 600 }}>
                <span>Total once</span>
                <span className="n">
                  {formatMoney(serverTotals ? serverTotals.total : preview.total)}
                </span>
              </div>
              {preview.monthly > 0 ? (
                <div className="fx sb sm">
                  <span className="mu">Monthly</span>
                  <span className="n" style={{ fontWeight: 600 }}>
                    {formatMoney(serverTotals ? serverTotals.monthly : preview.monthly)}/mo
                  </span>
                </div>
              ) : null}
            </div>

            <button
              type="button"
              className="btn bk"
              style={{ width: '100%', minHeight: 38 }}
              disabled={saving || lines.length === 0 || (!person && !client) || Math.round(partsSum) !== 100 || needsReason}
              onClick={goToSend}
            >
              {saving ? 'Saving...' : 'Next: send quote'}
            </button>
          </aside>
        </div>
      ) : (
        <section className="card col" style={{ gap: 14, maxWidth: 640 }}>
          <h2>Send to {person?.name || client?.business}</h2>

          {missingEmail && person ? (
            <form onSubmit={saveQuickEmail} className="card fx" style={{ gap: 8, background: '#FFE9BF' }}>
              <input
                type="email"
                className="inp grow"
                placeholder="Add an email address"
                required
                value={quickEmail}
                onChange={(e) => setQuickEmail(e.target.value)}
              />
              <button type="submit" className="btn bk" disabled={saving}>
                Save email
              </button>
            </form>
          ) : null}

          <div className="fld">
            <span className="lbl">What do you send?</span>
            <div className="tabs" role="group" aria-label="What do you send?">
              {(['Quotation', 'Proposal'] as const).map((k) => <button key={k} type="button" className={`tab${kind === k ? ' on' : ''}`} aria-pressed={kind === k} onClick={() => pickKind(k)}>{k}</button>)}
            </div>
            <p className="mu sm">{kind === 'Proposal' ? 'Several pages: the project, how it works, work and price.' : 'One page with items, price, payments and terms.'}</p>
          </div>
          {kind === 'Proposal' ? (
            <>
              <div className="fld"><label htmlFor="qs-ask">What they asked for (the client reads this)</label><textarea id="qs-ask" className="txa" placeholder="A new Shopify store for our jewellery brand, ready before Diwali" value={asked} onChange={(e) => setAsked(e.target.value)} /></div>
              <div className="fld"><label htmlFor="qs-del">What we will deliver (empty = list of items)</label><textarea id="qs-del" className="txa" value={deliver} onChange={(e) => setDeliver(e.target.value)} /></div>
            </>
          ) : null}
          <label className="fx nw" style={{ gap: 9, alignItems: 'flex-start' }}>
            <input type="checkbox" checked={withAgreement} onChange={(e) => setWithAgreement(e.target.checked)} style={{ marginTop: 3 }} />
            <span><strong>Client also signs the agreement</strong><br /><span className="mu sm">The project opens only after they sign.</span></span>
          </label>
          {kind === 'Proposal' || withAgreement ? <div className="fld"><label htmlFor="qs-days">Working days to finish</label><input id="qs-days" className="inp" type="number" min={1} max={365} style={{ width: 120 }} placeholder="30" value={days} onChange={(e) => setDays(e.target.value)} /></div> : null}
          <div><button type="button" className="btn" disabled={saving} onClick={() => void openPaper()}>See what the client gets</button></div>

          <div className="fld">
            <label htmlFor="qs-sub">Subject</label>
            <input
              id="qs-sub"
              className="inp"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="fld">
            <label htmlFor="qs-body">Message (keep [link] in the text)</label>
            <textarea
              id="qs-body"
              className="txa"
              style={{ minHeight: 130 }}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          <div className="fx" style={{ gap: 8 }}>
            {needsOwnerApproval && !isOwner ? (
              <button
                type="button"
                className="btn bk"
                disabled={saving}
                onClick={() => sendQuote('email')}
              >
                Ask Ritesh
              </button>
            ) : (
              <>
                {phoneDigits ? (
                  <button
                    type="button"
                    className="btn bk"
                    disabled={saving || !body.includes('[link]')}
                    onClick={() => sendQuote('email_wa')}
                  >
                    Email and WhatsApp
                  </button>
                ) : null}
                <button
                  type="button"
                  className="btn bk"
                  disabled={saving || !body.includes('[link]')}
                  onClick={() => sendQuote('email')}
                >
                  Email only
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={saving}
                  onClick={() => sendQuote('copy')}
                >
                  Copy the link
                </button>
              </>
            )}
          </div>

          {sentLink ? (
            <p className="mu sm">Link: {sentLink}</p>
          ) : null}
        </section>
      )}
    </div>
  );
}
