'use client';

import { useState } from 'react';
import { roleLabel } from '../Frame';
import {
  Avatar,
  Day,
  Drawer,
  ErrorBanner,
  Select,
  Stage,
  useList,
  useSave,
  useToast,
} from '../ui';
import { SettingsTabs } from './SettingsTabs';

export default function TeamClient({ initial }: { initial: any }) {
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const { data, refresh } = useList<any>('settings.team', {}, initial);

  const people: any[] = data?.people ?? initial?.people ?? [];
  const roles: { key: string; name: string }[] = data?.roles ?? initial?.roles ?? [];

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pickedRoles, setPickedRoles] = useState<string[]>(['sales']);
  const [removeTarget, setRemoveTarget] = useState<any | null>(null);
  const [giveTo, setGiveTo] = useState('');

  const activeOthers = people.filter(
    (p) => p.status !== 'Off' && p.id !== removeTarget?.id
  );

  function openNew() {
    setEditId(null);
    setName('');
    setEmail('');
    setPickedRoles(['sales']);
    setDrawerOpen(true);
  }

  function openEdit(p: any) {
    setEditId(p.id);
    setName(p.name);
    setEmail(p.email);
    setPickedRoles(Array.isArray(p.roles) ? p.roles : []);
    setDrawerOpen(true);
  }

  function toggleRole(k: string) {
    setPickedRoles((prev) =>
      prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]
    );
  }

  async function saveMember(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || pickedRoles.length === 0) return;
    const res = await run('team.save', {
      ...(editId ? { id: editId } : {}),
      name: name.trim(),
      email: email.trim(),
      roles: pickedRoles as any,
    });
    if (res.ok) {
      setDrawerOpen(false);
      show(editId ? 'Person updated' : 'Person added');
      await refresh();
    }
  }

  async function confirmRemove(e: React.FormEvent) {
    e.preventDefault();
    if (!removeTarget || !giveTo) return;
    const res = await run('team.remove', {
      id: removeTarget.id,
      give_to: giveTo,
    });
    if (res.ok) {
      setRemoveTarget(null);
      show(`${removeTarget.name} removed`);
      await refresh();
    }
  }

  return (
    <div>
      <ErrorBanner error={error} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Team</h1>
          <p className="mu sm">They sign in with this Google email.</p>
        </div>
        <button type="button" className="btn bk" onClick={openNew}>
          + Add person
        </button>
      </div>

      <div style={{ marginBottom: 14 }}>
        <SettingsTabs />
      </div>

      <section className="card" style={{ padding: 0 }}>
        {people.map((p) => (
          <div key={p.id} className="li" style={{ padding: '12px 16px' }}>
            <Avatar name={p.name} />
            <div className="grow">
              <p style={{ fontWeight: 600 }}>
                {p.name}{' '}
                {p.status === 'Off' ? <Stage value="Off" tone="late" /> : null}
              </p>
              <p className="mu sm">
                {p.email}
                {p.last_seen_at ? (
                  <>
                    {' '}
                    · Last seen <Day value={p.last_seen_at} variant="long" />
                  </>
                ) : null}
              </p>
            </div>
            <div className="fx" style={{ gap: 6 }}>
              {(p.roles ?? []).map((r: string) => (
                <span key={r} className="chip">
                  {roleLabel(r)}
                </span>
              ))}
              {p.status !== 'Off' ? (
                <>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => openEdit(p)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setRemoveTarget(p);
                      setGiveTo(
                        people.find((x) => x.status !== 'Off' && x.id !== p.id)?.id || ''
                      );
                    }}
                  >
                    Remove
                  </button>
                </>
              ) : null}
            </div>
          </div>
        ))}
      </section>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editId ? 'Edit team member' : 'Add team member'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setDrawerOpen(false)}>
              Cancel
            </button>
            <button
              type="submit"
              form="c2-team-form"
              className="btn bk"
              disabled={saving || !name.trim() || !email.trim() || pickedRoles.length === 0}
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </>
        }
      >
        <form id="c2-team-form" onSubmit={saveMember} className="col" style={{ gap: 12 }}>
          <div className="fld">
            <label htmlFor="tm-name">Full name</label>
            <input
              id="tm-name"
              className="inp"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="fld">
            <label htmlFor="tm-email">
              Google email {editId ? '(cannot be changed)' : ''}
            </label>
            <input
              id="tm-email"
              type="email"
              className="inp"
              required
              disabled={!!editId}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="fld">
            <label>Roles</label>
            <div className="col" style={{ gap: 6 }}>
              {roles.map((r) => (
                <label key={r.key} className="fx" style={{ gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={pickedRoles.includes(r.key)}
                    onChange={() => toggleRole(r.key)}
                  />
                  <span>{r.name}</span>
                </label>
              ))}
            </div>
          </div>
        </form>
      </Drawer>

      <Drawer
        open={!!removeTarget}
        onClose={() => setRemoveTarget(null)}
        title={`Remove ${removeTarget?.name || ''}`}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setRemoveTarget(null)}>
              Cancel
            </button>
            <button
              type="submit"
              form="c2-rm-form"
              className="btn bk"
              disabled={saving || !giveTo}
            >
              Remove person
            </button>
          </>
        }
      >
        <form id="c2-rm-form" onSubmit={confirmRemove} className="col" style={{ gap: 12 }}>
          <p className="sm">
            Choose who takes over their leads, projects and tasks before removing access.
          </p>
          <div className="fld">
            <label htmlFor="tm-give">Hand work over to</label>
            <Select
              id="tm-give"
              className="sel"
              value={giveTo}
              onChange={(e) => setGiveTo(e.target.value)}
            >
              {activeOthers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
          </div>
        </form>
      </Drawer>
    </div>
  );
}
