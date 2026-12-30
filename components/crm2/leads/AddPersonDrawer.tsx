'use client';

import { useEffect, useState } from 'react';
import { SOURCES } from '../constants';
import { get } from '@/lib/crm2/client';
import {
  Drawer,
  ErrorBanner,
  Select,
  useSave,
  useToast,
} from '../ui';

export function AddPersonDrawer({
  open,
  defaultCompany,
  onClose,
  onAdded,
  onOpenPerson,
}: {
  open: boolean;
  defaultCompany?: { name: string; website?: string | null; city?: string | null; source?: string | null };
  onClose: () => void;
  onAdded: () => void;
  onOpenPerson?: (id: string) => void;
}) {
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();

  const [name, setName] = useState('');
  const [job, setJob] = useState('');
  const [company, setCompany] = useState(defaultCompany?.name || '');
  const [website, setWebsite] = useState(defaultCompany?.website || '');
  const [city, setCity] = useState(defaultCompany?.city || '');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [source, setSource] = useState<(typeof SOURCES)[number]>(
    (defaultCompany?.source as any) || 'LinkedIn'
  );
  const [needs, setNeeds] = useState('');
  const [nextStep, setNextStep] = useState('');
  const [nextOn, setNextOn] = useState('');
  const [note, setNote] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [existingId, setExistingId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setCompany(defaultCompany?.name || '');
    setWebsite(defaultCompany?.website || '');
    setCity(defaultCompany?.city || '');
    if (defaultCompany?.source && (SOURCES as readonly string[]).includes(defaultCompany.source)) {
      setSource(defaultCompany.source as (typeof SOURCES)[number]);
    }
    setExistingId(null);
    clearError();
  }, [open, defaultCompany, clearError]);

  useEffect(() => {
    const q = company.trim();
    if (!open || q.length < 2) {
      setSuggestions([]);
      return;
    }
    let cancelled = false;
    const t = setTimeout(async () => {
      const res = await get<{ rows: any[] }>('leads.companies', { q, page: 1 });
      if (!cancelled && res.ok) {
        setSuggestions((res.data?.rows ?? []).slice(0, 4));
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [company, open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || saving) return;
    setExistingId(null);
    const res = await run('person.add', {
      name: name.trim(),
      job: job.trim() || null,
      company: company.trim() || null,
      website: website.trim() || null,
      city: city.trim() || null,
      email: email.trim() || null,
      phone: phone.trim() || null,
      linkedin: linkedin.trim() || null,
      source,
      needs: needs.trim() || null,
      next_step: nextStep.trim() || null,
      next_on: nextOn || null,
      note: note.trim() || null,
    });
    if (res.ok) {
      show('Lead added');
      setName('');
      setJob('');
      setEmail('');
      setPhone('');
      setLinkedin('');
      setNeeds('');
      setNextStep('');
      setNextOn('');
      setNote('');
      onAdded();
      onClose();
    } else if (res.code === 'ALREADY_THERE' && res.detail) {
      setExistingId(res.detail);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Add one lead"
      footer={
        <>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="c2-add-person-form"
            className="btn bk"
            disabled={saving || !name.trim()}
          >
            {saving ? 'Saving...' : 'Add lead'}
          </button>
        </>
      }
    >
      <ErrorBanner error={error} onDismiss={clearError} />
      {existingId && onOpenPerson ? (
        <div>
          <button
            type="button"
            className="btn"
            onClick={() => {
              onClose();
              onOpenPerson(existingId);
            }}
          >
            See that one
          </button>
        </div>
      ) : null}

      <form id="c2-add-person-form" onSubmit={submit} className="col" style={{ gap: 12 }}>
        <div className="fld">
          <label htmlFor="ap-name">Name</label>
          <input
            id="ap-name"
            className="inp"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="fld">
          <label htmlFor="ap-job">Job</label>
          <input
            id="ap-job"
            className="inp"
            value={job}
            onChange={(e) => setJob(e.target.value)}
          />
        </div>

        <div className="fld" style={{ position: 'relative' }}>
          <label htmlFor="ap-company">Company</label>
          <input
            id="ap-company"
            className="inp"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
          {suggestions.length > 0 ? (
            <div className="fx" style={{ gap: 6, marginTop: 4 }}>
              {suggestions.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="chip"
                  style={{ border: 0, cursor: 'pointer' }}
                  onClick={() => {
                    setCompany(c.name);
                    if (c.website) setWebsite(c.website);
                    if (c.city) setCity(c.city);
                    setSuggestions([]);
                  }}
                >
                  {c.name}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="a b" style={{ marginBottom: 0 }}>
          <div className="fld">
            <label htmlFor="ap-web">Website</label>
            <input
              id="ap-web"
              className="inp"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>
          <div className="fld">
            <label htmlFor="ap-city">City</label>
            <input
              id="ap-city"
              className="inp"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
        </div>

        <div className="a b" style={{ marginBottom: 0 }}>
          <div className="fld">
            <label htmlFor="ap-email">Email</label>
            <input
              id="ap-email"
              type="email"
              className="inp"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="fld">
            <label htmlFor="ap-phone">Phone</label>
            <input
              id="ap-phone"
              className="inp"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        </div>

        <div className="a b" style={{ marginBottom: 0 }}>
          <div className="fld">
            <label htmlFor="ap-li">LinkedIn</label>
            <input
              id="ap-li"
              className="inp"
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
            />
          </div>
          <div className="fld">
            <label htmlFor="ap-src">Source</label>
            <Select
              id="ap-src"
              className="sel"
              value={source}
              onChange={(e) => setSource(e.target.value as any)}
            >
              {SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="fld">
          <label htmlFor="ap-needs">What they need</label>
          <input
            id="ap-needs"
            className="inp"
            value={needs}
            onChange={(e) => setNeeds(e.target.value)}
          />
        </div>

        <div className="a b" style={{ marginBottom: 0 }}>
          <div className="fld">
            <label htmlFor="ap-next">Next step</label>
            <input
              id="ap-next"
              className="inp"
              value={nextStep}
              onChange={(e) => setNextStep(e.target.value)}
            />
          </div>
          <div className="fld">
            <label htmlFor="ap-when">When</label>
            <input
              id="ap-when"
              type="date"
              className="inp"
              value={nextOn}
              onChange={(e) => setNextOn(e.target.value)}
            />
          </div>
        </div>

        <div className="fld">
          <label htmlFor="ap-note">Note</label>
          <textarea
            id="ap-note"
            className="txa"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </form>
    </Drawer>
  );
}
