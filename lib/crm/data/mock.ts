import {
  CrmActionContext,
  CrmChange,
  CrmChecklistItem,
  CrmClient,
  CrmClientContact,
  CrmData,
  CrmDevMail,
  CrmExpense,
  CrmLead,
  CrmMe,
  CrmOverviewData,
  CrmPayment,
  CrmProject,
  CrmPulse,
  CrmQuote,
  CrmQuoteItem,
  CrmQuotePaymentPart,
  CrmRole,
  CrmSettingsData,
  CrmSystemItem,
} from './types';

const DEFAULT_SYSTEMS: CrmSystemItem[] = [
  { key: 'overview', name: 'Overview', menuGroup: 'Sales', route: '/crm', status: 'On', roles: ['Owner', 'Project lead', 'Sales', 'Accounts'], tag: '4' },
  { key: 'leads', name: 'Leads', menuGroup: 'Sales', route: '/crm/leads', status: 'On', roles: ['Owner', 'Sales'] },
  { key: 'quotes', name: 'Quotes', menuGroup: 'Sales', route: '/crm/quotes', status: 'On', roles: ['Owner', 'Project lead', 'Sales', 'Accounts'] },
  { key: 'clients', name: 'Clients', menuGroup: 'Sales', route: '/crm/clients', status: 'On', roles: ['Owner', 'Project lead', 'Sales', 'Accounts', 'Developer'] },
  { key: 'projects', name: 'Projects', menuGroup: 'Delivery', route: '/crm/projects', status: 'On', roles: ['Owner', 'Project lead', 'Sales', 'Accounts', 'Developer'] },
  { key: 'monthly', name: 'Monthly services', menuGroup: 'Delivery', route: '/crm/monthly', status: 'On', roles: ['Owner', 'Project lead', 'Accounts'] },
  { key: 'payments', name: 'Payments', menuGroup: 'Money', route: '/crm/payments', status: 'On', roles: ['Owner', 'Project lead', 'Sales', 'Accounts'] },
  { key: 'expenses', name: 'Expenses', menuGroup: 'Money', route: '/crm/expenses', status: 'On', roles: ['Owner', 'Accounts'] },
  { key: 'reports', name: 'Reports', menuGroup: 'Money', route: '/crm/reports', status: 'On', roles: ['Owner', 'Accounts'] },
  { key: 'settings', name: 'Settings', menuGroup: 'Setup', route: '/crm/settings', status: 'On', roles: ['Owner'] },
];

interface MockStore {
  rev: number;
  team: Array<{ email: string; name: string; role: CrmRole; status: 'Active' | 'Off'; sessionVersion: number }>;
  leads: CrmLead[];
  quotes: CrmQuote[];
  clients: CrmClient[];
  payments: CrmPayment[];
  projects: CrmProject[];
  expenses: CrmExpense[];
  settings: CrmSettingsData;
  links: Map<string, { quoteNo: string; version: number; status: 'Active' | 'Used' | 'Expired'; expiresOn: string }>;
  codes: Map<string, { code: string; email: string; clientId: string; name: string; exp: number; tries: number }>;
  devEmails: CrmDevMail[];
}

function createInitialStore(): MockStore {
  const settings: CrmSettingsData = {
    mode: 'Mock',
    normalPlan: 'Three parts',
    defaultGst: 0,
    freeDiscount: 10,
    largestDiscount: 70,
    silentDaysAlert: 10,
    backupEmail: 'owner@example.com',
    paymentPlans: [
      {
        name: 'Full advance',
        payments: [{ payment: 'Full advance', share: 100, amount: 0, when: 'On signing', waits: 'Yes' }],
      },
      {
        name: 'Two parts',
        payments: [
          { payment: 'To start', share: 50, amount: 0, when: 'On signing', waits: 'Yes' },
          { payment: 'Before transfer', share: 50, amount: 0, when: 'Before transfer', waits: 'Yes' },
        ],
      },
      {
        name: 'Three parts',
        payments: [
          { payment: 'To start', share: 25, amount: 0, when: 'On signing', waits: 'Yes' },
          { payment: 'Design approved', share: 50, amount: 0, when: 'Design approved', waits: 'Yes' },
          { payment: 'Before transfer', share: 25, amount: 0, when: 'Before transfer', waits: 'Yes' },
        ],
      },
    ],
    services: [
      { service: 'Shopify store', itemId: 'sh-plan-launch', name: 'Launch store package', billing: 'One-time', price: 24999, active: true },
      { service: 'Shopify store', itemId: 'sh-plan-growth', name: 'Growth store package', billing: 'One-time', price: 34499, active: true },
      { service: 'Shopify store', itemId: 'sh-addon-cod', name: 'COD & shipping rules setup', billing: 'One-time', price: 4500, active: true },
      { service: 'Meta Ads', itemId: 'meta-mgmt-growth', name: 'Monthly Meta Ads management', billing: 'Monthly', price: 18000, active: true },
      { service: 'Meta Ads', itemId: 'meta-setup', name: 'Pixel & CAPI setup', billing: 'Setup', price: 6000, active: true },
      { service: 'Website', itemId: 'web-custom', name: 'Custom marketing website', billing: 'One-time', price: 28000, active: true },
    ],
    team: [
      { email: 'owner@example.com', name: 'Ritesh Singh', role: 'Owner', status: 'Active', sessionVersion: 1 },
      { email: 'lead@example.com', name: 'Ananya Verma', role: 'Project lead', status: 'Active', sessionVersion: 1 },
      { email: 'sales@example.com', name: 'Kabir Sharma', role: 'Sales', status: 'Active', sessionVersion: 1 },
      { email: 'accounts@example.com', name: 'Meera Joshi', role: 'Accounts', status: 'Active', sessionVersion: 1 },
      { email: 'dev@example.com', name: 'Vikram Patel', role: 'Developer', status: 'Active', sessionVersion: 1 },
    ],
    systems: DEFAULT_SYSTEMS,
  };

  const leads: CrmLead[] = [
    {
      leadId: 'TL0001',
      date: '2026-12-26',
      name: 'Aarav Mehta',
      business: 'LoomCraft Studio',
      email: 'aarav@example.com',
      whatsapp: '+91 98100 11223',
      source: 'Meta ads',
      campaign: 'DEC-Shopify-D2C',
      needs: 'Shopify store, Meta Ads',
      budget: '35k–50k',
      status: 'New',
      nextFollowUp: '2026-12-29',
      lostReason: '',
      quoteNo: '',
      notes: 'Wants to migrate from WooCommerce before mid-January.',
      website: 'https://loomcraft.example.com',
      owner: 'sales@example.com',
      possibleDuplicateOf: '',
      history: [{ time: '2026-12-26 11:20', type: 'Enquiry', text: 'Submitted /start form from Meta ads', by: 'Website' }],
    },
    {
      leadId: 'TL0002',
      date: '2026-12-24',
      name: 'Priya Nair',
      business: 'Kora Botanicals',
      email: 'priya@example.com',
      whatsapp: '+91 98220 33445',
      source: 'Website',
      campaign: '',
      needs: 'Shopify store',
      budget: '25k–35k',
      status: 'Quote sent',
      nextFollowUp: '2026-12-30',
      lostReason: '',
      quoteNo: 'TESTQ-2026-0001',
      notes: 'Needs COD verification and custom product bundles.',
      website: 'https://korabotanicals.example.com',
      owner: 'sales@example.com',
      possibleDuplicateOf: '',
      history: [{ time: '2026-12-24 15:10', type: 'Quote sent', text: 'Sent TESTQ-2026-0001 v1', by: 'sales@example.com' }],
    },
  ];

  const quotes: CrmQuote[] = [
    {
      quoteNo: 'TESTQ-2026-0001',
      version: 1,
      type: 'New',
      parentNo: '',
      date: '2026-12-24',
      status: 'Quote sent',
      clientName: 'Priya Nair',
      business: 'Kora Botanicals',
      email: 'priya@example.com',
      whatsapp: '+91 98220 33445',
      clientRequest: 'Shopify store with clean product pages and COD rules.',
      listPrice: 38999,
      discount: 0,
      discountPct: 0,
      discountNote: '',
      oneTime: 38999,
      setup: 0,
      monthly: 0,
      gstPct: 0,
      gstAmount: 0,
      total: 38999,
      currency: 'INR',
      paymentPlan: 'Three parts',
      payments: [
        { payment: 'To start', share: 25, amount: 9750, when: 'On signing', waits: 'Yes' },
        { payment: 'Design approved', share: 50, amount: 19500, when: 'Design approved', waits: 'Yes' },
        { payment: 'Before transfer', share: 25, amount: 9749, when: 'Before transfer', waits: 'Yes' },
      ],
      workingDays: 18,
      extraDays: 0,
      validUntil: '2027-01-07',
      signedOn: '',
      signedBy: '',
      createdBy: 'sales@example.com',
      internalNotes: 'High intent; follow up on Friday.',
      items: [
        { itemId: 'sh-plan-growth', service: 'Shopify store', item: 'Growth store package', detail: 'Custom store build', billing: 'One-time', quantity: 1, listPrice: 34499, amount: 34499 },
        { itemId: 'sh-addon-cod', service: 'Shopify store', item: 'COD & shipping rules setup', detail: 'Pin code rules', billing: 'One-time', quantity: 1, listPrice: 4500, amount: 4500 },
      ],
      privateLinkToken: 'demo-kora-link',
    },
    {
      quoteNo: 'TESTQ-2026-0002',
      version: 1,
      type: 'New',
      parentNo: '',
      date: '2026-12-12',
      status: 'Won',
      clientName: 'Rohan Kulkarni',
      business: 'Veda Roast',
      email: 'rohan@example.com',
      whatsapp: '+91 98330 55667',
      clientRequest: 'Coffee subscription store + Meta Pixel tracking.',
      listPrice: 34499,
      discount: 0,
      discountPct: 0,
      discountNote: '',
      oneTime: 34499,
      setup: 6000,
      monthly: 18000,
      gstPct: 0,
      gstAmount: 0,
      total: 40499,
      currency: 'INR',
      paymentPlan: 'Two parts',
      payments: [
        { payment: 'To start', share: 50, amount: 20250, when: 'On signing', waits: 'Yes' },
        { payment: 'Before transfer', share: 50, amount: 20249, when: 'Before transfer', waits: 'Yes' },
      ],
      workingDays: 15,
      extraDays: 0,
      validUntil: '2026-12-26',
      signedOn: '2026-12-13',
      signedBy: 'Rohan Kulkarni',
      createdBy: 'owner@example.com',
      internalNotes: 'Signed two-part plan.',
      items: [
        { itemId: 'sh-plan-growth', service: 'Shopify store', item: 'Growth store package', detail: 'Custom store build', billing: 'One-time', quantity: 1, listPrice: 34499, amount: 34499 },
        { itemId: 'meta-setup', service: 'Meta Ads', item: 'Pixel & CAPI setup', detail: 'Server + browser events', billing: 'Setup', quantity: 1, listPrice: 6000, amount: 6000 },
        { itemId: 'meta-mgmt-growth', service: 'Meta Ads', item: 'Monthly Meta Ads management', detail: 'Ongoing ad management', billing: 'Monthly', quantity: 1, listPrice: 18000, amount: 18000 },
      ],
    },
  ];

  const clients: CrmClient[] = [
    {
      clientId: 'C0001',
      name: 'Rohan Kulkarni',
      business: 'Veda Roast',
      email: 'rohan@example.com',
      whatsapp: '+91 98330 55667',
      approver: 'Rohan Kulkarni',
      status: 'Active',
      clientSince: '2026-12-13',
      projects: ['TESTQ-2026-0002'],
      value: 40499,
      received: 20250,
      dueNow: 0,
      overdue: 0,
      stillToCome: 20249,
      uploadFolder: 'https://drive.google.com/drive/folders/mock-veda-upload',
      fromFolder: 'https://drive.google.com/drive/folders/mock-veda-from',
      state: 'Maharashtra',
      country: 'India',
      gstin: '',
      contacts: [
        { email: 'rohan@example.com', name: 'Rohan Kulkarni', phone: '+91 98330 55667', role: 'Founder', mainApprover: true, status: 'Active' },
        { email: 'ops@example.com', name: 'Sneha Rao', phone: '+91 98330 00001', role: 'Operations', mainApprover: false, status: 'Active' },
      ],
    },
  ];

  const payments: CrmPayment[] = [
    {
      paymentId: 'TESTQ-2026-0002-1',
      quoteNo: 'TESTQ-2026-0002',
      business: 'Veda Roast',
      payment: 'To start',
      sharePct: 50,
      amount: 20250,
      dueWhen: 'On signing',
      dueDate: '2026-12-13',
      workWaits: 'Yes',
      received: 20250,
      balance: 0,
      status: 'Paid',
      method: 'UPI',
      reference: 'UTR-MOCK-1001',
      invoiceNo: 'INV-TEST-001',
      lastReceivedOn: '2026-12-13',
    },
    {
      paymentId: 'TESTQ-2026-0002-2',
      quoteNo: 'TESTQ-2026-0002',
      business: 'Veda Roast',
      payment: 'Before transfer',
      sharePct: 50,
      amount: 20249,
      dueWhen: 'Before transfer',
      dueDate: '',
      workWaits: 'Yes',
      received: 0,
      balance: 20249,
      status: 'Still to come',
      method: '',
      reference: '',
      invoiceNo: '',
      lastReceivedOn: '',
    },
  ];

  const projects: CrmProject[] = [
    {
      quoteNo: 'TESTQ-2026-0002',
      business: 'Veda Roast',
      client: 'Rohan Kulkarni',
      stage: 'Design',
      waitingOn: 'Client',
      timeLeft: '11 d 3 h',
      onTrack: 'Yes',
      paused: true,
      pausedDays: 1,
      workingDays: 15,
      currentLaunchDate: '2027-01-12',
      revisionsUsed: 0,
      revisionLimit: 2,
      nextStep: 'Client approves the design',
      services: ['Shopify store', 'Meta Ads'],
      owner: 'lead@example.com',
      backupOwner: 'owner@example.com',
      uploadFolder: 'https://drive.google.com/drive/folders/mock-veda-upload',
      themeId: '14029938411',
      localFolder: 'veda-roast-theme',
      supportEnds: '',
      checklist: [
        { no: '1', area: 'Content', item: 'Product catalogue CSV & photos', owner: 'Client', blocksLaunch: true, status: 'Done', askedOn: '2026-12-13', daysWaiting: 0, notes: 'Verified in Drive' },
        { no: '2', area: 'Content', item: 'GST & policies text', owner: 'Client', blocksLaunch: true, status: 'Sent by client', askedOn: '2026-12-14', daysWaiting: 3, notes: 'Waiting for team check' },
        { no: '3', area: 'Build', item: 'Configure COD & shipping zones', owner: 'Developer', blocksLaunch: true, status: 'Not started', askedOn: '2026-12-20', daysWaiting: 0, notes: '' },
        { no: '4', area: 'Build', item: 'Verify Meta Pixel + CAPI events', owner: 'Developer', blocksLaunch: true, status: 'Not started', askedOn: '2026-12-20', daysWaiting: 0, notes: '' },
      ],
      changes: [],
      designs: [
        { version: 1, link: 'https://www.figma.com/file/mock-veda-v1', sentOn: '2026-12-27', status: 'Waiting', comment: '', decidedBy: '', decidedOn: '' },
      ],
      messages: [
        { time: '2026-12-27 16:40', from: 'Rohan Kulkarni (WhatsApp)', type: 'Information', text: 'Shared updated logo SVG in folder 5.', by: 'lead@example.com' },
      ],
    },
  ];

  const expenses: CrmExpense[] = [
    { id: 'EXP-1', date: '2026-12-15', item: 'Shopify partner dev app', category: 'Software', amount: 1800, quoteNo: 'TESTQ-2026-0002', vendor: 'Shopify', paidFrom: 'HDFC Business', repeatsMonthly: true, gstClaimable: false },
  ];

  const links = new Map<string, { quoteNo: string; version: number; status: 'Active' | 'Used' | 'Expired'; expiresOn: string }>();
  links.set('demo-kora-link', { quoteNo: 'TESTQ-2026-0001', version: 1, status: 'Active', expiresOn: '2027-01-07' });

  return {
    rev: 1,
    team: settings.team,
    leads,
    quotes,
    clients,
    payments,
    projects,
    expenses,
    settings,
    links,
    codes: new Map(),
    devEmails: [],
  };
}

const g = globalThis as unknown as { __adspeekMockCrm?: MockStore };
function store(): MockStore {
  if (!g.__adspeekMockCrm) g.__adspeekMockCrm = createInitialStore();
  return g.__adspeekMockCrm;
}

export function __resetMockStoreForTests() {
  g.__adspeekMockCrm = createInitialStore();
}

export function __mutateMockMemberForTests(email: string, patch: Partial<{ role: CrmRole; status: 'Active' | 'Off'; sessionVersion: number }>) {
  const m = store().team.find((t) => t.email.toLowerCase() === email.toLowerCase());
  if (m) Object.assign(m, patch);
  store().rev += 1;
}

function nowIso() {
  return new Date().toISOString();
}

export const mockCrmData: CrmData = {
  async getPulse(): Promise<CrmPulse> {
    return {
      rev: store().rev,
      at: nowIso(),
      mode: 'Mock',
      copiedAt: null,
    };
  },

  async checkForNews() {
    return this.getPulse();
  },

  async getMe(email: string): Promise<CrmMe | null> {
    const member = store().team.find((t) => t.email.toLowerCase() === email.toLowerCase());
    if (!member) return null;
    const systems = store().settings.systems.filter(
      (s) => s.status !== 'Off' && (member.role === 'Owner' || s.roles.includes(member.role))
    );
    return {
      email: member.email,
      name: member.name,
      role: member.role,
      status: member.status,
      sessionVersion: member.sessionVersion,
      systems,
    };
  },

  async getOverview(ctx: CrmActionContext): Promise<CrmOverviewData> {
    const s = store();
    const role = ctx.actor.role || 'Sales';
    const todos: CrmOverviewData['todos'] = [];
    if (role === 'Owner' || role === 'Sales') {
      s.leads
        .filter((l) => l.status === 'New' && (role === 'Owner' || l.owner === ctx.actor.email))
        .forEach((l) =>
          todos.push({
            id: `lead-${l.leadId}`,
            title: `Follow up: ${l.business || l.name}`,
            subtitle: `${l.source} · ${l.needs}`,
            href: `/crm/leads/${l.leadId}`,
            urgency: 'high',
          })
        );
    }
    if (role === 'Owner' || role === 'Project lead' || role === 'Developer') {
      s.projects.forEach((p) => {
        const waitingCheck = p.checklist.filter((c) => c.status === 'Sent by client').length;
        if (waitingCheck > 0) {
          todos.push({
            id: `proj-${p.quoteNo}`,
            title: `${p.business}: ${waitingCheck} client upload(s) to verify`,
            subtitle: `Stage: ${p.stage} · ${p.nextStep}`,
            href: `/crm/projects/${p.quoteNo}`,
            urgency: 'normal',
          });
        }
      });
    }
    if (role === 'Owner' || role === 'Accounts') {
      s.payments
        .filter((p) => p.status === 'Due now' || p.status === 'Overdue' || p.status === 'Client says paid')
        .forEach((p) =>
          todos.push({
            id: `pay-${p.paymentId}`,
            title: `Payment ${p.status.toLowerCase()}: ${p.business}`,
            subtitle: `${p.payment} · ₹${p.balance.toLocaleString('en-IN')}`,
            href: `/crm/payments`,
            urgency: 'high',
          })
        );
    }

    const metrics: CrmOverviewData['metrics'] =
      role === 'Project lead' || role === 'Developer'
        ? [
            { label: 'Active projects', value: String(s.projects.filter((p) => p.stage !== 'Closed').length) },
            { label: 'Awaiting client', value: String(s.projects.filter((p) => p.waitingOn === 'Client').length) },
          ]
        : role === 'Sales'
        ? [
            { label: 'Your leads', value: String(s.leads.filter((l) => l.owner === ctx.actor.email).length) },
            { label: 'Open quotes', value: String(s.quotes.filter((q) => q.createdBy === ctx.actor.email && q.status !== 'Won').length) },
          ]
        : [
            { label: 'Received', value: `₹${s.payments.reduce((a, p) => a + p.received, 0).toLocaleString('en-IN')}` },
            { label: 'Still to come', value: `₹${s.payments.reduce((a, p) => a + p.balance, 0).toLocaleString('en-IN')}` },
            { label: 'Active projects', value: String(s.projects.filter((p) => p.stage !== 'Closed').length) },
            { label: 'Open leads', value: String(s.leads.filter((l) => l.status !== 'Won' && l.status !== 'Lost').length) },
          ];

    return { todos, metrics };
  },

  async listLeads(ctx: CrmActionContext): Promise<CrmLead[]> {
    const leads = store().leads;
    if (ctx.actor.role === 'Sales') {
      return leads.filter((l) => !l.owner || l.owner === ctx.actor.email);
    }
    return leads;
  },

  async getLead(ctx: CrmActionContext, leadId: string): Promise<CrmLead | null> {
    const list = await this.listLeads(ctx);
    return list.find((l) => l.leadId === leadId) || null;
  },

  async saveLead(ctx: CrmActionContext, input: Partial<CrmLead>): Promise<{ leadId: string }> {
    const s = store();
    if (input.leadId) {
      const existing = s.leads.find((l) => l.leadId === input.leadId);
      if (!existing) throw new Error('Lead not found');
      if ((input.status === 'Lost' || input.status === 'Junk') && !String(input.lostReason || '').trim()) {
        throw new Error('Lost or Junk requires a reason');
      }
      Object.assign(existing, input);
      existing.history.unshift({
        time: nowIso().slice(0, 16).replace('T', ' '),
        type: 'Updated',
        text: `Status: ${existing.status}`,
        by: ctx.actor.email,
      });
      s.rev += 1;
      return { leadId: existing.leadId };
    }
    const leadId = `TL${String(s.leads.length + 1).padStart(4, '0')}`;
    const created: CrmLead = {
      leadId,
      date: nowIso().slice(0, 10),
      name: input.name || 'Unnamed',
      business: input.business || '',
      email: input.email || '',
      whatsapp: input.whatsapp || '',
      source: input.source || 'Manual',
      campaign: input.campaign || '',
      needs: input.needs || '',
      budget: input.budget || '',
      status: input.status || 'New',
      nextFollowUp: input.nextFollowUp || nowIso().slice(0, 10),
      lostReason: '',
      quoteNo: '',
      notes: input.notes || '',
      website: input.website || '',
      owner: input.owner || ctx.actor.email,
      possibleDuplicateOf: '',
      history: [{ time: nowIso().slice(0, 16).replace('T', ' '), type: 'Created', text: 'Lead added in CRM', by: ctx.actor.email }],
    };
    s.leads.unshift(created);
    s.rev += 1;
    return { leadId };
  },

  async logLeadNote(ctx: CrmActionContext, leadId: string, text: string, type = 'Note'): Promise<void> {
    const l = store().leads.find((x) => x.leadId === leadId);
    if (!l) throw new Error('Lead not found');
    l.history.unshift({ time: nowIso().slice(0, 16).replace('T', ' '), type, text, by: ctx.actor.email });
    store().rev += 1;
  },

  async listQuotes(ctx: CrmActionContext): Promise<CrmQuote[]> {
    let list = store().quotes;
    if (ctx.actor.role === 'Sales') {
      list = list.filter((q) => q.createdBy === ctx.actor.email);
    }
    if (ctx.actor.role === 'Project lead') {
      return list.map((q) => ({
        ...q,
        listPrice: 0,
        discount: 0,
        discountPct: 0,
        oneTime: 0,
        setup: 0,
        monthly: 0,
        gstAmount: 0,
        total: 0,
        items: q.items.map((it) => ({ ...it, listPrice: 0, amount: 0 })),
      }));
    }
    return list;
  },

  async getQuote(ctx: CrmActionContext, quoteNo: string): Promise<CrmQuote | null> {
    const list = await this.listQuotes(ctx);
    return list.find((q) => q.quoteNo === quoteNo) || null;
  },

  async createQuote(ctx, input) {
    const s = store();
    const isRevise = Boolean(input.reviseQuoteNo);
    const parentNo = input.parentQuoteNo || '';
    let quoteNo = input.reviseQuoteNo || `TESTQ-2026-${String(s.quotes.length + 1).padStart(4, '0')}`;
    let version = 1;
    if (isRevise) {
      const prev = s.quotes.find((q) => q.quoteNo === input.reviseQuoteNo);
      if (prev) {
        version = prev.version + 1;
        prev.status = 'Replaced';
      }
    } else if (parentNo) {
      const count = s.quotes.filter((q) => q.parentNo === parentNo).length + 1;
      quoteNo = `${parentNo}-${input.type === 'Extra' ? 'C' : 'U'}${count}`;
    }

    const oneTime = input.items.filter((i) => i.billing === 'One-time').reduce((a, i) => a + i.amount * (i.quantity || 1), 0);
    const setup = input.items.filter((i) => i.billing === 'Setup').reduce((a, i) => a + i.amount * (i.quantity || 1), 0);
    const monthly = input.items.filter((i) => i.billing === 'Monthly').reduce((a, i) => a + i.amount * (i.quantity || 1), 0);
    const listPrice = input.items.filter((i) => i.billing !== 'Monthly').reduce((a, i) => a + i.listPrice * (i.quantity || 1), 0);
    const d = input.discountPct || 0;
    const net = Math.round((oneTime + setup) * (1 - d / 100));
    const gstPct = input.gstPct ?? s.settings.defaultGst;
    const gstAmount = Math.round((net * gstPct) / 100);
    const total = net + gstAmount;

    const client = input.client || { name: 'Existing Client', business: 'Existing Client', email: 'client@example.com', whatsapp: '' };
    const newQuote: CrmQuote = {
      quoteNo,
      version,
      type: parentNo ? (input.type === 'Extra' ? 'Extra' : 'Upgrade') : 'New',
      parentNo,
      date: nowIso().slice(0, 10),
      status: 'Quote sent',
      clientName: client.name,
      business: client.business || client.name,
      email: client.email,
      whatsapp: client.whatsapp || '',
      clientRequest: input.clientRequest || '',
      listPrice,
      discount: listPrice - net,
      discountPct: d,
      discountNote: input.discountNote || '',
      oneTime,
      setup,
      monthly,
      gstPct,
      gstAmount,
      total,
      currency: input.currency || 'INR',
      paymentPlan: input.paymentPlan || s.settings.normalPlan,
      payments: input.payments || [],
      workingDays: input.workingDays || 15,
      extraDays: input.extraDays || 0,
      validUntil: '2027-01-15',
      signedOn: '',
      signedBy: '',
      createdBy: ctx.actor.email,
      internalNotes: input.internalNotes || '',
      items: input.items,
    };
    s.quotes.unshift(newQuote);

    if (input.leadId) {
      const l = s.leads.find((x) => x.leadId === input.leadId);
      if (l) {
        l.status = 'Quote sent';
        l.quoteNo = quoteNo;
      }
    }

    s.rev += 1;
    return { quoteNo, total };
  },

  async createQuoteLink(ctx, quoteNo) {
    const s = store();
    const q = s.quotes.find((x) => x.quoteNo === quoteNo);
    if (!q) throw new Error('Quote not found');
    const token = `tok-${quoteNo.toLowerCase()}-v${q.version}`;
    s.links.set(token, { quoteNo, version: q.version, status: 'Active', expiresOn: q.validUntil });
    q.privateLinkToken = token;
    s.rev += 1;
    return { token };
  },

  async listClients(): Promise<CrmClient[]> {
    return store().clients;
  },

  async getClient(_ctx, clientId): Promise<CrmClient | null> {
    return store().clients.find((c) => c.clientId === clientId) || null;
  },

  async setupClient(_ctx, clientId: string) {
    const c = store().clients.find((x) => x.clientId === clientId);
    if (!c) throw new Error('Client not found');
    if (!c.contacts.some((x) => x.email === c.email)) {
      c.contacts.push({ name: c.name, email: c.email, phone: c.whatsapp, role: 'Main approver', mainApprover: true, status: 'Active' });
    }
    store().rev += 1;
  },

  async addClientContact(_ctx, clientId: string, contact: CrmClientContact) {
    const c = store().clients.find((x) => x.clientId === clientId);
    if (!c) throw new Error('Client not found');
    if (contact.mainApprover) {
      c.contacts.forEach((x) => { x.mainApprover = false; });
      c.approver = contact.name;
      c.email = contact.email;
    }
    c.contacts.push(contact);
    store().rev += 1;
  },

  async clientAddColleague(clientId: string, _email: string, colleague: { name: string; email: string; phone?: string; role?: string }) {
    const c = store().clients.find((x) => x.clientId === clientId);
    if (!c) throw new Error('Client not found');
    c.contacts.push({
      name: colleague.name,
      email: colleague.email,
      phone: colleague.phone || '',
      role: colleague.role || 'Colleague',
      mainApprover: false,
      status: 'Active',
    });
    store().rev += 1;
  },

  async listPayments(ctx: CrmActionContext): Promise<CrmPayment[]> {
    const list = store().payments;
    if (ctx.actor.role === 'Project lead') {
      return list.map((p) => ({ ...p, amount: 0, received: 0, balance: 0 }));
    }
    return list;
  },

  async recordPayment(ctx, input) {
    const s = store();
    input.parts.forEach((part) => {
      const p = s.payments.find((x) => x.paymentId === part.paymentId);
      if (!p) throw new Error(`Payment not found: ${part.paymentId}`);
      if (part.amount > p.balance) throw new Error(`Amount exceeds balance of ₹${p.balance}`);
      p.received += part.amount;
      p.balance = Math.max(0, p.amount - p.received);
      p.status = p.balance === 0 ? 'Paid' : 'Part received';
      p.method = input.method;
      p.reference = input.reference;
      p.lastReceivedOn = input.date;
      if (!p.invoiceNo) p.invoiceNo = `INV-MOCK-${s.rev}`;
    });
    s.rev += 1;
    return { receiptNo: `RCPT-${s.rev}` };
  },

  async listProjects(): Promise<CrmProject[]> {
    return store().projects;
  },

  async getProject(_ctx, quoteNo: string): Promise<CrmProject | null> {
    return store().projects.find((p) => p.quoteNo === quoteNo) || null;
  },

  async stepProject(ctx, quoteNo: string, step: string) {
    const p = store().projects.find((x) => x.quoteNo === quoteNo);
    if (!p) throw new Error('Project not found');
    const order: Record<string, { from: CrmProject['stage']; to: CrmProject['stage']; next: string; wait: string }> = {
      'Content complete': { from: 'Content', to: 'Design', next: 'Prepare the design', wait: 'Us' },
      'Send design': { from: 'Design', to: 'Design', next: 'Client approves the design', wait: 'Client' },
      'Design approved': { from: 'Design', to: 'Design', next: 'Start build', wait: 'Us' },
      'Start build': { from: 'Design', to: 'Build', next: 'Build and test', wait: 'Us' },
      'Send preview': { from: 'Build', to: 'Approve', next: 'Client checks preview', wait: 'Client' },
      'Preview approved': { from: 'Approve', to: 'Launch', next: 'Collect final payment, then transfer', wait: 'Us' },
      'Store transferred': { from: 'Launch', to: 'Handover', next: 'Client accepts store', wait: 'Client' },
      'Send handover': { from: 'Handover', to: 'Support', next: 'Free fixes for 15 days', wait: 'Nobody' },
    };
    const rule = order[step];
    if (!rule) throw new Error(`Unknown step: ${step}`);
    if (p.stage !== rule.from) throw new Error(`Cannot run "${step}" from stage "${p.stage}"`);
    p.stage = rule.to;
    p.nextStep = rule.next;
    p.waitingOn = rule.wait;
    store().rev += 1;
    return { message: `${step} recorded by ${ctx.actor.name}` };
  },

  async overrideProject(ctx, quoteNo, toStage, reason) {
    const p = store().projects.find((x) => x.quoteNo === quoteNo);
    if (!p) throw new Error('Project not found');
    if (!reason.trim()) throw new Error('Reason is required');
    p.stage = toStage;
    p.nextStep = `Override by ${ctx.actor.name}: ${reason}`;
    store().rev += 1;
  },

  async cancelProject(_ctx, quoteNo, reason) {
    const s = store();
    const p = s.projects.find((x) => x.quoteNo === quoteNo);
    if (!p) throw new Error('Project not found');
    if (!reason.trim()) throw new Error('Reason is required');
    p.stage = 'Closed';
    p.nextStep = `Cancelled: ${reason}`;
    p.waitingOn = 'Nobody';
    s.payments.filter((x) => x.quoteNo === quoteNo && x.balance > 0).forEach((x) => { x.status = 'Cancelled'; });
    s.rev += 1;
  },

  async setChecklistItem(_ctx, quoteNo, no, status: CrmChecklistItem['status']) {
    const p = store().projects.find((x) => x.quoteNo === quoteNo);
    if (!p) throw new Error('Project not found');
    const item = p.checklist.find((c) => c.no === no);
    if (!item) throw new Error('Checklist item not found');
    item.status = status;
    if (status === 'Done') item.daysWaiting = 0;
    store().rev += 1;
  },

  async addChangeRequest(_ctx, quoteNo, input) {
    const p = store().projects.find((x) => x.quoteNo === quoteNo);
    if (!p) throw new Error('Project not found');
    const item: CrmChange = {
      id: `CHG-${p.changes.length + 1}`,
      date: nowIso().slice(0, 10),
      quoteNo,
      whatWasAsked: input.whatWasAsked,
      askedBy: 'Client',
      type: input.type,
      extraPrice: input.extraPrice,
      status: input.type === 'Paid extra' ? 'Quote needed' : 'Open',
      linkedQuote: '',
    };
    p.changes.unshift(item);
    if (input.type === 'Included round') p.revisionsUsed += 1;
    store().rev += 1;
  },

  async sendDesignVersion(_ctx, quoteNo, link) {
    const p = store().projects.find((x) => x.quoteNo === quoteNo);
    if (!p) throw new Error('Project not found');
    const v = p.designs.length + 1;
    p.designs.unshift({ version: v, link, sentOn: nowIso().slice(0, 10), status: 'Waiting', comment: '', decidedBy: '', decidedOn: '' });
    p.stage = 'Design';
    p.waitingOn = 'Client';
    p.nextStep = 'Client approves the design';
    store().rev += 1;
  },

  async addProjectMessage(ctx, quoteNo, msg) {
    const p = store().projects.find((x) => x.quoteNo === quoteNo);
    if (!p) throw new Error('Project not found');
    p.messages.unshift({ time: nowIso().slice(0, 16).replace('T', ' '), from: msg.from, type: msg.type, text: msg.text, by: ctx.actor.email });
    store().rev += 1;
  },

  async replyClientRequest(_ctx, quoteNo, index, reply) {
    const p = store().projects.find((x) => x.quoteNo === quoteNo);
    if (!p) throw new Error('Project not found');
    if (p.requests && p.requests[index]) {
      p.requests[index].reply = reply;
      p.requests[index].status = 'Done';
    }
    store().rev += 1;
  },

  async listExpenses(): Promise<CrmExpense[]> {
    return store().expenses;
  },

  async addExpense(_ctx, exp) {
    const id = `EXP-${store().expenses.length + 1}`;
    store().expenses.unshift({ ...exp, id });
    store().rev += 1;
    return { id };
  },

  async getSettings(): Promise<CrmSettingsData> {
    return store().settings;
  },

  async saveSettings(_ctx, patch) {
    Object.assign(store().settings, patch);
    store().rev += 1;
  },

  async requestClientCode(email: string) {
    const s = store();
    const client = s.clients.find((c) => c.email.toLowerCase() === email.toLowerCase() || c.contacts.some((ct) => ct.email.toLowerCase() === email.toLowerCase() && ct.status === 'Active'));
    if (client) {
      const code = '123456';
      s.codes.set(email.toLowerCase(), { code, email: email.toLowerCase(), clientId: client.clientId, name: client.name, exp: Date.now() + 600_000, tries: 0 });
      s.devEmails.unshift({
        id: `mail-${Date.now()}`,
        at: nowIso(),
        to: email,
        subject: `Your AdsPeek sign-in code: ${code}`,
        body: `Your 6-digit sign-in code is ${code}. Valid for 10 minutes.`,
      });
    }
    return { message: 'If this email is registered, a code is on its way.' };
  },

  async verifyClientCode(email: string, code: string) {
    const s = store();
    const rec = s.codes.get(email.toLowerCase());
    if (!rec || Date.now() > rec.exp || rec.tries >= 5) return null;
    if (rec.code !== code.trim()) {
      rec.tries += 1;
      return null;
    }
    s.codes.delete(email.toLowerCase());
    return { clientId: rec.clientId, name: rec.name, email: rec.email };
  },

  async getClientPortalHome(clientId: string) {
    const s = store();
    const client = s.clients.find((c) => c.clientId === clientId);
    if (!client) return null;
    const projects = s.projects.filter((p) => client.projects.includes(p.quoteNo));
    const payments = s.payments.filter((p) => client.projects.includes(p.quoteNo));
    const quotes = s.quotes.filter((q) => client.projects.includes(q.quoteNo));
    return { client, projects, payments, quotes };
  },

  async clientMarkTodoSent(clientId, quoteNo, no) {
    const s = store();
    const client = s.clients.find((c) => c.clientId === clientId);
    if (!client || !client.projects.includes(quoteNo)) throw new Error('Forbidden');
    const proj = s.projects.find((p) => p.quoteNo === quoteNo);
    const item = proj?.checklist.find((c) => c.no === no);
    if (!item) throw new Error('Not found');
    item.status = 'Sent by client';
    s.rev += 1;
  },

  async clientDecideDesign(clientId, email, quoteNo, decision, comment) {
    const s = store();
    const client = s.clients.find((c) => c.clientId === clientId);
    if (!client || !client.projects.includes(quoteNo)) throw new Error('Forbidden');
    const contact = client.contacts.find((c) => c.email.toLowerCase() === email.toLowerCase());
    if (!contact?.mainApprover && client.email.toLowerCase() !== email.toLowerCase()) {
      throw new Error('Only the main approver can approve');
    }
    const proj = s.projects.find((p) => p.quoteNo === quoteNo);
    if (!proj) throw new Error('Not found');
    const latest = proj.designs[0];
    if (latest) {
      latest.status = decision === 'approve' ? 'Approved' : 'Changes requested';
      latest.comment = comment || '';
      latest.decidedBy = email;
      latest.decidedOn = nowIso().slice(0, 10);
    }
    if (decision === 'approve') {
      proj.nextStep = 'Start build';
    } else {
      proj.revisionsUsed += 1;
    }
    s.rev += 1;
  },

  async clientReportPaid(clientId, paymentId, reference) {
    const s = store();
    const client = s.clients.find((c) => c.clientId === clientId);
    const p = s.payments.find((x) => x.paymentId === paymentId);
    if (!client || !p || !client.projects.includes(p.quoteNo)) throw new Error('Forbidden');
    p.status = 'Client says paid';
    p.clientClaimRef = reference;
    s.rev += 1;
  },

  async clientAddRequest(clientId, quoteNo, text) {
    const s = store();
    const client = s.clients.find((c) => c.clientId === clientId);
    if (!client || !client.projects.includes(quoteNo)) throw new Error('Forbidden');
    const p = s.projects.find((x) => x.quoteNo === quoteNo);
    p?.changes.unshift({
      id: `CHG-${p.changes.length + 1}`,
      date: nowIso().slice(0, 10),
      quoteNo,
      whatWasAsked: text,
      askedBy: client.name,
      type: 'Bug',
      extraPrice: 0,
      status: 'Open',
      linkedQuote: '',
    });
    s.rev += 1;
  },

  async getQuoteByLink(token: string) {
    const s = store();
    const link = s.links.get(token);
    if (!link) throw new Error('Invalid link');
    const quote = s.quotes.find((q) => q.quoteNo === link.quoteNo);
    if (!quote) throw new Error('Quote not found');
    if (quote.version !== link.version) {
      return { quote, status: 'outdated', newerQuoteNo: quote.quoteNo };
    }
    if (link.status === 'Expired') return { quote, status: 'expired' };
    return { quote, status: 'active' };
  },

  async acceptQuoteByLink(token, input) {
    const s = store();
    const link = s.links.get(token);
    if (!link) throw new Error('Invalid link');
    const quote = s.quotes.find((q) => q.quoteNo === link.quoteNo);
    if (!quote) throw new Error('Quote not found');
    if (quote.version !== link.version) throw new Error('This quote was updated');
    if (!input.name.trim() || !input.agreed) throw new Error('Name and checkbox required');
    quote.status = 'Won';
    quote.signedOn = nowIso().slice(0, 10);
    quote.signedBy = `${input.name} (${input.email})`;
    link.status = 'Used';
    s.rev += 1;
    return { quoteNo: quote.quoteNo, version: quote.version };
  },

  async listDevEmails(): Promise<CrmDevMail[]> {
    return store().devEmails;
  },
};
