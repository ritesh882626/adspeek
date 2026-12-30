'use client';

import Link from 'next/link';
import { CLIENT_BASE } from '@/lib/crm2/env';
import { AgreementPaper, SaveButton } from '../docs/Papers';

export default function ClientAgreementClient({ a }: { a: any | null }) {
  const back = <Link href={`${CLIENT_BASE}/files/`} className="btn">← Back</Link>;
  if (!a) return <div className="card col" style={{ padding: 24, gap: 12, alignItems: 'flex-start' }}><h1>Agreement not found</h1>{back}</div>;
  return <div><div className="fx sb pp-bar noprint">{back}<SaveButton main name={`Agreement ${a.number}`} /></div><AgreementPaper a={a.body} signed={a} /></div>;
}
