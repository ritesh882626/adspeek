'use client';

import { useEffect, useMemo, useState } from 'react';
import { act, newId } from '@/lib/crm2/client';
import {
  Day,
  Drawer,
  ErrorBanner,
  Select,
  formatMoney,
  useList,
  useToast,
} from '../ui';

export function RecordPaymentDrawer({
  open,
  initialClientId,
  initialDueId,
  onClose,
  onSaved,
}: {
  open: boolean;
  initialClientId?: string | null;
  initialDueId?: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { show } = useToast();
  const [clientId, setClientId] = useState(initialClientId || '');
  const { data: form, refresh: refreshForm } = useList<any>(
    'payments.form',
    open ? (clientId ? { client: clientId } : {}) : undefined,
    open ? undefined : { clients: [], dues: [], advances: [] }
  );

  const clients: any[] = form?.clients ?? [];
  const dues: any[] = form?.dues ?? [];
  const advances: any[] = form?.advances ?? [];

  const [amount, setAmount] = useState('');
  const [receivedOn, setReceivedOn] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [method, setMethod] = useState<
    'UPI' | 'Bank transfer' | 'Card' | 'Cash' | 'Other'
  >('UPI');
  const [reference, setReference] = useState('');
  const [invoice, setInvoice] = useState<'now' | 'later' | 'has'>('now');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [split, setSplit] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<any>(null);
  const [confirmTwice, setConfirmTwice] = useState(false);
  const [actionId, setActionId] = useState(() => newId());

  useEffect(() => {
    if (open) {
      setClientId(initialClientId || '');
      setErr(null);
      setConfirmTwice(false);
      setActionId(newId());
    }
  }, [open, initialClientId]);

  useEffect(() => {
    if (!open || dues.length === 0) return;
    const targetDue =
      (initialDueId && dues.find((d) => d.id === initialDueId)) || dues[0];
    if (targetDue) {
      const left = Number(targetDue.left ?? targetDue.amount);
      setAmount(String(left));
      setSplit({ [targetDue.id]: String(left) });
    }
  }, [open, dues, initialDueId]);

  const selectedClient = useMemo(
    () => clients.find((c) => c.id === clientId),
    [clients, clientId]
  );
  const hasEmail = !!selectedClient?.email;

  useEffect(() => {
    if (selectedClient && !selectedClient.email && invoice === 'now') {
      setInvoice('later');
    }
  }, [selectedClient, invoice]);

  function autoAllocate(totalStr: string) {
    setAmount(totalStr);
    let rem = Number(totalStr) || 0;
    const next: Record<string, string> = {};
    for (const d of dues) {
      if (rem <= 0) break;
      const take = Math.min(rem, Number(d.left ?? d.amount));
      if (take > 0) {
        next[d.id] = String(take);
        rem -= take;
      }
    }
    setSplit(next);
  }

  const numAmount = Number(amount) || 0;
  const allocated = Object.values(split).reduce((s, v) => s + (Number(v) || 0), 0);
  const advanceAmt = Math.max(0, numAmount - allocated);

  const firstShort = dues.find((d) => {
    const partAmt = Number(split[d.id] || 0);
    return partAmt > 0 && partAmt < Number(d.left ?? d.amount);
  });

  async function save(sure = false) {
    if (saving || !clientId || numAmount <= 0) return;
    setSaving(true);
    setErr(null);

    const parts = Object.entries(split)
      .map(([due_id, v]) => ({ due_id, amount: Number(v) || 0 }))
      .filter((p) => p.amount > 0);

    const res = await act(
      'payment.record',
      {
        client_id: clientId,
        amount: numAmount,
        received_on: receivedOn,
        method,
        reference: reference.trim() || null,
        invoice,
        invoice_number: invoice === 'has' ? invoiceNumber.trim() || null : null,
        send: invoice === 'now' && hasEmail,
        sure,
        parts,
      },
      actionId
    );
    setSaving(false);

    if (!res.ok) {
      if (res.code === 'MAYBE_TWICE') {
        setConfirmTwice(true);
        setErr(res);
        return;
      }
      setErr(res);
      return;
    }

    const inv = res.data?.invoice ? ` Invoice ${res.data.invoice}` : '';
    show(
      `${formatMoney(numAmount)} from ${selectedClient?.business || 'client'} is saved.${inv}`
    );
    onSaved();
    onClose();
  }

  async function useAdvance(adv: any) {
    if (!dues[0] || saving) return;
    const take = Math.min(Number(adv.advance), Number(dues[0].left));
    setSaving(true);
    const res = await act(
      'payment.useAdvance',
      { receipt_id: adv.id, due_id: dues[0].id, amount: take },
      newId()
    );
    setSaving(false);
    if (res.ok) {
      show(`Applied ${formatMoney(take)} advance`);
      await refreshForm();
      onSaved();
    } else {
      setErr(res);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Record a payment"
      footer={
        <>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn bk"
            disabled={saving || !clientId || numAmount <= 0}
            onClick={() => void save(confirmTwice)}
          >
            {saving ? 'Saving...' : confirmTwice ? 'Yes, save payment' : 'Save payment'}
          </button>
        </>
      }
    >
      <ErrorBanner error={err} onDismiss={() => setErr(null)} />

      <div className="col" style={{ gap: 12 }}>
        <div className="fld">
          <label htmlFor="rp-client">Client</label>
          <Select
            id="rp-client"
            className="sel"
            value={clientId}
            onChange={(e) => {
              setClientId(e.target.value);
              setSplit({});
              setAmount('');
            }}
          >
            <option value="">Choose a client...</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.business}
              </option>
            ))}
          </Select>
        </div>

        {advances.length > 0 && dues.length > 0 ? (
          <div className="card" style={{ background: '#FFE9BF', padding: 12 }}>
            {advances.map((a) => (
              <div key={a.id} className="fx sb">
                <span className="sm">
                  {formatMoney(a.advance)} is waiting from{' '}
                  <Day value={a.received_on} variant="long" />. Use it?
                </span>
                <button
                  type="button"
                  className="btn bk"
                  disabled={saving}
                  onClick={() => void useAdvance(a)}
                >
                  Use advance
                </button>
              </div>
            ))}
          </div>
        ) : null}

        <div className="a b" style={{ marginBottom: 0 }}>
          <div className="fld">
            <label htmlFor="rp-amt">Amount (₹)</label>
            <input
              id="rp-amt"
              type="number"
              className="inp"
              value={amount}
              onChange={(e) => autoAllocate(e.target.value)}
            />
          </div>
          <div className="fld">
            <label htmlFor="rp-date">Day received</label>
            <input
              id="rp-date"
              type="date"
              className="inp"
              value={receivedOn}
              onChange={(e) => setReceivedOn(e.target.value)}
            />
          </div>
        </div>

        <div className="a b" style={{ marginBottom: 0 }}>
          <div className="fld">
            <label htmlFor="rp-how">How they paid</label>
            <Select
              id="rp-how"
              className="sel"
              value={method}
              onChange={(e) => setMethod(e.target.value as any)}
            >
              <option value="UPI">UPI</option>
              <option value="Bank transfer">Bank transfer</option>
              <option value="Card">Card</option>
              <option value="Cash">Cash</option>
              <option value="Other">Other</option>
            </Select>
          </div>
          <div className="fld">
            <label htmlFor="rp-ref">Reference</label>
            <input
              id="rp-ref"
              className="inp"
              placeholder="UTR / ref..."
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
          </div>
        </div>

        {dues.length > 0 ? (
          <section className="card" style={{ padding: 12 }}>
            <h2 style={{ marginBottom: 8 }}>Which part(s)</h2>
            {dues.map((d) => (
              <div key={d.id} className="li">
                <div className="grow">
                  <p style={{ fontWeight: 500 }}>{d.name}</p>
                  <p className="mu sm">Left: {formatMoney(d.left)}</p>
                </div>
                <input
                  type="number"
                  className="inp"
                  style={{ width: 110 }}
                  aria-label={`Amount for ${d.name}`}
                  value={split[d.id] || ''}
                  onChange={(e) =>
                    setSplit((prev) => ({ ...prev, [d.id]: e.target.value }))
                  }
                />
              </div>
            ))}
            {firstShort ? (
              <p className="sm" style={{ color: '#6B4200', marginTop: 8 }}>
                {formatMoney(
                  Number(firstShort.left) - Number(split[firstShort.id] || 0)
                )}{' '}
                will still be left. The work stays stopped.
              </p>
            ) : null}
            {advanceAmt > 0 ? (
              <p className="sm" style={{ color: '#14532D', marginTop: 8 }}>
                {formatMoney(advanceAmt)} is kept as an advance.
              </p>
            ) : null}
          </section>
        ) : null}

        <div className="fld">
          <label htmlFor="rp-inv">Invoice</label>
          <Select
            id="rp-inv"
            className="sel"
            value={invoice}
            onChange={(e) => setInvoice(e.target.value as any)}
          >
            <option value="now" disabled={!hasEmail}>
              Make and send now{!hasEmail ? ' (no email on client)' : ''}
            </option>
            <option value="later">Make it later</option>
            <option value="has">Already has an invoice</option>
          </Select>
        </div>

        {invoice === 'has' ? (
          <div className="fld">
            <label htmlFor="rp-invno">Invoice number</label>
            <input
              id="rp-invno"
              className="inp"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
            />
          </div>
        ) : null}
      </div>
    </Drawer>
  );
}
