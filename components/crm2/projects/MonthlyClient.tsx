'use client';

import { BASE } from '@/lib/crm2/env';
import { useCrm2Me } from '../Frame';
import {
  Avatar,
  Day,
  Empty,
  ErrorBanner,
  Select,
  Stage,
  formatMoney,
  useList,
  useSave,
  useToast,
} from '../ui';
import { ProjectsTabs } from './ProjectsTabs';

const STEPS = [
  { key: 'planned', label: 'Planned' },
  { key: 'running', label: 'Running' },
  { key: 'checked', label: 'Checked' },
  { key: 'report_sent', label: 'Report sent' },
] as const;

export default function MonthlyClient({
  initial,
  team,
}: {
  initial: any[];
  team: any[];
}) {
  const { me } = useCrm2Me();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const { data, refresh } = useList<any[]>('projects.monthly', {}, initial);

  const plans = data ?? initial ?? [];
  const isOwner = me.roles[0] === 'super_admin';
  const showMoney = me.access.money.see !== 'none';

  async function toggleStep(m: any, field: (typeof STEPS)[number]['key']) {
    if (!m || m.paused) return;
    const res = await run('month.edit', {
      id: m.id,
      version: Number(m.version),
      set: {
        [field]: !m[field],
      },
    });
    if (res.ok) {
      show('Updated');
      await refresh();
    }
  }

  async function toggleStop(plan: any, stop: boolean) {
    const res = await run('plan.edit', {
      id: plan.plan_id,
      stop,
    });
    if (res.ok) {
      show(stop ? 'Will stop after this month' : 'Plan kept active');
      await refresh();
    }
  }

  async function changeLead(plan: any, leadId: string) {
    const res = await run('plan.edit', {
      id: plan.plan_id,
      lead_id: leadId || null,
    });
    if (res.ok) {
      show('Lead updated');
      await refresh();
    }
  }

  return (
    <div>
      <ErrorBanner error={error} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Monthly work</h1>
          <p className="mu sm n">{plans.length} active plans</p>
        </div>
      </div>

      <div style={{ marginBottom: 14 }}>
        <ProjectsTabs />
      </div>

      {plans.length === 0 ? (
        <div className="card">
          <Empty title="No monthly plans running" />
        </div>
      ) : (
        <div className="col" style={{ gap: 12 }}>
          {plans.map((p) => {
            const mo = p.month;
            const unpaid = !!mo?.paused;
            return (
              <section key={p.plan_id} className="card col" style={{ gap: 12 }}>
                <div className="fx sb">
                  <div className="fx nw" style={{ gap: 10 }}>
                    <Avatar name={p.business} />
                    <div>
                      <p style={{ fontWeight: 600 }}>{p.business}</p>
                      <p className="mu sm">
                        {p.name}
                        {showMoney && p.amount != null
                          ? ` · ${formatMoney(p.amount)}/mo`
                          : ''}
                        {p.stops_after ? (
                          <>
                            {' '}
                            · Stops after <Day value={p.stops_after} variant="long" />
                          </>
                        ) : null}
                      </p>
                    </div>
                  </div>

                  <div className="fx" style={{ gap: 8 }}>
                    {unpaid ? <Stage value="Waiting for payment" tone="wait" /> : null}
                    {isOwner ? (
                      <>
                        <Select
                          className="sel"
                          style={{ width: 140, minHeight: 30 }}
                          aria-label={`Lead for ${p.business}`}
                          value={p.lead_id || ''}
                          onChange={(e) => void changeLead(p, e.target.value)}
                        >
                          <option value="">No lead</option>
                          {team.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </Select>
                        {p.stops_after ? (
                          <button
                            type="button"
                            className="btn"
                            disabled={saving}
                            onClick={() => void toggleStop(p, false)}
                          >
                            Undo stop
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn"
                            disabled={saving}
                            onClick={() => void toggleStop(p, true)}
                          >
                            Stop after this month
                          </button>
                        )}
                      </>
                    ) : null}
                  </div>
                </div>

                {mo ? (
                  <div className="fx" style={{ gap: 8 }}>
                    <span className={`chip${unpaid ? ' wait' : ' good'}`}>
                      1. {unpaid ? 'Waiting for payment' : 'Invoice paid'}
                    </span>
                    {STEPS.map((st, idx) => {
                      const on = !!mo[st.key];
                      return (
                        <button
                          key={st.key}
                          type="button"
                          className={`btn${on ? ' lm' : ''}`}
                          disabled={saving || unpaid}
                          onClick={() => void toggleStep(mo, st.key)}
                        >
                          {idx + 2}. {st.label}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
