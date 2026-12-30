'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BASE } from '@/lib/crm2/env';
import { AgreementPaper, ProposalPaper, QuotationPaper, SaveButton } from '../docs/Papers';

/** What the client sees, for the team. Works for a draft too. */
export default function QuotePaperClient({ id, d, first }: { id: string; d: any; first: 'main' | 'agreement' }) {
  const [view, setView] = useState(d.agreement ? first : 'main');
  const kind = d.doc?.kind === 'Proposal' ? 'Proposal' : 'Quotation';
  return (
    <div>
      <div className="pp-bar noprint fx sb">
        <Link href={d.status === 'Draft' ? `${BASE}/quotes/new/?id=${id}` : `${BASE}/quotes/${id}/`} className="btn">← Back</Link>
        {d.agreement ? (
          <div className="tabs" role="group" aria-label="Papers">
            <button type="button" className={`tab${view === 'main' ? ' on' : ''}`} aria-pressed={view === 'main'} onClick={() => setView('main')}>{kind}</button>
            <button type="button" className={`tab${view === 'agreement' ? ' on' : ''}`} aria-pressed={view === 'agreement'} onClick={() => setView('agreement')}>Agreement</button>
          </div>
        ) : null}
        <SaveButton main name={view === 'agreement' ? `Agreement ${d.agreement.number}` : `${kind} ${d.number}`} />
      </div>
      {view === 'agreement' ? <AgreementPaper a={d.agreement} signed={d.signed} /> : kind === 'Proposal' ? <ProposalPaper d={d} /> : <QuotationPaper d={d} />}
    </div>
  );
}
