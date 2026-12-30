'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { newId } from '@/lib/crm2/client';
import { BASE } from '@/lib/crm2/env';
import type { ActionInput } from '@/lib/crm2/actions';
import { useCrm2Me } from '../Frame';
import { ErrorBanner, SearchBox, formatMoney, localDay, useList, useSave, useToast } from '../ui';
import { ItemPicker } from './ItemPicker';
import { LineEditor, type QuoteLine } from './LineEditor';
import { PRESETS, PartsEditor, type PayPart } from './PartsEditor';

export default function QuoteNewClient({ initialForm, existingQuote, copy }: { initialForm: any; existingQuote?: any | null; copy?: boolean }) {
  const router = useRouter();
  const { me } = useCrm2Me();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();

  const isOwner = me.roles.includes('super_admin');
  const prices: any[] = initialForm?.prices ?? [];
  const rules = initialForm?.rules ?? { free: 10, max: 30, gst: 18, days: 14 };
  const template = initialForm?.template ?? { subject: 'Your quote from AdsPeek', body: 'Hello [name],\n\nYour quote: [link]\n\nAdsPeek' };
  const from = existingQuote?.quote;
  const eq = copy ? null : from;
  /** A quote the client already has. It is never changed by typing; it changes only when the team presses the button. */
  const [sentVersion, setSentVersion] = useState<number | null>(eq && ['Sent', 'Seen', 'Wants a change', 'Expired', 'Lost'].includes(eq.status) ? Number(eq.revision) : null);

  const [step, setStep] = useState<'build' | 'send'>('build');
  const [quoteId, setQuoteId] = useState<string | null>(eq?.id ?? null);
  const version = useRef<number | null>(eq?.version ? Number(eq.version) : null);
  const [number, setNumber] = useState<string>(eq?.number ?? '');
  const [status, setStatus] = useState<string>(eq?.status ?? '');

  const [person, setPerson] = useState<any>(initialForm?.person ?? (eq?.person_id ? { id: eq.person_id, name: eq.person || eq.who, email: eq.email, phone: eq.phone } : null));
  const [client, setClient] = useState<any>(initialForm?.client ?? (eq?.client_id ? { id: eq.client_id, business: eq.who, email: eq.email, phone: eq.phone } : null));
  const [who, setWho] = useState('');
  const [find, setFind] = useState('');
  useEffect(() => { const t = setTimeout(() => setFind(who.trim()), 200); return () => clearTimeout(t); }, [who]);
  const chosen = !!(person || client);
  const { data: found } = useList<any>('meetings.who', { q: find }, chosen ? { people: [], clients: [] } : undefined);

  const [title, setTitle] = useState<string>(from?.title ?? '');
  const [notes, setNotes] = useState<string>(eq?.notes ?? '');
  const [discountPct, setDiscountPct] = useState<string>(String(Number(from?.discount_pct ?? 0)));
  const [discountReason, setDiscountReason] = useState<string>(from?.discount_reason ?? '');
  const [lines, setLines] = useState<QuoteLine[]>(() => {
    const now = new Map(prices.map((p) => [p.id, p]));
    const old = (existingQuote?.items ?? []).map((it: any): QuoteLine => ({ key: it.id, price_item_id: it.price_item_id ?? null, name: it.name, billing: it.billing, qty: Number(it.qty ?? 1), unit_price: Number(it.unit_price ?? 0) }));
    // In a copy, a sales person starts again from today's price list.
    return !copy || isOwner ? old : old.filter((l: QuoteLine) => l.price_item_id && now.has(l.price_item_id)).map((l: QuoteLine) => { const p = now.get(l.price_item_id); return { ...l, name: p.name, billing: p.billing, unit_price: Number(p.price) }; });
  });
  const [parts, setParts] = useState<PayPart[]>(() => ((existingQuote?.parts ?? []).length ? existingQuote.parts.map((p: any) => ({ key: newId(), name: p.name, share: String(Number(p.share)), gate: p.gate || 'None' })) : PRESETS['25 / 50 / 25']()));
  const partsTouched = useRef((existingQuote?.parts ?? []).length > 0);

  // One number that grows with every change, so typing while a save is running is never lost.
  const [rev, setRev] = useState(copy ? 1 : 0);
  const [savedRev, setSavedRev] = useState(0);
  const busy = useRef(false);
  const dirty = rev !== savedRev;
  const touch = () => setRev((x) => x + 1);

  const [subject, setSubject] = useState<string>(template.subject);
  const [body, setBody] = useState<string>(template.body);
  const [until, setUntil] = useState<string>(() => { const v = eq?.valid_until ? String(eq.valid_until).slice(0, 10) : ''; return v > localDay() ? v : localDay(Number(rules.days ?? 14)); });
  const lastDoc = existingQuote?.doc;
  const [kind, setKind] = useState<'Quotation' | 'Proposal'>(lastDoc?.kind ?? 'Quotation');
  const [withAgreement, setWithAgreement] = useState<boolean>(lastDoc?.agreement ?? false);
  const [asked, setAsked] = useState<string>(copy ? '' : lastDoc?.asked ?? '');
  const [deliver, setDeliver] = useState<string>(copy ? '' : lastDoc?.deliver ?? '');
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

  async function sendQuote(mode: 'email_wa' | 'email' | 'copy') {
    if (!quoteId || !(await saveDoc())) return;
    const res = await run('quote.send', {
      id: quoteId,
      version: version.current,
      email: mode !== 'copy',
      subject: subject.trim(),
      body: body.trim(),
      valid_until: until || null,
    });
    if (!res.ok) {
      if (res.code === 'NO_EMAIL') {
        setMissingEmail(true);
      } else if (res.code === 'NEEDS_APPROVAL') {
        show('This discount needs the owner’s yes first', 'err');
      }
      return;
    }
    const url = res.data?.link;
    setSentLink(url);
    if (mode === 'copy' && url) {
      await navigator.clipboard?.writeText(url).catch(() => {});
      show('Link copied');
    } else if (mode === 'email_wa' && url) {
      const digits = phoneDigits;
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
    if ((!person?.id && !client?.id) || !quickEmail.trim()) return;
    const res = !person?.id ? await run('client.edit', { id: client.id, set: { email: quickEmail.trim() } }) : await run('person.edit', {
      id: person.id,
      ...(person.version ? { version: Number(person.version) } : {}),
      set: {
        email: quickEmail.trim(),
      },
    });
    if (res.ok) {
      if (person?.id) setPerson({ ...person, email: quickEmail.trim() }); else setClient({ ...client, email: quickEmail.trim() });
      setMissingEmail(false);
      show('Email saved');
    }
  }


  useEffect(() => {
    if (!dirty) return;
    const stop = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', stop);
    return () => window.removeEventListener('beforeunload', stop);
  }, [dirty]);

  const pct = Math.max(0, Math.min(100, Number(discountPct) || 0));
  // The same steps the server uses, so the numbers on the screen are the numbers in the quote.
  const sum = useMemo(() => {
    const once = lines.filter((l) => l.billing !== 'Monthly').reduce((s, l) => s + l.unit_price * l.qty, 0);
    const monthly = lines.filter((l) => l.billing === 'Monthly').reduce((s, l) => s + l.unit_price * l.qty, 0);
    const discount = Math.round((once * pct) / 100);
    const gst = Math.round(((once - discount) * Number(rules.gst ?? 0)) / 100);
    return { once, monthly, discount, gst, total: once - discount + gst };
  }, [lines, pct, rules.gst]);
  const partsSum = parts.reduce((s, p) => s + (Number(p.share) || 0), 0);
  const needsYes = pct > Number(rules.free ?? 10);
  const missing = [
    !chosen && 'choose who it is for',
    !title.trim() && 'write a title',
    !lines.length && 'add an item',
    lines.some((l) => !l.name.trim() || l.qty < 1) && 'finish the item names and numbers',
    pct > Number(rules.max ?? 30) && `the largest discount is ${rules.max}%`,
    needsYes && !discountReason.trim() && 'write why this discount',
    sum.total > 0 && (Math.abs(partsSum - 100) > 0.001 || parts.some((p) => !(Number(p.share) > 0))) && 'payment parts must add up to 100%',
  ].filter(Boolean) as string[];

  function setLinesTouch(next: QuoteLine[]) {
    setLines(next); touch();
    if (!title.trim() && next.length) { const p = prices.find((x) => x.id === next[0].price_item_id); setTitle(p?.service ?? next[0].name); }
    const once = next.filter((l) => l.billing !== 'Monthly');
    if (!partsTouched.current && once.length) setParts(once.every((l) => l.billing === 'Setup') ? PRESETS['All at start']() : PRESETS['25 / 50 / 25']());
  }
  function addItem(p: any) {
    const has = lines.find((l) => l.price_item_id === p.id);
    setLinesTouch(has ? lines.map((l) => (l === has ? { ...l, qty: l.qty + 1 } : l)) : [...lines, { key: p.id, price_item_id: p.id, name: p.name, billing: p.billing, qty: 1, unit_price: Number(p.price) }]);
  }

  async function saveNow(): Promise<any | null> {
    if (missing.length || busy.current) return null;
    busy.current = true; const at = rev;
    const payload: ActionInput<'quote.save'> = {
      ...(quoteId ? { id: quoteId, version: version.current } : {}),
      title: title.trim(), person_id: person?.id ?? null, client_id: client?.id ?? null, notes: notes.trim() || null,
      discount_pct: pct, discount_reason: needsYes ? discountReason.trim() : discountReason.trim() || null,
      items: lines.map((l) => ({ price_item_id: l.price_item_id, name: l.name.trim(), qty: l.qty, ...(isOwner ? { unit_price: l.unit_price, billing: l.billing } : {}) })),
      parts: sum.total > 0 ? parts.map((p) => ({ name: p.name.trim() || 'Payment', share: Number(p.share), gate: p.gate })) : [],
    };
    const res = await run('quote.save', payload);
    busy.current = false;
    if (!res.ok || !res.data) return null;
    const d = res.data;
    version.current = Number(d.version ?? 1); setNumber(d.number); setStatus(d.status); setSavedRev(at); setSentVersion(null);
    if (quoteId !== d.id) { setQuoteId(d.id); window.history.replaceState(null, '', `${BASE}/quotes/new/?id=${d.id}`); }
    return d;
  }

  // A draft saves itself 1.5 seconds after the last change. A quote the client already has never does.
  useEffect(() => {
    if (!dirty || sentVersion !== null || step === 'send') return;
    const t = setTimeout(() => void saveNow(), 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rev, savedRev, sentVersion, missing.length, step]);

  async function next() {
    if (missing.length) { show(`First: ${missing[0]}`, 'err'); return; }
    if ((dirty || !quoteId || sentVersion !== null) && !(await saveNow())) return;
    setStep('send'); window.scrollTo({ top: 0 });
  }

  const label = saving ? 'Saving...' : sentVersion !== null ? (dirty ? 'Changes are not saved yet' : '') : missing.length && (dirty || !quoteId) ? `To save, ${missing[0]}` : dirty ? 'Saving soon...' : quoteId ? 'All changes are saved' : '';
  const phoneRaw = String(person?.phone || client?.phone || '').replace(/[^\d]/g, '');
  const phoneDigits = phoneRaw.length === 10 ? `91${phoneRaw}` : phoneRaw;

  return (
    <div>
      <ErrorBanner error={error} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <Link href={eq ? `${BASE}/quotes/${eq.id}/` : `${BASE}/quotes/`} className="mu sm">← {eq ? 'Back to the quote' : 'Quotes'}</Link>
          <h1 style={{ marginTop: 4 }}>{step === 'send' ? 'Send to client' : number ? `Edit ${number}` : 'New quote'}</h1>
          <p className="mu sm" role="status" style={{ minHeight: 18 }}>{label}</p>
        </div>
        <div className="fx">
          {step === 'send' ? <button type="button" className="btn" onClick={() => setStep('build')}>Back to items</button> : <button type="button" className="btn bk" disabled={saving} onClick={() => void next()}>{sentVersion !== null ? `Save as version ${sentVersion + 1} and send` : 'Next: send quote'}</button>}
        </div>
      </div>

      {sentVersion !== null ? (
        <div className="card fx sb" style={{ background: '#FFE9BF', marginBottom: 12, padding: '10px 14px' }}>
          <span><strong>The client has version {sentVersion}.</strong> Nothing changes for them while you edit. When you save, version {sentVersion + 1} is made and the old link stops.</span>
          <button type="button" className="btn" disabled={saving || !dirty || missing.length > 0} onClick={() => void saveNow().then((x) => { if (x) show(`Version ${x.revision} is saved as a draft`); })}>Only save</button>
        </div>
      ) : null}

      {step === 'build' ? (
        <div className="a" style={{ alignItems: 'flex-start' }}>
          <div className="col" style={{ gap: 12 }}>
            <section className="card col" style={{ gap: 12 }}>
              <h2>For whom</h2>
              {chosen ? (
                <div className="fx sb wht" style={{ background: '#FFFFFF', padding: '12px 16px', borderRadius: 16 }}>
                  <div><p style={{ fontWeight: 600 }}>{person ? person.name : client.business}</p><p className="mu sm">{[person?.company || (person && client?.business), person?.email || client?.email || 'No email yet'].filter(Boolean).join(' · ')}</p></div>
                  {status !== 'Accepted' ? <button type="button" className="btn" onClick={() => { setPerson(null); setClient(null); setWho(''); }}>Change</button> : null}
                </div>
              ) : (
                <div className="col" style={{ gap: 6 }}>
                  <SearchBox label="Find a lead or client" placeholder="Name, company, phone..." value={who} onChange={setWho} style={{ width: '100%' }} />
                  <div className="card" style={{ padding: 6 }}>
                    {(found?.clients ?? []).map((c: any) => <button key={c.id} type="button" className="pop-item" onClick={() => { setClient(c); setPerson(null); touch(); }}><span style={{ fontWeight: 600 }}>{c.business}</span><span className="mu sm">{c.person} · client</span></button>)}
                    {(found?.people ?? []).map((p: any) => <button key={p.id} type="button" className="pop-item" onClick={() => { setPerson(p); setClient(null); touch(); }}><span style={{ fontWeight: 600 }}>{p.name}</span><span className="mu sm">{p.company || p.email || 'lead'}</span></button>)}
                    {found && !(found.people?.length || found.clients?.length) ? <p className="mu sm" style={{ padding: 8 }}>Nobody found. <Link href={`${BASE}/leads/people/?add=1`} style={{ fontWeight: 600 }}>Add the lead first</Link></p> : null}
                  </div>
                </div>
              )}
              <div className="fld"><label htmlFor="q-title">Title (the client reads it)</label><input id="q-title" className="inp" placeholder="Shopify store" value={title} onChange={(e) => { setTitle(e.target.value); touch(); }} /></div>
              <div className="fld"><label htmlFor="q-notes">What do they need? (only for us)</label><textarea id="q-notes" className="txa" value={notes} onChange={(e) => { setNotes(e.target.value); touch(); }} /></div>
            </section>

            <ItemPicker prices={prices} lines={lines} onAdd={addItem} />
          </div>

          <div className="col" style={{ gap: 12 }}>
            <LineEditor lines={lines} prices={prices} isOwner={isOwner} onChange={setLinesTouch} />

            <section className="card col" style={{ gap: 10 }}>
              <div className="fx sb"><label htmlFor="q-disc"><strong>Discount</strong> <span className="mu sm">on one-time work, up to {rules.max}%</span></label><div className="fx nw" style={{ gap: 6 }}><input id="q-disc" type="number" min={0} max={Number(rules.max ?? 30)} className="inp n" style={{ width: 74, textAlign: 'right' }} value={discountPct} onChange={(e) => { setDiscountPct(e.target.value); touch(); }} /><span>%</span></div></div>
              {needsYes ? <div className="fld"><label htmlFor="q-reason">Why this discount?</label><input id="q-reason" className="inp" value={discountReason} onChange={(e) => { setDiscountReason(e.target.value); touch(); }} />{!isOwner ? <p className="sm" style={{ color: '#6B4200' }}>More than {rules.free}% needs the owner’s yes before you can send it.</p> : null}</div> : null}
              <div className="col" style={{ gap: 6, paddingTop: 10, borderTop: '1px solid #ECEEF1' }}>
                <div className="fx sb sm"><span className="mu">One-time work</span><span className="n">{formatMoney(sum.once)}</span></div>
                {sum.discount > 0 ? <div className="fx sb sm"><span className="mu">Discount ({pct}%)</span><span className="n">-{formatMoney(sum.discount)}</span></div> : null}
                {Number(rules.gst) > 0 ? <div className="fx sb sm"><span className="mu">GST ({rules.gst}%)</span><span className="n">{formatMoney(sum.gst)}</span></div> : null}
                <div className="fx sb" style={{ fontSize: 18, fontWeight: 600 }}><span>Total once</span><span className="n" data-total>{formatMoney(sum.total)}</span></div>
                {sum.monthly > 0 ? <div className="fx sb" style={{ fontWeight: 600 }}><span>Each month</span><span className="n">{formatMoney(sum.monthly)}</span></div> : null}
              </div>
            </section>

            {sum.total > 0 ? <PartsEditor parts={parts} total={sum.total} onChange={(p) => { partsTouched.current = true; setParts(p); touch(); }} /> : null}

            <button type="button" className="btn bk" style={{ width: '100%', minHeight: 40 }} disabled={saving} onClick={() => void next()}>{sentVersion !== null ? `Save as version ${sentVersion + 1} and send` : 'Next: send quote'}</button>
          </div>
        </div>
      ) : (
        <section className="card col" style={{ gap: 14, maxWidth: 640 }}>
          <h2>Send to {person?.name || client?.business}</h2>

          {missingEmail || !(person?.email || client?.email) ? (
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

          <div className="fld"><label htmlFor="qs-until">The quote is valid until</label><input id="qs-until" className="inp" type="date" style={{ width: 170 }} min={localDay()} value={until} onChange={(e) => setUntil(e.target.value)} /></div>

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
            {status === 'Needs approval' ? (
              <p className="sm" style={{ color: '#6B4200' }}>This discount waits for the owner’s yes. He has an email about it. You can send the quote after that.</p>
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
