import { z } from 'zod';

export const crmRoleSchema = z.enum([
  'Owner',
  'Project lead',
  'Sales',
  'Accounts',
  'Developer',
]);
export type CrmRole = z.infer<typeof crmRoleSchema>;

export const crmScopeSchema = z.enum(['All', 'Assigned', 'Own', 'None']);
export type CrmScope = z.infer<typeof crmScopeSchema>;

export const crmModeSchema = z.enum(['Copy', 'Test', 'Live', 'Mock']);
export type CrmMode = z.infer<typeof crmModeSchema>;

export type CrmArea =
  | 'Overview'
  | 'Leads'
  | 'Quotes'
  | 'Clients'
  | 'Projects'
  | 'Payments'
  | 'Expenses'
  | 'Settings';

export type CrmOp = 'see' | 'do';

export interface CrmActor {
  kind: 'team' | 'client' | 'link';
  email: string;
  name: string;
  role?: CrmRole;
  clientId?: string;
  sessionVersion: number;
}

export const crmSystemItemSchema = z.object({
  key: z.string(),
  name: z.string(),
  menuGroup: z.string(),
  route: z.string(),
  status: z.enum(['Off', 'Test', 'On']),
  roles: z.array(z.string()),
  tag: z.string().optional(),
});
export type CrmSystemItem = z.infer<typeof crmSystemItemSchema>;

export const crmMeSchema = z.object({
  email: z.string(),
  name: z.string(),
  role: crmRoleSchema,
  status: z.enum(['Active', 'Off']),
  sessionVersion: z.number(),
  systems: z.array(crmSystemItemSchema),
});
export type CrmMe = z.infer<typeof crmMeSchema>;

export const crmPulseSchema = z.object({
  rev: z.number(),
  at: z.string(),
  mode: crmModeSchema,
  copiedAt: z.string().nullable(),
  /** When the data on this page left Google, and how old it was when the page was drawn. */
  savedAt: z.number().optional(),
  ageMs: z.number().optional(),
});
export type CrmPulse = z.infer<typeof crmPulseSchema>;

export interface CrmLead {
  leadId: string;
  date: string;
  name: string;
  business: string;
  email: string;
  whatsapp: string;
  source: string;
  campaign: string;
  needs: string;
  budget: string;
  status: string;
  nextFollowUp: string;
  lostReason: string;
  quoteNo: string;
  notes: string;
  website: string;
  owner: string;
  possibleDuplicateOf: string;
  history: Array<{ time: string; type: string; text: string; by: string }>;
}

export interface CrmQuotePaymentPart {
  payment: string;
  share: number;
  amount: number;
  when: string;
  waits: 'Yes' | 'No';
}

export interface CrmQuoteItem {
  itemId: string;
  service: string;
  item: string;
  detail: string;
  billing: 'One-time' | 'Monthly' | 'Setup';
  quantity: number;
  listPrice: number;
  amount: number;
  locked?: boolean;
}

export interface CrmQuote {
  quoteNo: string;
  version: number;
  type: 'New' | 'Upgrade' | 'Extra';
  parentNo: string;
  date: string;
  status: string;
  clientName: string;
  business: string;
  email: string;
  whatsapp: string;
  clientRequest: string;
  listPrice: number;
  discount: number;
  discountPct: number;
  discountNote: string;
  oneTime: number;
  setup: number;
  monthly: number;
  gstPct: number;
  gstAmount: number;
  total: number;
  currency: 'INR' | 'USD' | 'EUR';
  paymentPlan: string;
  payments: CrmQuotePaymentPart[];
  workingDays: number;
  extraDays: number;
  validUntil: string;
  signedOn: string;
  signedBy: string;
  createdBy: string;
  internalNotes: string;
  items: CrmQuoteItem[];
  privateLinkToken?: string;
}

export interface CrmClientContact {
  email: string;
  name: string;
  phone: string;
  role: string;
  mainApprover: boolean;
  status: 'Active' | 'Off';
}

export interface CrmClient {
  clientId: string;
  name: string;
  business: string;
  email: string;
  whatsapp: string;
  approver: string;
  status: string;
  clientSince: string;
  projects: string[];
  value: number;
  received: number;
  dueNow: number;
  overdue: number;
  stillToCome: number;
  uploadFolder: string;
  fromFolder: string;
  state: string;
  country: string;
  gstin: string;
  contacts: CrmClientContact[];
}

export interface CrmPayment {
  paymentId: string;
  quoteNo: string;
  business: string;
  payment: string;
  sharePct: number;
  amount: number;
  dueWhen: string;
  dueDate: string;
  workWaits: 'Yes' | 'No';
  received: number;
  balance: number;
  status: 'Paid' | 'Due now' | 'Overdue' | 'Still to come' | 'Not agreed' | 'Part received' | 'Cancelled' | 'Client says paid';
  method: string;
  reference: string;
  invoiceNo: string;
  lastReceivedOn: string;
  clientClaimRef?: string;
}

export const CRM_STEP_STATUSES = ['Not checked', 'Not started', 'Waiting', 'Sent by client', 'Done', 'Not needed'] as const;
export type CrmStepStatus = (typeof CRM_STEP_STATUSES)[number];
export const isStepFinished = (s: CrmStepStatus) => s === 'Done' || s === 'Not needed';

export interface CrmChecklistItem {
  no: string;
  area: string;
  item: string;
  owner: string;
  blocksLaunch: boolean;
  status: CrmStepStatus;
  askedOn: string;
  daysWaiting: number;
  notes: string;
}

export interface CrmChange {
  id: string;
  date: string;
  quoteNo: string;
  whatWasAsked: string;
  askedBy: string;
  type: 'Bug' | 'Included round' | 'Small fix' | 'Paid extra';
  extraPrice: number;
  status: string;
  linkedQuote: string;
}

export interface CrmDesignVersion {
  version: number;
  link: string;
  sentOn: string;
  status: 'Waiting' | 'Approved' | 'Changes requested';
  comment: string;
  decidedBy: string;
  decidedOn: string;
}

export interface CrmProject {
  quoteNo: string;
  business: string;
  client: string;
  stage: 'Content' | 'Design' | 'Build' | 'Approve' | 'Launch' | 'Handover' | 'Support' | 'Dormant' | 'Closed';
  waitingOn: string;
  timeLeft: string;
  onTrack: string;
  paused: boolean;
  pausedDays: number;
  workingDays: number;
  currentLaunchDate: string;
  revisionsUsed: number;
  revisionLimit: number;
  nextStep: string;
  services: string[];
  owner: string;
  backupOwner: string;
  uploadFolder: string;
  themeId: string;
  localFolder: string;
  supportEnds: string;
  checklist: CrmChecklistItem[];
  changes: CrmChange[];
  designs: CrmDesignVersion[];
  messages: Array<{ time: string; from: string; type: string; text: string; by: string }>;
  requests?: Array<{ time: string; type: string; text: string; status: string; reply: string }>;
}

export interface CrmExpense {
  id: string;
  date: string;
  item: string;
  category: string;
  amount: number;
  quoteNo: string;
  vendor: string;
  paidFrom: string;
  repeatsMonthly: boolean;
  gstClaimable: boolean;
}

export interface CrmSettingsData {
  mode: CrmMode;
  normalPlan: string;
  defaultGst: number;
  freeDiscount: number;
  largestDiscount: number;
  silentDaysAlert: number;
  backupEmail: string;
  paymentPlans: Array<{ name: string; payments: CrmQuotePaymentPart[] }>;
  services: Array<{
    service: string;
    itemId: string;
    name: string;
    billing: 'One-time' | 'Monthly' | 'Setup';
    price: number;
    active: boolean;
  }>;
  team: Array<{ email: string; name: string; role: CrmRole; status: 'Active' | 'Off'; sessionVersion: number }>;
  systems: CrmSystemItem[];
}

export interface CrmOverviewData {
  todos: Array<{ id: string; title: string; subtitle: string; href: string; urgency: 'high' | 'normal' }>;
  metrics: Array<{ label: string; value: string; hint?: string }>;
}

export interface CrmDevMail {
  id: string;
  at: string;
  to: string;
  subject: string;
  body: string;
}

export interface CrmActionContext {
  actor: CrmActor;
  requestId?: string;
}

export interface CrmData {
  getPulse(ctx?: CrmActionContext): Promise<CrmPulse>;
  /** Asks the sheets now. If something changed since `shownRev`, remembered answers are cleared. */
  checkForNews(shownRev: number): Promise<CrmPulse>;
  getMe(email: string): Promise<CrmMe | null>;
  getOverview(ctx: CrmActionContext): Promise<CrmOverviewData>;
  listLeads(ctx: CrmActionContext): Promise<CrmLead[]>;
  getLead(ctx: CrmActionContext, leadId: string): Promise<CrmLead | null>;
  saveLead(ctx: CrmActionContext, input: Partial<CrmLead>): Promise<{ leadId: string }>;
  logLeadNote(ctx: CrmActionContext, leadId: string, text: string, type?: string): Promise<void>;
  listQuotes(ctx: CrmActionContext): Promise<CrmQuote[]>;
  getQuote(ctx: CrmActionContext, quoteNo: string): Promise<CrmQuote | null>;
  createQuote(
    ctx: CrmActionContext,
    input: {
      client?: { name: string; business?: string; email: string; whatsapp?: string; state?: string; country?: string };
      items: CrmQuoteItem[];
      leadId?: string;
      reviseQuoteNo?: string;
      parentQuoteNo?: string;
      type?: 'New' | 'Upgrade' | 'Extra';
      discountPct?: number;
      discountNote?: string;
      gstPct?: number;
      currency?: 'INR' | 'USD' | 'EUR';
      paymentPlan?: string;
      payments?: CrmQuotePaymentPart[];
      workingDays?: number;
      extraDays?: number;
      clientRequest?: string;
      internalNotes?: string;
    }
  ): Promise<{ quoteNo: string; total: number }>;
  createQuoteLink(ctx: CrmActionContext, quoteNo: string): Promise<{ token: string }>;
  listClients(ctx: CrmActionContext): Promise<CrmClient[]>;
  getClient(ctx: CrmActionContext, clientId: string): Promise<CrmClient | null>;
  addClientContact(ctx: CrmActionContext, clientId: string, contact: CrmClientContact): Promise<void>;
  setupClient(ctx: CrmActionContext, clientId: string): Promise<void>;
  listPayments(ctx: CrmActionContext): Promise<CrmPayment[]>;
  recordPayment(
    ctx: CrmActionContext,
    input: {
      parts: Array<{ paymentId: string; amount: number }>;
      date: string;
      method: string;
      reference: string;
      reason?: string;
    }
  ): Promise<{ receiptNo: string }>;
  listProjects(ctx: CrmActionContext): Promise<CrmProject[]>;
  getProject(ctx: CrmActionContext, quoteNo: string): Promise<CrmProject | null>;
  stepProject(ctx: CrmActionContext, quoteNo: string, step: string): Promise<{ message: string }>;
  overrideProject(ctx: CrmActionContext, quoteNo: string, toStage: CrmProject['stage'], reason: string): Promise<void>;
  cancelProject(ctx: CrmActionContext, quoteNo: string, reason: string, refundRule: 'client_cancel' | 'adspeek_fail' | 'dispute', refundAmount?: number): Promise<void>;
  setChecklistItem(ctx: CrmActionContext, quoteNo: string, no: string, status: CrmChecklistItem['status']): Promise<void>;
  addChangeRequest(ctx: CrmActionContext, quoteNo: string, input: { whatWasAsked: string; type: CrmChange['type']; extraPrice: number }): Promise<void>;
  sendDesignVersion(ctx: CrmActionContext, quoteNo: string, link: string): Promise<void>;
  addProjectMessage(ctx: CrmActionContext, quoteNo: string, msg: { from: string; type: string; text: string }): Promise<void>;
  replyClientRequest(ctx: CrmActionContext, quoteNo: string, index: number, reply: string): Promise<void>;
  listExpenses(ctx: CrmActionContext): Promise<CrmExpense[]>;
  addExpense(ctx: CrmActionContext, exp: Omit<CrmExpense, 'id'>): Promise<{ id: string }>;
  getSettings(ctx: CrmActionContext): Promise<CrmSettingsData>;
  saveSettings(ctx: CrmActionContext, patch: Partial<CrmSettingsData>): Promise<void>;
  // Client portal & private links
  requestClientCode(email: string, ip: string): Promise<{ message: string }>;
  verifyClientCode(email: string, code: string): Promise<{ clientId: string; name: string; email: string } | null>;
  getClientPortalHome(clientId: string, email?: string): Promise<{
    client: CrmClient;
    projects: CrmProject[];
    payments: CrmPayment[];
    quotes: CrmQuote[];
  } | null>;
  clientMarkTodoSent(clientId: string, quoteNo: string, no: string): Promise<void>;
  clientDecideDesign(clientId: string, email: string, quoteNo: string, decision: 'approve' | 'changes', comment?: string): Promise<void>;
  clientReportPaid(clientId: string, paymentId: string, reference: string): Promise<void>;
  clientAddRequest(clientId: string, quoteNo: string, text: string): Promise<void>;
  clientAddColleague(clientId: string, email: string, colleague: { name: string; email: string; phone?: string; role?: string }): Promise<void>;
  getQuoteByLink(token: string): Promise<{ quote: CrmQuote; status: 'active' | 'accepted' | 'outdated' | 'expired' | 'invalid'; newerQuoteNo?: string }>;
  acceptQuoteByLink(token: string, input: { name: string; email: string; agreed: boolean }): Promise<{ quoteNo: string; version: number }>;
  // Local dev outbox (mock mode only)
  listDevEmails(): Promise<CrmDevMail[]>;
}
