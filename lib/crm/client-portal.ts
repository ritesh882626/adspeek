import type { CrmClient, CrmPayment, CrmProject, CrmQuote } from './data/types';

export interface SafeClientPortalPayload {
  business: string;
  contactName: string;
  canApprove: boolean;
  uploadFolder: string;
  fromFolder: string;
  projects: Array<{
    quoteNo: string;
    stage: string;
    launchDate: string;
    doingNow: string;
    paused: boolean;
    waitingOn: string;
    todo: Array<{ no: string; item: string; askedOn: string; status: string }>;
    waitingDesign: { version: number; link: string; sentOn: string } | null;
    requests: Array<{ id: string; date: string; text: string; status: string }>;
  }>;
  payments: Array<{
    paymentId: string;
    quoteNo: string;
    payment: string;
    amount: number;
    received: number;
    balance: number;
    dueWhen: string;
    status: string;
    invoiceNo: string;
  }>;
  contacts: Array<{ name: string; email: string; mainApprover: boolean }>;
}

/**
 * Explicit allowlist mapper: internalNotes, discountNote, costs, and other
 * clients' records are never included.
 */
/** Our internal next step, said the way a client would understand it. */
const CLIENT_WORDS: Record<string, string> = {
  'Client sends the content': 'We are waiting for your content. Add your files to the upload folder.',
  'Client uploads info to the Drive folder': 'We are waiting for your content. Add your files to the upload folder.',
  'Prepare the design': 'We are preparing your design.',
  'Client approves the design': 'Your design is ready. Please look at it and approve it.',
  'Make the changes': 'We are making the changes you asked for.',
  'Start the build after payment': 'Your design is approved. We start building after the next payment.',
  'Build and test': 'We are building and testing your store.',
  'Client checks the preview': 'Your preview is ready. Please check it and tell us if anything needs to change.',
  'Collect the last payment, then transfer': 'Your store is ready. We hand it over after the last payment.',
  'Client accepts the store within 7 days': 'Please accept the store transfer within 7 days.',
};

/** The design has its own approve button, and a store can only be accepted at the end. */
function isTimely(item: string, stage: string) {
  if (/design/i.test(item) && /approve/i.test(item)) return false;
  if (/store (transfer|ownership)/i.test(item)) return ['Launch', 'Handover', 'Support'].includes(stage);
  return true;
}

export function buildSafeClientPayload(
  raw: { client: CrmClient; projects: CrmProject[]; payments: CrmPayment[]; quotes: CrmQuote[] },
  actorEmail: string
): SafeClientPortalPayload {
  const contact = raw.client.contacts.find(
    (c) => c.email.toLowerCase() === actorEmail.toLowerCase() && c.status === 'Active'
  );
  const canApprove =
    Boolean(contact?.mainApprover) ||
    raw.client.email.toLowerCase() === actorEmail.toLowerCase();

  return {
    business: raw.client.business,
    contactName: contact?.name || raw.client.name,
    canApprove,
    uploadFolder: raw.client.uploadFolder,
    fromFolder: raw.client.fromFolder,
    projects: raw.projects.map((p) => {
      const waiting = p.designs.find((d) => d.status === 'Waiting') || null;
      return {
        quoteNo: p.quoteNo,
        stage: p.stage,
        launchDate: p.currentLaunchDate || 'TBD',
        doingNow: CLIENT_WORDS[p.nextStep] || p.nextStep || 'Working on your project.',
        paused: p.paused,
        waitingOn: p.waitingOn,
        todo: p.checklist
          .filter((c) => c.owner === 'Client' && ['Not started', 'Waiting', 'Sent by client'].includes(c.status) && isTimely(c.item, p.stage))
          .map((c) => ({ no: c.no, item: c.item, askedOn: c.askedOn, status: c.status })),
        waitingDesign: waiting ? { version: waiting.version, link: waiting.link, sentOn: waiting.sentOn } : null,
        requests: p.changes.map((ch) => ({
          id: ch.id,
          date: ch.date,
          text: ch.whatWasAsked,
          status: ch.status,
        })),
      };
    }),
    payments: raw.payments.map((p) => ({
      paymentId: p.paymentId,
      quoteNo: p.quoteNo,
      payment: p.payment,
      amount: p.amount,
      received: p.received,
      balance: p.balance,
      dueWhen: p.dueWhen,
      status: p.status,
      invoiceNo: p.invoiceNo,
    })),
    contacts: raw.client.contacts
      .filter((c) => c.status === 'Active')
      .map((c) => ({ name: c.name, email: c.email, mainApprover: c.mainApprover })),
  };
}
