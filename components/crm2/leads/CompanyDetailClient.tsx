'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { useCrm2Me } from '../Frame';
import {
  Avatar,
  Day,
  Empty,
  ErrorBanner,
  SourceLogo,
  Stage,
  formatMoney,
  useAsk,
  useList,
  useSave,
  useToast,
} from '../ui';
import { AddPersonDrawer } from './AddPersonDrawer';
import { OutreachDrawer } from './OutreachDrawer';
import { PersonDrawer } from './PersonDrawer';

export default function CompanyDetailClient({
  id,
  initial,
}: {
  id: string;
  initial: any;
}) {
  const router = useRouter();
  const { me } = useCrm2Me();
  const { show } = useToast();
  const ask = useAsk();
  const { run, saving, error, clearError } = useSave();

  const { data, refresh } = useList<any>('leads.company', { id }, initial);
  const company = data?.company ?? initial?.company;
  const people: any[] = data?.people ?? [];
  const quotes: any[] = data?.quotes ?? [];
  const history: any[] = data?.history ?? [];

  const [editField, setEditField] = useState<string | null>(null);
  const [draftVal, setDraftVal] = useState('');
  const [personId, setPersonId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);

  const canEmail = me.roles[0] !== 'researcher' && me.access.leads.edit !== 'none';

  async function saveField(field: string, value: string) {
    const res = await run('company.edit', {
      id: company.id,
      version: Number(company.version),
      set: {
        [field]: value.trim() || null,
      },
    });
    if (res.ok) {
      setEditField(null);
      show('Saved');
      await refresh();
    }
  }

  async function deleteCompany() {
    let mode: 'delete' | 'keep' | undefined;
    if (people.length > 0) {
      const n = people.length;
      const pick = await ask({ title: `Delete ${company.name}?`, hint: `${n} ${n === 1 ? 'person works' : 'people work'} here.`, choices: ['Keep the people', 'Delete the people too'], start: 'Keep the people', noOther: true, ok: 'Delete company' });
      if (pick === null) return;
      mode = pick === 'Delete the people too' ? 'delete' : 'keep';
    } else if ((await ask({ title: `Delete ${company.name}?`, type: 'none', ok: 'Delete company' })) === null) return;
    const res = await run('row.remove', {
      table: 'companies',
      id: company.id,
      ...(mode ? { people: mode } : {}),
    });
    if (res.ok) {
      show('Company deleted');
      router.push(`${BASE}/leads/companies/`);
    }
  }

  function renderEditable(field: string, label: string, val?: string | null) {
    const isEditing = editField === field;
    return (
      <div className="li" style={{ justifyContent: 'space-between', gap: 12 }}>
        <span className="mu sm" style={{ width: 92, flex: 'none' }}>
          {label}
        </span>
        {isEditing ? (
          <input
            className="inp"
            autoFocus
            value={draftVal}
            onChange={(e) => setDraftVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void saveField(field, draftVal);
              } else if (e.key === 'Escape') {
                setEditField(null);
              }
            }}
            onBlur={() => {
              if (draftVal.trim() !== (val ?? '')) {
                void saveField(field, draftVal);
              } else {
                setEditField(null);
              }
            }}
          />
        ) : (
          <button
            type="button"
            className="grow"
            onClick={() => {
              setEditField(field);
              setDraftVal(val ?? '');
            }}
            style={{
              border: 0,
              background: 'none',
              textAlign: 'left',
              padding: '4px 6px',
              cursor: 'pointer',
              color: val ? '#121318' : '#5B606B',
              font: '500 13px var(--font-body, Inter, sans-serif)',
            }}
          >
            {val || 'Click to add'}
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <ErrorBanner error={error} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <Link href={`${BASE}/leads/companies/`} className="mu sm">
            ← Companies
          </Link>
          <h1 style={{ marginTop: 4 }}>{company.name}</h1>
          <p className="mu sm">
            {[company.industry, company.city, company.country]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
        <div className="fx">
          {canEmail && people.length > 0 ? (
            <button
              type="button"
              className="btn"
              onClick={() => setEmailOpen(true)}
            >
              Email all
            </button>
          ) : null}
          <button
            type="button"
            className="btn"
            disabled={saving}
            onClick={deleteCompany}
          >
            Delete
          </button>
          <button
            type="button"
            className="btn bk"
            onClick={() => setAddOpen(true)}
          >
            + Add person
          </button>
        </div>
      </div>

      <div className="a">
        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>People ({people.length})</h2>
          </div>
          {people.length === 0 ? (
            <Empty title="No person at this company yet" />
          ) : (
            people.map((p) => (
              <button
                key={p.id}
                type="button"
                className="li"
                onClick={() => setPersonId(p.id)}
                style={{
                  width: '100%',
                  borderLeft: 0,
                  borderRight: 0,
                  borderBottom: 0,
                  background: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  font: 'inherit',
                }}
              >
                <Avatar name={p.name} />
                <div className="grow">
                  <p style={{ fontWeight: 600 }}>{p.name}</p>
                  <p className="mu sm">
                    {[p.job, p.email || p.phone].filter(Boolean).join(' · ') || 'No contact'}
                  </p>
                </div>
                <Stage value={p.stage} />
              </button>
            ))
          )}
        </section>

        <section className="card" style={{ padding: '12px 16px' }}>
          <div className="fx sb" style={{ marginBottom: 6 }}>
            <h2>Details</h2>
            <SourceLogo source={company.source} />
          </div>
          {renderEditable('name', 'Name', company.name)}
          {renderEditable('website', 'Website', company.website)}
          {renderEditable('industry', 'Industry', company.industry)}
          {renderEditable('city', 'City', company.city)}
          {renderEditable('country', 'Country', company.country)}
          {renderEditable('size', 'Size', company.size)}
          {renderEditable('phone', 'Phone', company.phone)}
          {renderEditable('email', 'Email', company.email)}
          {renderEditable('linkedin', 'LinkedIn', company.linkedin)}
        </section>
      </div>

      {quotes.length > 0 || history.length > 0 ? (
        <div className="a b" style={{ marginBottom: 0 }}>
          <section className="card">
            <h2 style={{ marginBottom: 8 }}>Quotes</h2>
            {quotes.length === 0 ? (
              <p className="mu sm">No quotes yet.</p>
            ) : (
              quotes.map((q) => (
                <Link
                  key={q.id}
                  href={`${BASE}/quotes/${q.id}/`}
                  className="li"
                  style={{ width: '100%' }}
                >
                  <div className="grow">
                    <p style={{ fontWeight: 600 }}>{q.number}</p>
                    <p className="mu sm">{q.title}</p>
                  </div>
                  <span className="n" style={{ fontWeight: 600 }}>
                    {formatMoney(q.total)}
                  </span>
                  <Stage value={q.status} />
                </Link>
              ))
            )}
          </section>

          <section className="card">
            <h2 style={{ marginBottom: 8 }}>History</h2>
            {history.length === 0 ? (
              <p className="mu sm">No history yet.</p>
            ) : (
              history.slice(0, 8).map((h) => (
                <div key={h.id} className="li">
                  <div className="grow">
                    <p className="sm">
                      {h.name ? `${h.name}: ` : ''}
                      {h.action || 'Updated'}
                    </p>
                    <p className="mu sm">
                      {h.who || 'System'} · <Day value={h.at} />
                    </p>
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      ) : null}

      <PersonDrawer
        personId={personId}
        onClose={() => setPersonId(null)}
        onChanged={refresh}
      />

      <AddPersonDrawer
        open={addOpen}
        defaultCompany={{
          name: company.name,
          website: company.website,
          city: company.city,
          source: company.source,
        }}
        onClose={() => setAddOpen(false)}
        onAdded={refresh}
        onOpenPerson={(pid) => setPersonId(pid)}
      />

      <OutreachDrawer
        open={emailOpen}
        recipients={people.map((p) => ({
          id: p.id,
          name: p.name,
          email: p.email,
          company: company.name,
        }))}
        onRemove={() => {}}
        onClose={() => setEmailOpen(false)}
        onSent={refresh}
      />
    </div>
  );
}
