'use client';

import { Stage } from '../ui';
import { SettingsTabs } from './SettingsTabs';

const AREAS = [
  { key: 'leads', label: 'Leads' },
  { key: 'quotes', label: 'Quotes' },
  { key: 'clients', label: 'Clients' },
  { key: 'projects', label: 'Projects' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'money', label: 'Payments' },
  { key: 'expenses', label: 'Expenses' },
  { key: 'team', label: 'Settings & team' },
];

function word(see: string, edit: string): { text: string; tone: 'good' | 'wait' | '' } {
  if (see === 'none') return { text: 'Hidden', tone: '' };
  if (edit === 'all') return { text: 'See all, edit all', tone: 'good' };
  if (edit === 'own') return { text: 'See all, edit own', tone: 'wait' };
  if (see === 'own') return { text: 'See own only', tone: 'wait' };
  return { text: 'Read only', tone: '' };
}

export default function AccessClient({ initial }: { initial: any }) {
  const roles: { key: string; name: string }[] = initial?.roles ?? [];
  const access: { role: string; area: string; see: string; edit: string }[] =
    initial?.access ?? [];

  return (
    <div>
      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Access by role</h1>
          <p className="mu sm">What each role can see and change (read only)</p>
        </div>
      </div>

      <div style={{ marginBottom: 14 }}>
        <SettingsTabs />
      </div>

      <section className="card" style={{ padding: 0 }}>
        <div className="scr">
          <table className="tb">
            <thead>
              <tr>
                <th scope="col">Area</th>
                {roles.map((r) => (
                  <th key={r.key} scope="col">
                    {r.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {AREAS.map((a) => (
                <tr key={a.key}>
                  <td style={{ fontWeight: 600 }}>{a.label}</td>
                  {roles.map((r) => {
                    const row = access.find(
                      (x) => x.role === r.key && x.area === a.key
                    );
                    const w = word(row?.see || 'none', row?.edit || 'none');
                    return (
                      <td key={r.key}>
                        <Stage value={w.text} tone={w.tone} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
