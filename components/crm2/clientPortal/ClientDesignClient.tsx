'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { portalAct } from '@/lib/crm2/client';
import { CLIENT_BASE } from '@/lib/crm2/env';
import { Day, ErrorBanner, Stage, useToast } from '../ui';
import { useClientPortal } from './ClientFrame';

export default function ClientDesignClient({ id }: { id: string }) {
  const router = useRouter();
  const { me, home } = useClientPortal();
  const { show } = useToast();

  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<any>(null);

  const projects: any[] = home?.projects ?? [];
  let foundProject: any = null;
  let design: any = null;
  for (const p of projects) {
    const match = (p.designs ?? []).find((d: any) => d.id === id);
    if (match) {
      foundProject = p;
      design = match;
      break;
    }
  }

  if (!design) {
    return (
      <div className="card" style={{ padding: 24 }}>
        <h1>Design not found</h1>
        <Link href={`${CLIENT_BASE}/`} className="btn bk" style={{ marginTop: 12 }}>
          Back to home
        </Link>
      </div>
    );
  }

  const noFreeRounds =
    Number(foundProject.rounds_used ?? 0) >= Number(foundProject.rounds_free ?? 2);

  async function decide(ok: boolean) {
    if (busy) return;
    if (!ok && !comment.trim()) {
      setErr({ text: 'Write what to change first.' });
      return;
    }
    setBusy(true);
    setErr(null);
    const res = await portalAct('design', {
      id: design.id,
      ok,
      comment: comment.trim() || null,
    });
    setBusy(false);
    if (!res.ok) {
      setErr(res);
      return;
    }
    show(ok ? 'Design approved' : 'Changes sent');
    router.refresh();
  }

  return (
    <div className="col" style={{ gap: 14 }}>
      <ErrorBanner error={err} onDismiss={() => setErr(null)} />

      <div className="fx sb">
        <div>
          <Link href={`${CLIENT_BASE}/`} className="mu sm">
            ← Back to home
          </Link>
          <div className="fx" style={{ gap: 10, marginTop: 4 }}>
            <h1>
              {design.name} v{design.revision}
            </h1>
            <Stage value={design.status} />
          </div>
          <p className="mu sm">
            Sent <Day value={design.sent_at} variant="long" />
          </p>
        </div>

        <a
          href={design.link}
          target="_blank"
          rel="noreferrer"
          className="btn bk"
        >
          Open the design
        </a>
      </div>

      {noFreeRounds && design.status === 'Waiting' ? (
        <div className="card" style={{ background: '#FFE9BF', padding: 14 }}>
          This change may cost extra. We tell you the price first.
        </div>
      ) : null}

      {design.status === 'Waiting' ? (
        me.main_approver ? (
          <section className="card col" style={{ gap: 12 }}>
            <h2>Your decision</h2>
            <textarea
              className="txa"
              placeholder="Write any changes here if you want something updated..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <div className="fx" style={{ gap: 10 }}>
              <button
                type="button"
                className="btn bk"
                disabled={busy}
                onClick={() => void decide(true)}
              >
                Yes, I approve it
              </button>
              <button
                type="button"
                className="btn"
                disabled={busy || !comment.trim()}
                onClick={() => void decide(false)}
              >
                Send changes
              </button>
            </div>
          </section>
        ) : (
          <section className="card">
            <p className="mu">Only the main contact can approve designs.</p>
          </section>
        )
      ) : null}
    </div>
  );
}
