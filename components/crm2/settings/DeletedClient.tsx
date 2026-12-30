'use client';

import { Day, Empty, ErrorBanner, useList, useSave, useToast } from '../ui';
import { SettingsTabs } from './SettingsTabs';

export default function DeletedClient({ initial }: { initial: any[] }) {
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const { data, refresh } = useList<any[]>('settings.deleted', {}, initial);

  const rows = data ?? initial ?? [];

  async function bringBack(r: any) {
    const res = await run('row.bringBack', { table: r.tbl, id: r.id });
    if (res.ok) {
      show(`${r.name} brought back`);
      await refresh();
    }
  }

  return (
    <div>
      <ErrorBanner error={error} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Deleted items</h1>
          <p className="mu sm">Kept for 30 days before permanent removal</p>
        </div>
      </div>

      <div style={{ marginBottom: 14 }}>
        <SettingsTabs />
      </div>

      <section className="card" style={{ padding: '4px 16px' }}>
        {rows.length === 0 ? (
          <Empty title="Nothing in the bin" />
        ) : (
          rows.map((r) => (
            <div key={`${r.tbl}-${r.id}`} className="li">
              <div className="grow">
                <p style={{ fontWeight: 600 }}>{r.name}</p>
                <p className="mu sm">
                  {r.tbl} · Deleted by {r.who || 'Team'} on{' '}
                  <Day value={r.deleted_at} variant="long" />
                </p>
              </div>
              <button
                type="button"
                className="btn"
                disabled={saving}
                onClick={() => void bringBack(r)}
              >
                Bring back
              </button>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
