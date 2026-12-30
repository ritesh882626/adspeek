'use client';

import Link from 'next/link';
import { InvoicePaper, SaveButton } from '../docs/Papers';

export default function InvoicePrintClient({ invoiceNumber, paper, backHref }: { invoiceNumber: string; paper: any | null; backHref: string }) {
  if (!paper) {
    return (
      <div className="card" style={{ padding: 24, maxWidth: 640, margin: '24px auto' }}>
        <h1>Invoice not found</h1>
        <p className="mu" style={{ marginTop: 6 }}>Could not find invoice {invoiceNumber}.</p>
      </div>
    );
  }
  return (
    <div>
      <div className="fx sb pp-bar noprint">
        <Link href={backHref} className="btn">← Back</Link>
        <SaveButton main name={`Invoice ${invoiceNumber}`} />
      </div>
      <InvoicePaper d={paper} />
    </div>
  );
}
