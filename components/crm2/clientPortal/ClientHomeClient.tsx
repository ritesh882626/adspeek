'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { portalAct } from '@/lib/crm2/client';
import { CLIENT_BASE } from '@/lib/crm2/env';
import { PROJECT_STAGES } from '../constants';
import { Day, Empty, ErrorBanner, Stage, formatMoney, useToast } from '../ui';
import { useClientPortal } from './ClientFrame';

export default function ClientHomeClient() {
  const router = useRouter();
  const { me, home } = useClientPortal();
  const { show } = useToast();

  const projects: any[] = home?.projects ?? [];
  const payments: any[] = home?.payments ?? [];
  const [projIdx, setProjIdx] = useState(0);
  const [askText, setAskText] = useState('');
  const [workText, setWorkText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<any>(null);

  const project = projects[projIdx] ?? projects[0] ?? null;
  const firstName = me.name.split(' ')[0] || me.name;
  const nextDue = payments.find((p) => Number(p.paid) < Number(p.amount));

  async function markSent(itemId: string) {
    setBusy(true);
    setErr(null);
    const res = await portalAct('sent', { id: itemId });
    setBusy(false);
    if (!res.ok) {
      setErr(res);
      return;
    }
    show('Marked as done');
    router.refresh();
  }

  async function submitAsk(e: React.FormEvent) {
    e.preventDefault();
    if (!project || !askText.trim() || busy) return;
    setBusy(true);
    setErr(null);
    const res = await portalAct('ask', {
      project_id: project.id,
      body: askText.trim(),
    });
    setBusy(false);
    if (!res.ok) {
      setErr(res);
      return;
    }
    setAskText('');
    show('Request sent');
    router.refresh();
  }

  async function answerPrice(askId: string, ok: boolean) {
    setBusy(true);
    setErr(null);
    const res = await portalAct('answer', { id: askId, ok });
    setBusy(false);
    if (!res.ok) {
      setErr(res);
      return;
    }
    show(ok ? 'Approved' : 'Declined');
    router.refresh();
  }

  async function answerWork(ok: boolean) {
    setBusy(true); setErr(null);
    const res = await portalAct('work', { id: project.id, ok, comment: ok ? null : workText.trim() });
    setBusy(false);
    if (!res.ok) { setErr(res); return; }
    setWorkText(''); show(ok ? 'Thank you. We launch it next' : 'Sent. We work on it'); router.refresh();
  }

  return (
    <div className="col" style={{ gap: 14 }}>
      <ErrorBanner error={err} onDismiss={() => setErr(null)} />

      <div className="fx sb">
        <div>
          <h1>Hello {firstName}</h1>
          <p className="mu">
            {project?.launch_on ? (
              <>
                Target launch: <Day value={project.launch_on} variant="long" />
              </>
            ) : (
              home?.client?.business
            )}
          </p>
        </div>

        {projects.length > 1 ? (
          <div className="tabs">
            {projects.map((p, i) => (
              <button
                key={p.id}
                type="button"
                className={`tab${i === projIdx ? ' on' : ''}`}
                onClick={() => setProjIdx(i)}
              >
                {p.name}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {!project ? (
        <section className="card" style={{ padding: 24 }}>
          <Empty title="We will open your project when the first payment is in" />
        </section>
      ) : (
        <>
          <section className="card fx sb">
            <div>
              <p className="mu sm">Where we are</p>
              <h2 style={{ fontSize: 18, marginTop: 2 }}>{project.name}</h2>
            </div>
            <div className="fx" style={{ gap: 6 }}>
              {PROJECT_STAGES.slice(0, 6).map((st) => {
                const cur = PROJECT_STAGES.indexOf(project.stage);
                const idx = PROJECT_STAGES.indexOf(st);
                const tone = idx < cur ? 'good' : idx === cur ? 'wait' : '';
                return <Stage key={st} value={st} tone={tone} />;
              })}
            </div>
          </section>

          {project.stage === 'Approve' ? (
            <section className="card col" style={{ gap: 12, borderColor: '#2540FF' }}>
              <div className="fx sb"><h2>{project.store_ok_at ? 'You said yes. We launch it next' : 'Your work is ready. Please check it'}</h2>{project.preview_url ? <a className="btn bk" href={project.preview_url} target="_blank" rel="noreferrer">Open it</a> : null}</div>
              {project.store_ok_at ? null : me.main_approver ? (
                <>
                  <p className="mu">Look at it on your phone and on a computer. Try to buy something or send the form.</p>
                  <textarea className="txa" aria-label="What should we change" placeholder="Is something not right? Write it here" value={workText} onChange={(e) => setWorkText(e.target.value)} />
                  <div className="fx" style={{ gap: 8 }}><button type="button" className="btn bk" disabled={busy || !!workText.trim()} onClick={() => void answerWork(true)}>Yes, it is good</button><button type="button" className="btn" disabled={busy || !workText.trim()} onClick={() => void answerWork(false)}>Send changes</button></div>
                </>
              ) : <p className="mu">Only the main contact can say yes here.</p>}
            </section>
          ) : null}

          {project.note ? (
            <section className="card blk" style={{ padding: 18 }}>
              <p className="mu sm" style={{ marginBottom: 4 }}>
                Latest update
              </p>
              <p style={{ fontSize: 15 }}>{project.note}</p>
            </section>
          ) : null}

          <div className="a" style={{ marginBottom: 0 }}>
            <section className="card">
              <div className="fx sb" style={{ marginBottom: 10 }}><h2>We need this from you</h2>{project.drive_url || home?.client?.drive_url ? <a className="btn" href={project.drive_url || home.client.drive_url} target="_blank" rel="noreferrer">Open your folder</a> : null}</div>
              {(project.needed ?? []).length === 0 ? (
                <p className="mu sm">Nothing needed from you right now.</p>
              ) : (
                (project.needed ?? []).map((item: any) => (
                  <div key={item.id} className="li">
                    <div className="grow">
                      <p style={{ fontWeight: 500 }}>{item.name}</p>
                    </div>
                    {item.status === 'Waiting' ? (
                      <button
                        type="button"
                        className="btn bk"
                        disabled={busy}
                        onClick={() => void markSent(item.id)}
                      >
                        Mark as done
                      </button>
                    ) : (
                      <Stage value={item.status} />
                    )}
                  </div>
                ))
              )}
            </section>

            <section className="card">
              <div className="fx sb" style={{ marginBottom: 10 }}>
                <h2>Next payment</h2>
                <Link href={`${CLIENT_BASE}/payments/`} className="mu sm">
                  See all
                </Link>
              </div>
              {nextDue ? (
                <div>
                  <p className="big n" style={{ marginTop: 0 }}>
                    {formatMoney(Number(nextDue.amount) - Number(nextDue.paid))}
                  </p>
                  <p className="mu sm" style={{ margin: '4px 0 12px' }}>
                    {nextDue.name}
                    {nextDue.due_on ? (
                      <>
                        {' '}
                        · Due <Day value={nextDue.due_on} variant="long" />
                      </>
                    ) : null}
                  </p>
                  <Link href={`${CLIENT_BASE}/payments/`} className="btn bk">
                    Open payments
                  </Link>
                </div>
              ) : (
                <p className="mu sm">All payments are up to date.</p>
              )}
            </section>
          </div>

          {(project.designs ?? []).length > 0 ? (
            <section className="card">
              <h2 style={{ marginBottom: 10 }}>Designs to check</h2>
              {(project.designs ?? []).map((d: any) => (
                <Link
                  key={d.id}
                  href={`${CLIENT_BASE}/design/${d.id}/`}
                  className="li"
                  style={{ width: '100%' }}
                >
                  <div className="grow">
                    <p style={{ fontWeight: 600 }}>
                      {d.name} v{d.revision}
                    </p>
                    <p className="mu sm">
                      Sent <Day value={d.sent_at} variant="long" />
                    </p>
                  </div>
                  <Stage value={d.status} />
                </Link>
              ))}
            </section>
          ) : null}

          <section className="card col" style={{ gap: 12 }}>
            <h2>Ask for a change</h2>
            <form onSubmit={submitAsk} className="fx" style={{ gap: 8 }}>
              <input
                className="inp grow"
                placeholder="Write what you would like changed..."
                value={askText}
                onChange={(e) => setAskText(e.target.value)}
              />
              <button
                type="submit"
                className="btn bk"
                disabled={busy || !askText.trim()}
              >
                Send request
              </button>
            </form>

            {(project.asks ?? []).map((a: any) => (
              <div key={a.id} className="li" style={{ alignItems: 'flex-start' }}>
                <div className="grow">
                  <p style={{ fontWeight: 500 }}>{a.body}</p>
                  {a.reply ? <p className="mu sm">{a.reply}</p> : null}
                  {a.status === 'Price sent' && a.price != null ? (
                    <div className="fx" style={{ gap: 8, marginTop: 8 }}>
                      <button
                        type="button"
                        className="btn bk"
                        disabled={busy}
                        onClick={() => void answerPrice(a.id, true)}
                      >
                        Yes, do it for {formatMoney(a.price)}
                      </button>
                      <button
                        type="button"
                        className="btn"
                        disabled={busy}
                        onClick={() => void answerPrice(a.id, false)}
                      >
                        No
                      </button>
                    </div>
                  ) : null}
                </div>
                <Stage value={a.status} />
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
