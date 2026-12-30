'use client';

import { Day, formatMoney } from '../ui';

export default function InvoicePrintClient({
  invoiceNumber,
  receipt,
  client,
  backHref,
}: {
  invoiceNumber: string;
  receipt: any | null;
  client: any | null;
  backHref: string;
}) {
  if (!receipt) {
    return (
      <div className="card" style={{ padding: 24, maxWidth: 640, margin: '24px auto' }}>
        <h1>Invoice not found</h1>
        <p className="mu" style={{ marginTop: 6 }}>
          Could not find invoice {invoiceNumber}.
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 740, margin: '0 auto' }}>
      <style>{`
        @media print {
          .c2 .side, .c2 .top, .c2 .bn, .c2-no-print { display: none !important; }
          .c2 .sh { display: block !important; }
          .c2 .main { padding: 0 !important; }
          .c2 { background: #FFF !important; }
        }
      `}</style>

      <div className="fx sb c2-no-print" style={{ marginBottom: 14 }}>
        <a href={backHref} className="btn">
          ← Back
        </a>
        <button
          type="button"
          className="btn bk"
          onClick={() => window.print()}
        >
          Print or save as PDF
        </button>
      </div>

      <article
        className="card"
        style={{ background: '#FFFFFF', padding: '32px 28px', borderRadius: 12 }}
      >
        <div className="fx sb" style={{ alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <p className="logo" style={{ padding: 0, fontSize: 22 }}>
              adspeek
            </p>
            <p className="mu sm" style={{ marginTop: 4 }}>
              Sector 22, Gurugram, Haryana
              <br />
              work@adspeek.in
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h1 style={{ fontSize: 20 }}>Invoice {invoiceNumber}</h1>
            <p className="mu sm" style={{ marginTop: 4 }}>
              Paid on <Day value={receipt.received_on} variant="full" />
            </p>
            <span className="chip good" style={{ marginTop: 8 }}>
              Paid
            </span>
          </div>
        </div>

        <div
          style={{
            padding: '14px 0',
            borderTop: '1px solid #ECEEF1',
            borderBottom: '1px solid #ECEEF1',
            marginBottom: 20,
          }}
        >
          <p className="mu sm" style={{ marginBottom: 4 }}>
            Billed to
          </p>
          <p style={{ fontWeight: 600, fontSize: 15 }}>
            {client?.business || receipt.business}
          </p>
          {client?.person ? <p className="sm">{client.person}</p> : null}
          {client?.address ? <p className="mu sm">{client.address}</p> : null}
          {client?.gstin ? (
            <p className="mu sm n">GSTIN: {client.gstin}</p>
          ) : null}
        </div>

        <table className="tb n" style={{ marginBottom: 20 }}>
          <thead>
            <tr>
              <th scope="col">Description</th>
              <th scope="col" className="rt">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{receipt.for || 'Digital & store services'}</td>
              <td className="rt" style={{ fontWeight: 600 }}>
                {formatMoney(receipt.amount)}
              </td>
            </tr>
          </tbody>
        </table>

        <div className="fx sb" style={{ fontSize: 18, fontWeight: 600 }}>
          <span>Total paid</span>
          <span className="n">{formatMoney(receipt.amount)}</span>
        </div>
      </article>
    </div>
  );
}
