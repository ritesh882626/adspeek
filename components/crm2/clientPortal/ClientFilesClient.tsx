'use client';

import Link from 'next/link';
import { CLIENT_BASE } from '@/lib/crm2/env';
import { Day, Empty } from '../ui';
import { useClientPortal } from './ClientFrame';

export default function ClientFilesClient({ agreements }: { agreements: { number: string; title: string; at: string }[] }) {
  const { home } = useClientPortal();
  const driveUrl = home?.client?.drive_url || (home?.projects ?? []).find((p: any) => p.drive_url)?.drive_url;

  return (
    <div className="col" style={{ gap: 14 }}>
      <div>
        <h1>Files</h1>
        <p className="mu sm">Your shared folder and signed agreements</p>
      </div>

      <section className="card" style={{ padding: 24 }}>
        {driveUrl ? (
          <div className="fx sb">
            <div>
              <h2 style={{ marginBottom: 4 }}>Shared folder</h2>
              <p className="mu sm">Upload product photos, brand files and documents here.</p>
            </div>
            <a
              href={driveUrl}
              target="_blank"
              rel="noreferrer"
              className="btn bk"
            >
              Open your Drive folder
            </a>
          </div>
        ) : (
          <Empty title="Your folder is not ready yet" />
        )}
      </section>

      {agreements.length > 0 ? (
        <section className="card">
          <h2 style={{ marginBottom: 8 }}>Agreements</h2>
          {agreements.map((a) => (
            <Link key={a.number} href={`${CLIENT_BASE}/agreement/${encodeURIComponent(a.number)}/`} className="li" style={{ width: '100%' }}>
              <div className="grow"><p style={{ fontWeight: 600 }}>{a.title}</p><p className="mu sm">{a.number} · Signed <Day value={a.at} variant="long" /></p></div>
              <span className="mu sm">Open</span>
            </Link>
          ))}
        </section>
      ) : null}
    </div>
  );
}
