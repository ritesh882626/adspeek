import { z } from 'zod';
import {
  CrmChange,
  CrmChecklistItem,
  CrmStepStatus,
  CrmClient,
  CrmClientContact,
  CrmDesignVersion,
  CrmExpense,
  CrmLead,
  CrmOverviewData,
  CrmPayment,
  CrmProject,
  CrmQuote,
  CrmQuoteItem,
  CrmQuotePaymentPart,
  CrmSettingsData,
} from './types';

type RawRow = Record<string, unknown>;

const str = (v: unknown, fallback = ''): string =>
  v === null || v === undefined ? fallback : String(v);

const num = (v: unknown, fallback = 0): number => {
  if (typeof v === 'number' && !Number.isNaN(v)) return v;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const bool = (v: unknown): boolean => {
  if (typeof v === 'boolean') return v;
  const s = String(v ?? '').trim().toLowerCase();
  return s === 'yes' || s === 'true' || s === '1';
};

export function mapLead(r: RawRow): CrmLead {
  const histRaw = Array.isArray(r.history) ? r.history : [];
  return {
    leadId: str(r['Lead ID'] ?? r.leadId),
    date: str(r.Date ?? r.date),
    name: str(r.Name ?? r.name),
    business: str(r.Business ?? r.business),
    email: str(r.Email ?? r.email),
    whatsapp: str(r.WhatsApp ?? r.whatsapp),
    source: str(r.Source ?? r.source),
    campaign: str(r.Campaign ?? r.campaign),
    needs: str(r.Needs ?? r.needs),
    budget: str(r.Budget ?? r.budget),
    status: str(r.Status ?? r.status, 'New'),
    nextFollowUp: str(r['Next follow-up'] ?? r.nextFollowUp),
    lostReason: str(r['Lost reason'] ?? r.lostReason),
    quoteNo: str(r['Quote No'] ?? r.quoteNo),
    notes: str(r.Notes ?? r.notes),
    website: str(r.Website ?? r.website),
    owner: str(r.Owner ?? r.owner),
    possibleDuplicateOf: str(r['Possible duplicate of'] ?? r.possibleDuplicateOf),
    history: histRaw.map((h) => {
      const o = (h || {}) as RawRow;
      return {
        time: str(o.time ?? o.Time),
        type: str(o.type ?? o.Type, 'Note'),
        text: str(o.text ?? o.Text),
        by: str(o.by ?? o.By),
      };
    }),
  };
}

export function mapQuoteItem(r: RawRow): CrmQuoteItem {
  const billingRaw = str(r.Billing ?? r.billing, 'One-time');
  const billing: CrmQuoteItem['billing'] =
    billingRaw === 'Monthly' ? 'Monthly' : billingRaw === 'Setup' ? 'Setup' : 'One-time';
  const amount = num(r.Amount ?? r.amount, 0);
  return {
    itemId: str(r['Item ID'] ?? r.itemId),
    service: str(r.Service ?? r.service),
    item: str(r.Item ?? r.item),
    detail: str(r.Detail ?? r.detail),
    billing,
    quantity: num(r.Quantity ?? r.quantity, 1),
    listPrice: num(r['List price'] ?? r.listPrice ?? r.listAmount, amount),
    amount,
  };
}

export function mapQuotePaymentPart(r: RawRow): CrmQuotePaymentPart {
  const waitsRaw = str(r['Work waits'] ?? r.waits, 'No');
  return {
    payment: str(r.Payment ?? r.payment),
    share: num(r['Share %'] ?? r.share, 0),
    amount: num(r.Amount ?? r.amount, 0),
    when: str(r['Due when'] ?? r.when),
    waits: waitsRaw.toLowerCase() === 'yes' ? 'Yes' : 'No',
  };
}

export function mapQuote(r: RawRow): CrmQuote {
  const typeRaw = str(r.Type ?? r.type, 'New');
  const type: CrmQuote['type'] =
    typeRaw === 'Upgrade' ? 'Upgrade' : typeRaw === 'Extra' ? 'Extra' : 'New';
  const curRaw = str(r.Currency ?? r.currency, 'INR');
  const currency: CrmQuote['currency'] =
    curRaw === 'USD' ? 'USD' : curRaw === 'EUR' ? 'EUR' : 'INR';
  const itemsRaw = Array.isArray(r.items) ? r.items : [];
  const paysRaw = Array.isArray(r.payments) ? r.payments : [];
  return {
    quoteNo: str(r['Quote No'] ?? r.quoteNo),
    version: num(r.Version ?? r.version, 1),
    type,
    parentNo: str(r['Parent No'] ?? r.parentNo),
    date: str(r.Date ?? r.date),
    status: str(r.Status ?? r.status, 'Quote sent'),
    clientName: str(r['Client name'] ?? r.clientName),
    business: str(r.Business ?? r.business),
    email: str(r.Email ?? r.email),
    whatsapp: str(r.WhatsApp ?? r.whatsapp),
    clientRequest: str(r['What the client asked for'] ?? r.clientRequest),
    listPrice: num(r['List price'] ?? r.listPrice, 0),
    discount: num(r.Discount ?? r.discount, 0),
    discountPct: num(r['Discount %'] ?? r.discountPct, 0),
    discountNote: str(r['Discount note'] ?? r.discountNote),
    oneTime: num(r['One-time'] ?? r.oneTime, 0),
    setup: num(r.Setup ?? r.setup, 0),
    monthly: num(r.Monthly ?? r.monthly, 0),
    gstPct: num(r['GST %'] ?? r.gstPct, 0),
    gstAmount: num(r['GST amount'] ?? r.gstAmount, 0),
    total: num(r.Total ?? r.total, 0),
    currency,
    paymentPlan: str(r['Payment plan'] ?? r.paymentPlan, 'Standard'),
    payments: paysRaw.map((p) => mapQuotePaymentPart((p || {}) as RawRow)),
    workingDays: num(r['Working days'] ?? r.workingDays, 0),
    extraDays: num(r['Extra days'] ?? r.extraDays, 0),
    validUntil: str(r['Valid until'] ?? r.validUntil),
    signedOn: str(r['Signed on'] ?? r.signedOn),
    signedBy: str(r['Signed by'] ?? r.signedBy),
    createdBy: str(r['Created by'] ?? r.createdBy),
    internalNotes: str(r['Internal notes'] ?? r.internalNotes),
    items: itemsRaw.map((i) => mapQuoteItem((i || {}) as RawRow)),
  };
}

export function mapClientContact(r: RawRow): CrmClientContact {
  const stRaw = str(r.Status ?? r.status, 'Active');
  return {
    email: str(r.Email ?? r.email),
    name: str(r.Name ?? r.name),
    phone: str(r.Phone ?? r.phone),
    role: str(r.Role ?? r.role, 'Colleague'),
    mainApprover: bool(r['Main approver'] ?? r.mainApprover),
    status: stRaw === 'Off' ? 'Off' : 'Active',
  };
}

export function mapClient(r: RawRow): CrmClient {
  const projRaw = r.Projects ?? r.projects;
  const projects = Array.isArray(projRaw)
    ? projRaw.map((x) => str(x).trim()).filter(Boolean)
    : str(projRaw)
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
  const contactsRaw = Array.isArray(r.contacts) ? r.contacts : [];
  return {
    clientId: str(r['Client ID'] ?? r.clientId),
    name: str(r['Client name'] ?? r.Name ?? r.name),
    business: str(r.Business ?? r.business),
    email: str(r.Email ?? r.email),
    whatsapp: str(r.WhatsApp ?? r.whatsapp),
    approver: str(r.Approver ?? r.approver),
    status: str(r.Status ?? r.status, 'Active'),
    clientSince: str(r['Client since'] ?? r.clientSince),
    projects,
    value: num(r.Value ?? r.value, 0),
    received: num(r.Received ?? r.received, 0),
    dueNow: num(r['Due now'] ?? r.dueNow, 0),
    overdue: num(r.Overdue ?? r.overdue, 0),
    stillToCome: num(r['Still to come'] ?? r.stillToCome, 0),
    uploadFolder: str(r['Upload folder'] ?? r.uploadFolder),
    fromFolder: str(r['From folder'] ?? r.fromFolder),
    state: str(r.State ?? r.state),
    country: str(r.Country ?? r.country),
    gstin: str(r.GSTIN ?? r.gstin),
    contacts: contactsRaw.map((c) => mapClientContact((c || {}) as RawRow)),
  };
}

const PAYMENT_STATUS_MAP: Record<string, CrmPayment['status']> = {
  Paid: 'Paid',
  Received: 'Paid',
  'Due now': 'Due now',
  Overdue: 'Overdue',
  'Still to come': 'Still to come',
  'Not agreed': 'Not agreed',
  'Part received': 'Part received',
  Cancelled: 'Cancelled',
  'Client says paid': 'Client says paid',
};

export function mapPayment(r: RawRow): CrmPayment {
  const rawSt = str(r.Status ?? r.status, 'Still to come').trim();
  const status = PAYMENT_STATUS_MAP[rawSt];
  if (!status) {
    throw new Error(`Unknown payment status from workspace: "${rawSt}"`);
  }
  const amount = num(r.Amount ?? r.amount, 0);
  const received = num(r.Received ?? r.received, 0);
  const balance =
    r.Balance !== undefined || r.balance !== undefined
      ? num(r.Balance ?? r.balance, Math.max(0, amount - received))
      : Math.max(0, amount - received);
  return {
    paymentId: str(r['Payment ID'] ?? r.paymentId),
    quoteNo: str(r['Quote No'] ?? r.quoteNo),
    business: str(r.Business ?? r.business),
    payment: str(r.Payment ?? r.payment),
    sharePct: num(r['Share %'] ?? r.sharePct, 0),
    amount,
    dueWhen: str(r['Due when'] ?? r.dueWhen),
    dueDate: str(r['Due date'] ?? r.dueDate),
    workWaits: bool(r['Work waits'] ?? r.workWaits) ? 'Yes' : 'No',
    received,
    balance,
    status,
    method: str(r.Method ?? r.method),
    reference: str(r.Reference ?? r.reference),
    invoiceNo: str(r['Invoice No'] ?? r.invoiceNo),
    lastReceivedOn: str(r['Last received on'] ?? r.lastReceivedOn),
    clientClaimRef: str(r.clientClaimRef) || undefined,
  };
}

export const STEP_STATUS_MAP: Record<string, CrmStepStatus> = {
  done: 'Done',
  'not needed': 'Not needed',
  'n/a': 'Not needed',
  'sent by client': 'Sent by client',
  waiting: 'Waiting',
  'not started': 'Not started',
  pending: 'Not started',
  'not checked': 'Not checked',
};

const CHANGE_TYPE_MAP: Record<string, CrmChange['type']> = {
  bug: 'Bug',
  'included round': 'Included round',
  revision: 'Included round',
  'small fix': 'Small fix',
  'small change': 'Small fix',
  'paid extra': 'Paid extra',
  'new work': 'Paid extra',
};

export function mapChecklistItem(r: RawRow): CrmChecklistItem {
  // Unknown words count as "Not checked": it blocks a launch and is never shown to the client.
  const rawSt = str(r.Status ?? r.status).trim().toLowerCase();
  const status = STEP_STATUS_MAP[rawSt] ?? 'Not checked';
  return {
    no: str(r.No ?? r.no),
    area: str(r.Area ?? r.area),
    item: str(r.Item ?? r.item),
    owner: str(r.Owner ?? r.owner),
    blocksLaunch: bool(r['Blocks launch'] ?? r.blocksLaunch),
    status,
    askedOn: str(r['Asked on'] ?? r.askedOn),
    daysWaiting: num(r['Days waiting'] ?? r.daysWaiting, 0),
    notes: str(r['Notes or link'] ?? r.Notes ?? r.notes),
  };
}

export function mapChange(r: RawRow, idx: number): CrmChange {
  const type = CHANGE_TYPE_MAP[str(r.Type ?? r.type).trim().toLowerCase()] ?? 'Small fix';
  return {
    id: str(r.id ?? r.ID, `CHG-${idx + 1}`),
    date: str(r.Date ?? r.date),
    quoteNo: str(r['Quote No'] ?? r.quoteNo),
    whatWasAsked: str(r['What was asked'] ?? r.whatWasAsked),
    askedBy: str(r['Asked by'] ?? r.askedBy),
    type,
    extraPrice: num(r['Extra price (₹)'] ?? r['Extra price'] ?? r.extraPrice, 0),
    status: str(r.Status ?? r.status, 'Open'),
    linkedQuote: str(r['Linked quote'] ?? r.linkedQuote),
  };
}

export function mapDesignVersion(r: RawRow): CrmDesignVersion {
  const rawSt = str(r.Status ?? r.status, 'Waiting');
  const status: CrmDesignVersion['status'] =
    rawSt === 'Approved' || rawSt === 'Changes requested' ? rawSt : 'Waiting';
  return {
    version: num(r.Version ?? r.version, 1),
    link: str(r.Link ?? r.link),
    sentOn: str(r['Sent on'] ?? r.sentOn),
    status,
    comment: str(r['Client comment'] ?? r.comment),
    decidedBy: str(r['Decided by'] ?? r.decidedBy),
    decidedOn: str(r['Decided on'] ?? r.decidedOn),
  };
}

const PROJECT_STAGES = [
  'Content',
  'Design',
  'Build',
  'Approve',
  'Launch',
  'Handover',
  'Support',
  'Dormant',
  'Closed',
] as const;

export function mapProject(r: RawRow): CrmProject {
  const rawStage = str(r.Stage ?? r.stage, 'Content');
  const stage = (PROJECT_STAGES as readonly string[]).includes(rawStage)
    ? (rawStage as CrmProject['stage'])
    : 'Content';
  const srvRaw = r.Services ?? r.services;
  const services = Array.isArray(srvRaw)
    ? srvRaw.map((x) => str(x).trim()).filter(Boolean)
    : str(srvRaw)
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
  const checklistRaw = Array.isArray(r.checklist) ? r.checklist : [];
  const changesRaw = Array.isArray(r.changes) ? r.changes : [];
  const designsRaw = Array.isArray(r.designs) ? r.designs : [];
  const msgsRaw = Array.isArray(r.messages) ? r.messages : [];
  return {
    quoteNo: str(r['Quote No'] ?? r.quoteNo),
    business: str(r.Business ?? r.business),
    client: str(r.Client ?? r.client),
    stage,
    waitingOn: str(r['Waiting on'] ?? r.waitingOn),
    timeLeft: str(r['Time left'] ?? r.timeLeft),
    onTrack: str(r['On track'] ?? r.onTrack),
    paused: bool(r.Pause ?? r.Paused ?? r.paused),
    pausedDays: num(r['Paused days'] ?? r.pausedDays, 0),
    workingDays: num(r['Working days'] ?? r.workingDays, 0),
    currentLaunchDate: str(r['Current launch date'] ?? r.currentLaunchDate),
    revisionsUsed: num(r['Revisions used'] ?? r.revisionsUsed, 0),
    revisionLimit: num(r['Revision limit'] ?? r.revisionLimit, 2),
    nextStep: str(r['Next step'] ?? r.nextStep),
    services,
    owner: str(r.Owner ?? r.owner),
    backupOwner: str(r['Backup owner'] ?? r.backupOwner),
    uploadFolder: str(r['Upload folder'] ?? r.uploadFolder),
    themeId: str(r['Theme ID'] ?? r.themeId),
    localFolder: str(r['Local folder'] ?? r.localFolder),
    supportEnds: str(r['Support ends'] ?? r.supportEnds),
    checklist: checklistRaw.map((c) => mapChecklistItem((c || {}) as RawRow)),
    changes: changesRaw.map((c, idx) => mapChange((c || {}) as RawRow, idx)),
    designs: designsRaw.map((d) => mapDesignVersion((d || {}) as RawRow)),
    messages: msgsRaw.map((m) => {
      const o = (m || {}) as RawRow;
      return {
        time: str(o.Time ?? o.time),
        from: str(o.From ?? o.from),
        type: str(o.Type ?? o.type, 'Information'),
        text: str(o.Text ?? o.text),
        by: str(o.By ?? o.by),
      };
    }),
    requests: (Array.isArray(r.requests) ? r.requests : []).map((req) => {
      const o = (req || {}) as RawRow;
      return {
        time: str(o.Time ?? o.time),
        type: str(o.Type ?? o.type, 'Request'),
        text: str(o.Text ?? o.text),
        status: str(o.Status ?? o.status, 'Open'),
        reply: str(o.Reply ?? o.reply),
      };
    }),
  };
}

export function mapExpense(r: RawRow, idx: number): CrmExpense {
  return {
    id: str(r.id ?? r.ID ?? r['Expense ID'], `EXP-${idx + 1}`),
    date: str(r.Date ?? r.date),
    item: str(r.Item ?? r.item),
    category: str(r.Category ?? r.category, 'Other'),
    amount: num(r.Amount ?? r.amount, 0),
    quoteNo: str(r['Quote No'] ?? r.quoteNo),
    vendor: str(r.Vendor ?? r.vendor),
    paidFrom: str(r['Paid from'] ?? r.paidFrom),
    repeatsMonthly: bool(r['Repeats monthly'] ?? r.repeatsMonthly),
    gstClaimable: bool(r['GST claimable'] ?? r.gstClaimable),
  };
}

export const overviewSchema: z.ZodType<CrmOverviewData> = z.object({
  todos: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      subtitle: z.string(),
      href: z.string(),
      urgency: z.enum(['high', 'normal']),
    })
  ),
  metrics: z.array(
    z.object({
      label: z.string(),
      value: z.string(),
      hint: z.string().optional(),
    })
  ),
});

export const settingsSchema: z.ZodType<CrmSettingsData> = z.object({
  mode: z.enum(['Copy', 'Test', 'Live', 'Mock']),
  normalPlan: z.string(),
  defaultGst: z.number(),
  freeDiscount: z.number(),
  largestDiscount: z.number(),
  silentDaysAlert: z.number(),
  backupEmail: z.string(),
  paymentPlans: z.array(
    z.object({
      name: z.string(),
      payments: z.array(
        z.object({
          payment: z.string(),
          share: z.number(),
          amount: z.number(),
          when: z.string(),
          waits: z.enum(['Yes', 'No']),
        })
      ),
    })
  ),
  services: z.array(
    z.object({
      service: z.string(),
      itemId: z.string(),
      name: z.string(),
      billing: z.enum(['One-time', 'Monthly', 'Setup']),
      price: z.number(),
      active: z.boolean(),
    })
  ),
  team: z.array(
    z.object({
      email: z.string(),
      name: z.string(),
      role: z.enum(['Owner', 'Project lead', 'Sales', 'Accounts', 'Developer']),
      status: z.enum(['Active', 'Off']),
      sessionVersion: z.number(),
    })
  ),
  systems: z.array(
    z.object({
      key: z.string(),
      name: z.string(),
      menuGroup: z.string(),
      route: z.string(),
      status: z.enum(['Off', 'Test', 'On']),
      roles: z.array(z.string()),
      tag: z.string().optional(),
    })
  ),
});
