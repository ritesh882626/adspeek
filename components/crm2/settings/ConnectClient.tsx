'use client';

import { useState } from 'react';
import { Day, ErrorBanner, Stage, useAsk, useList, useSave, useToast } from '../ui';
import { SettingsTabs } from './SettingsTabs';

export default function ConnectClient({ initial }: { initial: any }) {
  const { show } = useToast(); const ask = useAsk();
  const { run, saving, error, clearError } = useSave();
  const { data, refresh } = useList<any>('settings.connect', {}, initial);
  const [key, setKey] = useState('');
  const url = `${data?.site ?? ''}/api/crm2/lead/`;
  const copy = async (t: string) => { try { await navigator.clipboard.writeText(t); show('Copied'); } catch { show('Select the text and copy it', 'err'); } };
  async function make() {
    if (data?.on && !(await ask({ title: 'Make a new key?', hint: 'The old key stops at once. Tools that use it need the new one.', type: 'none', ok: 'Make a new key' }))) return;
    const r = await run('leadKey.new', { sure: true }); if (r.ok) { setKey(r.data.key); await refresh(); }
  }
  async function off() {
    if (!(await ask({ title: 'Turn this off?', hint: 'Other tools cannot send leads any more. Your own website forms still work.', type: 'none', ok: 'Turn off' }))) return;
    const r = await run('leadKey.off', { sure: true }); if (r.ok) { setKey(''); show('Turned off'); await refresh(); }
  }
  return (
    <div>
      <ErrorBanner error={error} onDismiss={clearError} />
      <div style={{ marginBottom: 14 }}><h1>Connect</h1><p className="mu sm">Leads come in by themselves. No one has to type them.</p></div>
      <div style={{ marginBottom: 14 }}><SettingsTabs /></div>
      <div className="a" style={{ alignItems: 'flex-start' }}>
        <div className="col" style={{ gap: 12 }}>
          <section className="card">
            <div className="fx sb"><h2>Your website forms</h2><Stage value="On" tone="good" /></div>
            <p className="mu" style={{ marginTop: 6 }}>Every form on adspeek.in makes a lead here. The person who calls leads gets an email. If the same person writes twice, it is added to the same lead.</p>
          </section>
          <section className="card col" style={{ gap: 10 }}>
            <div className="fx sb"><h2>Other tools</h2><Stage value={data?.on ? 'On' : 'Off'} tone={data?.on ? 'good' : ''} /></div>
            <p className="mu">For Meta lead ads, n8n, Zapier or a landing page. They send the lead to this address with a secret key.</p>
            <div className="fld"><label>Address</label><div className="fx nw" style={{ gap: 6 }}><code className="inp grow" style={{ overflowX: 'auto', whiteSpace: 'nowrap' }}>{url}</code><button type="button" className="btn" onClick={() => void copy(url)}>Copy</button></div></div>
            {key ? (
              <div className="fld"><label>Secret key. You see it only now, so copy it</label><div className="fx nw" style={{ gap: 6 }}><code className="inp grow" style={{ overflowX: 'auto', whiteSpace: 'nowrap', background: '#FFE9BF' }}>{key}</code><button type="button" className="btn bk" onClick={() => void copy(key)}>Copy</button></div></div>
            ) : null}
            <div className="fx" style={{ gap: 6 }}><button type="button" className="btn bk" disabled={saving} onClick={() => void make()}>{data?.on ? 'Make a new key' : 'Turn on and make a key'}</button>{data?.on ? <button type="button" className="btn" disabled={saving} onClick={() => void off()}>Turn off</button> : null}</div>
            <details><summary className="mu sm" style={{ cursor: 'pointer' }}>For the person who sets it up</summary>
              <p className="mu sm" style={{ margin: '8px 0' }}>POST with JSON. Header <code>x-lead-key</code> holds the key. An email or a phone is needed, the rest can be empty.</p>
              <pre className="sm" style={{ background: '#FFFFFF', padding: 16, borderRadius: 16, overflowX: 'auto' }}>{'{\n  "name": "", "email": "", "phone": "",\n  "company": "", "website": "", "city": "", "country": "",\n  "source": "Meta ads", "campaign": "",\n  "needs": "", "budget": "", "note": ""\n}'}</pre></details>
          </section>
        </div>
        <section className="card">
          <h2 style={{ marginBottom: 8 }}>Came in by itself, last 30 days</h2>
          {(data?.came ?? []).length ? data.came.map((c: any) => <div key={c.source} className="li"><div className="grow"><p style={{ fontWeight: 600 }}>{c.source}</p><p className="mu sm">Last one <Day value={c.last} variant="long" /></p></div><span className="n" style={{ fontWeight: 600 }}>{c.n}</span></div>) : <p className="mu sm">Nothing yet.</p>}
        </section>
      </div>
    </div>
  );
}
