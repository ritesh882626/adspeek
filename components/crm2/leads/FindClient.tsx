'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SOURCES } from '../constants';
import { get } from '@/lib/crm2/client';
import { BASE } from '@/lib/crm2/env';
import { Empty, ErrorBanner, SourceLogo, useSave, useToast } from '../ui';
import { LeadsTabs } from './LeadsTabs';

export default function FindClient({ initial }: { initial: any }) {
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();

  const [companies, setCompanies] = useState<any[]>(initial?.companies ?? []);
  const [goal, setGoal] = useState<any>(initial?.goal ?? { goal: 15, done: 0 });
  const [left, setLeft] = useState<any>(initial?.left ?? { n: 0 });

  const [name, setName] = useState('');
  const [job, setJob] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [linkedin, setLinkedin] = useState('');

  const current = companies[0] ?? null;

  async function refillIfNeeded(nextList: any[]) {
    if (nextList.length <= 5) {
      const res = await get<any>('find.next');
      if (res.ok && res.data) {
        setCompanies(res.data.companies ?? []);
        setGoal(res.data.goal ?? goal);
        setLeft(res.data.left ?? left);
      }
    }
  }

  function advance() {
    const rest = companies.slice(1);
    setCompanies(rest);
    setName('');
    setJob('');
    setEmail('');
    setPhone('');
    setLinkedin('');
    void refillIfNeeded(rest);
  }

  async function savePerson(e: React.FormEvent) {
    e.preventDefault();
    if (!current || !name.trim() || saving) return;
    const src = (SOURCES as readonly string[]).includes(current.source)
      ? current.source
      : 'Apollo';
    const hasContact = !!(email.trim() || phone.trim());
    const res = await run('person.add', {
      name: name.trim(),
      job: job.trim() || null,
      company: current.name,
      website: current.website || null,
      city: current.city || null,
      email: email.trim() || null,
      phone: phone.trim() || null,
      linkedin: linkedin.trim() || null,
      source: src,
      stage: hasContact ? 'Ready' : 'New',
    });
    if (res.ok) {
      show(`Added ${name.trim()} to ${current.name}`);
      setGoal((g: any) => ({ ...g, done: Number(g.done ?? 0) + 1 }));
      advance();
    }
  }

  async function markNoOneFound() {
    if (!current || saving) return;
    const target = current;
    const res = await run('company.edit', {
      id: target.id,
      version: Number(target.version),
      set: {
        no_one_found: true,
      },
    });
    if (res.ok) {
      show(`Marked ${target.name} as no one found`);
      setGoal((g: any) => ({ ...g, done: Number(g.done ?? 0) + 1 }));
      advance();
    }
  }

  const websiteHref =
    current?.website && !/^https?:\/\//i.test(current.website)
      ? `https://${current.website}`
      : current?.website;
  const linkedinSearch = current
    ? `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(
        current.name
      )}`
    : '';
  const mapsHref =
    current?.maps_url ||
    (current
      ? `https://www.google.com/maps/search/${encodeURIComponent(
          `${current.name} ${current.city || ''}`.trim()
        )}`
      : '');

  return (
    <div>
      <ErrorBanner error={error} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Find people</h1>
          <p className="mu sm n">
            Today: {Number(goal.done ?? 0)} of {Number(goal.goal ?? 15)} ·{' '}
            {Number(left.n ?? companies.length).toLocaleString('en-IN')} companies left
          </p>
        </div>
        <Link href={`${BASE}/leads/people/?bulk=1`} className="btn">
          Upload a file
        </Link>
      </div>

      <div style={{ marginBottom: 14 }}>
        <LeadsTabs />
      </div>

      {!current ? (
        <div className="card">
          <Empty
            title="Every company has a person"
            hint="Upload a new list of companies to keep going."
            action={
              <Link href={`${BASE}/leads/people/?bulk=1`} className="btn bk">
                Upload a file
              </Link>
            }
          />
        </div>
      ) : (
        <div className="a" style={{ marginBottom: 0 }}>
          <section className="card blk col sb" style={{ gap: 18, padding: 18 }}>
            <div>
              <div className="fx sb" style={{ marginBottom: 8 }}>
                <span className="mu sm">Company to check</span>
                <SourceLogo source={current.source} />
              </div>
              <h2 style={{ fontSize: 22, marginBottom: 4 }}>{current.name}</h2>
              <p className="mu">
                {[current.industry, current.city, current.country]
                  .filter(Boolean)
                  .join(' · ') || 'No location'}
              </p>
            </div>

            <div className="fx" style={{ gap: 8 }}>
              {websiteHref ? (
                <a
                  href={websiteHref}
                  target="_blank"
                  rel="noreferrer"
                  className="btn lm"
                >
                  Open website
                </a>
              ) : null}
              <a
                href={linkedinSearch}
                target="_blank"
                rel="noreferrer"
                className="btn"
              >
                Search LinkedIn
              </a>
              <a
                href={mapsHref}
                target="_blank"
                rel="noreferrer"
                className="btn"
              >
                Google Maps
              </a>
            </div>

            <div
              className="fx sb"
              style={{ paddingTop: 12, borderTop: '1px solid #2A2D35' }}
            >
              <button
                type="button"
                className="btn"
                disabled={saving}
                style={{
                  background: 'transparent',
                  color: '#FFFFFF',
                  borderColor: '#5B606B',
                }}
                onClick={markNoOneFound}
              >
                No one found
              </button>
              <button
                type="button"
                className="btn"
                disabled={saving}
                style={{
                  background: 'transparent',
                  color: '#FFFFFF',
                  borderColor: '#5B606B',
                }}
                onClick={advance}
              >
                Skip for now
              </button>
            </div>
          </section>

          <section className="card">
            <h2 style={{ marginBottom: 12 }}>Who did you find?</h2>
            <form onSubmit={savePerson} className="col" style={{ gap: 10 }}>
              <div className="fld">
                <label htmlFor="fp-name">Name</label>
                <input
                  id="fp-name"
                  className="inp"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="fld">
                <label htmlFor="fp-job">Job</label>
                <input
                  id="fp-job"
                  className="inp"
                  value={job}
                  onChange={(e) => setJob(e.target.value)}
                />
              </div>
              <div className="a b" style={{ marginBottom: 0 }}>
                <div className="fld">
                  <label htmlFor="fp-email">Email</label>
                  <input
                    id="fp-email"
                    type="email"
                    className="inp"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="fld">
                  <label htmlFor="fp-phone">Phone</label>
                  <input
                    id="fp-phone"
                    className="inp"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
              <div className="fld">
                <label htmlFor="fp-li">LinkedIn</label>
                <input
                  id="fp-li"
                  className="inp"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                />
              </div>
              <div className="fx" style={{ justifyContent: 'flex-end', marginTop: 4 }}>
                <button
                  type="submit"
                  className="btn bk"
                  disabled={saving || !name.trim()}
                >
                  {saving ? 'Saving...' : 'Save and next'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
