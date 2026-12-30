'use client';

import { useState } from 'react';
import { act, newId } from '@/lib/crm2/client';
import { SOURCES } from '../constants';
import {
  Drawer,
  ErrorBanner,
  Select,
  formatMoney,
  useToast,
} from '../ui';

interface OldPaymentRow {
  key: string;
  actionId: string;
  date: string;
  amount: string;
  method: 'UPI' | 'Bank transfer' | 'Card' | 'Cash' | 'Other';
  invoice: 'has' | 'later' | 'now';
  invoice_number: string;
}

export function OlderClientDrawer({
  open,
  onClose,
  onDone,
}: {
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const { show } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Client
  const [business, setBusiness] = useState('');
  const [person, setPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [since, setSince] = useState('');
  const [source, setSource] = useState<(typeof SOURCES)[number]>('Someone told us');

  // Step 2: Work
  const [workName, setWorkName] = useState('');
  const [workAmount, setWorkAmount] = useState('');

  // Step 3: Payments
  const [payments, setPayments] = useState<OldPaymentRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<any>(null);

  // Fixed idempotency IDs & saved IDs for resume on retry
  const [clientActionId] = useState(() => newId());
  const [dueActionId] = useState(() => newId());
  const [savedClientId, setSavedClientId] = useState<string | null>(null);
  const [savedDueId, setSavedDueId] = useState<string | null>(null);
  const [savedPayKeys, setSavedPayKeys] = useState<string[]>([]);

  const totalWork = Number(workAmount) || 0;
  const totalPaid = payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const overpaid = totalWork > 0 && totalPaid > totalWork;

  function addPaymentRow() {
    setPayments((prev) => [
      ...prev,
      {
        key: newId(),
        actionId: newId(),
        date: new Date().toISOString().slice(0, 10),
        amount: '',
        method: 'Bank transfer',
        invoice: 'has',
        invoice_number: '',
      },
    ]);
  }

  async function saveAll() {
    if (busy || overpaid) return;
    setBusy(true);
    setErr(null);

    let cid = savedClientId;
    if (!cid) {
      const r1 = await act(
        'client.add',
        {
          business: business.trim(),
          person: person.trim(),
          email: email.trim() || null,
          phone: phone.trim() || null,
          city: city.trim() || null,
          since: since || null,
          source,
          status: 'Past',
          sure: true,
        },
        clientActionId
      );
      if (!r1.ok) {
        setErr(r1);
        setBusy(false);
        return;
      }
      cid = r1.data?.id;
      setSavedClientId(cid);
    }

    let did = savedDueId;
    if (!did && workName.trim() && totalWork > 0 && cid) {
      const r2 = await act(
        'due.add',
        {
          client_id: cid,
          name: workName.trim(),
          amount: totalWork,
          due_on: since || null,
        },
        dueActionId
      );
      if (!r2.ok) {
        setErr(r2);
        setBusy(false);
        return;
      }
      did = r2.data?.id;
      setSavedDueId(did);
    }

    for (const p of payments) {
      if (savedPayKeys.includes(p.key)) continue;
      const amt = Number(p.amount);
      if (!amt || amt <= 0 || !cid) continue;
      const r3 = await act(
        'payment.record',
        {
          client_id: cid,
          amount: amt,
          received_on: p.date,
          method: p.method,
          invoice: p.invoice,
          invoice_number: p.invoice === 'has' ? p.invoice_number.trim() || null : null,
          send: p.invoice === 'now',
          sure: true,
          parts: did ? [{ due_id: did, amount: amt }] : [],
        },
        p.actionId
      );
      if (!r3.ok) {
        setErr(r3);
        setBusy(false);
        return;
      }
      setSavedPayKeys((prev) => [...prev, p.key]);
    }

    setBusy(false);
    show('Older client saved');
    onDone();
    onClose();
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Add an older client"
      subtitle={`Step ${step} of 3 · Nothing is sent to the client unless you choose`}
    >
      <ErrorBanner error={err} onDismiss={() => setErr(null)} />

      {step === 1 ? (
        <div className="col" style={{ gap: 12 }}>
          <div className="fld">
            <label htmlFor="oc-biz">Business name</label>
            <input
              id="oc-biz"
              className="inp"
              value={business}
              onChange={(e) => setBusiness(e.target.value)}
            />
          </div>
          <div className="fld">
            <label htmlFor="oc-per">Contact person</label>
            <input
              id="oc-per"
              className="inp"
              value={person}
              onChange={(e) => setPerson(e.target.value)}
            />
          </div>
          <div className="a b" style={{ marginBottom: 0 }}>
            <div className="fld">
              <label htmlFor="oc-em">Email</label>
              <input
                id="oc-em"
                type="email"
                className="inp"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="fld">
              <label htmlFor="oc-ph">Phone</label>
              <input
                id="oc-ph"
                className="inp"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
          <div className="a b" style={{ marginBottom: 0 }}>
            <div className="fld">
              <label htmlFor="oc-city">City</label>
              <input
                id="oc-city"
                className="inp"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
            <div className="fld">
              <label htmlFor="oc-since">Started on</label>
              <input
                id="oc-since"
                type="date"
                className="inp"
                value={since}
                onChange={(e) => setSince(e.target.value)}
              />
            </div>
          </div>
          <div className="fld">
            <label htmlFor="oc-src">Source</label>
            <Select
              id="oc-src"
              className="sel"
              value={source}
              onChange={(e) => setSource(e.target.value as any)}
            >
              {SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>
          <div className="fx" style={{ justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn bk"
              disabled={!business.trim() || !person.trim()}
              onClick={() => setStep(2)}
            >
              Next
            </button>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="col" style={{ gap: 12 }}>
          <div className="fld">
            <label htmlFor="oc-wn">Work done</label>
            <input
              id="oc-wn"
              className="inp"
              placeholder="e.g. Shopify store build"
              value={workName}
              onChange={(e) => setWorkName(e.target.value)}
            />
          </div>
          <div className="fld">
            <label htmlFor="oc-wa">Total amount (₹)</label>
            <input
              id="oc-wa"
              type="number"
              className="inp"
              value={workAmount}
              onChange={(e) => setWorkAmount(e.target.value)}
            />
          </div>
          <div className="fx sb">
            <button type="button" className="btn" onClick={() => setStep(1)}>
              Back
            </button>
            <button type="button" className="btn bk" onClick={() => setStep(3)}>
              Next
            </button>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="col" style={{ gap: 12 }}>
          <div className="fx sb">
            <p className="mu sm">
              Work total: <strong className="n">{formatMoney(totalWork)}</strong> · Paid:{' '}
              <strong className="n">{formatMoney(totalPaid)}</strong>
            </p>
            <button type="button" className="btn" onClick={addPaymentRow}>
              + Add payment
            </button>
          </div>

          {overpaid ? (
            <div className="errbar" role="alert">
              <span>Payments are more than the work amount.</span>
            </div>
          ) : null}

          {payments.map((p, idx) => (
            <div key={p.key} className="card col" style={{ gap: 8, padding: 12 }}>
              <div className="a b" style={{ marginBottom: 0 }}>
                <input
                  type="date"
                  className="inp"
                  aria-label={`Payment ${idx + 1} date`}
                  value={p.date}
                  onChange={(e) =>
                    setPayments((prev) =>
                      prev.map((x) => (x.key === p.key ? { ...x, date: e.target.value } : x))
                    )
                  }
                />
                <input
                  type="number"
                  className="inp"
                  placeholder="Amount"
                  aria-label={`Payment ${idx + 1} amount`}
                  value={p.amount}
                  onChange={(e) =>
                    setPayments((prev) =>
                      prev.map((x) => (x.key === p.key ? { ...x, amount: e.target.value } : x))
                    )
                  }
                />
              </div>
              <div className="a b" style={{ marginBottom: 0 }}>
                <Select
                  className="sel"
                  value={p.method}
                  onChange={(e) =>
                    setPayments((prev) =>
                      prev.map((x) =>
                        x.key === p.key ? { ...x, method: e.target.value as any } : x
                      )
                    )
                  }
                >
                  <option value="Bank transfer">Bank transfer</option>
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Cash">Cash</option>
                  <option value="Other">Other</option>
                </Select>
                <Select
                  className="sel"
                  value={p.invoice}
                  onChange={(e) =>
                    setPayments((prev) =>
                      prev.map((x) =>
                        x.key === p.key ? { ...x, invoice: e.target.value as any } : x
                      )
                    )
                  }
                >
                  <option value="has">Already has an invoice</option>
                  <option value="later">Make an invoice, do not send</option>
                  <option value="now">Make and send</option>
                </Select>
              </div>
              {p.invoice === 'has' ? (
                <input
                  className="inp"
                  placeholder="Invoice number (optional)"
                  value={p.invoice_number}
                  onChange={(e) =>
                    setPayments((prev) =>
                      prev.map((x) =>
                        x.key === p.key ? { ...x, invoice_number: e.target.value } : x
                      )
                    )
                  }
                />
              ) : null}
            </div>
          ))}

          <div className="fx sb">
            <button type="button" className="btn" onClick={() => setStep(2)}>
              Back
            </button>
            <button
              type="button"
              className="btn bk"
              disabled={busy || overpaid}
              onClick={saveAll}
            >
              {busy ? 'Saving...' : 'Save client'}
            </button>
          </div>
        </div>
      ) : null}
    </Drawer>
  );
}
