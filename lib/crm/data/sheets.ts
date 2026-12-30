import { z } from 'zod';
import { getCrmScriptConfig } from '@/lib/crm/env';
import { forgetReads, rememberedRead } from './read-cache';
import {
  mapClient,
  mapExpense,
  mapLead,
  mapPayment,
  mapProject,
  mapQuote,
  mapQuoteItem,
  mapQuotePaymentPart,
  overviewSchema,
  settingsSchema,
} from './mappers';
import {
  CrmActionContext,
  CrmClient,
  CrmData,
  CrmExpense,
  CrmLead,
  CrmMe,
  CrmOverviewData,
  CrmPayment,
  CrmProject,
  CrmPulse,
  CrmQuote,
  CrmSettingsData,
  crmMeSchema,
  crmPulseSchema,
} from './types';

const scriptEnvelopeSchema = z.object({
  ok: z.boolean(),
  rev: z.number().optional(),
  at: z.string().optional(),
  mode: z.enum(['Copy', 'Test', 'Live', 'Mock']).optional(),
  copiedAt: z.string().nullable().optional(),
  code: z.string().optional(),
  error: z.string().optional(),
  data: z.unknown().optional(),
});

let pulseCache: { value: CrmPulse; expiresAt: number } | null = null;
const scopedCache = new Map<string, { value: unknown; rev: number }>();

/** The script answered, but refused. Different from Google not answering at all. */
class ScriptSaidNo extends Error {}

async function callScript(
  action: string,
  opts: {
    actor?: { kind: string; email?: string; clientId?: string };
    data?: Record<string, unknown>;
    requestId?: string;
    isWrite?: boolean;
  }
): Promise<z.infer<typeof scriptEnvelopeSchema>> {
  const { url, token } = getCrmScriptConfig();
  if (!url || !token) {
    throw new Error('CRM_SCRIPT_URL or CRM_SCRIPT_TOKEN is not configured');
  }

  const body = JSON.stringify({
    token,
    v: 1,
    action,
    requestId: opts.requestId,
    actor: opts.actor || { kind: 'team' },
    data: opts.data || {},
  });

  const maxAttempts = opts.isWrite ? (opts.requestId ? 2 : 1) : 2;
  let lastError: unknown = null;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25_000);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body,
        redirect: 'follow',
        signal: controller.signal,
        cache: 'no-store',
      });
      const json = await res.json();
      const parsed = scriptEnvelopeSchema.parse(json);
      if (!parsed.ok) {
        throw new ScriptSaidNo(parsed.error || parsed.code || 'Workspace script error');
      }
      if (opts.isWrite) forgetReads();
      return parsed;
    } catch (err) {
      lastError = err;
      const isAbort = err instanceof Error && err.name === 'AbortError';
      if (!isAbort || attempt + 1 >= maxAttempts) break;
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Workspace request failed');
}

const MINUTE = 60_000;
const TEN_MINUTES = 10 * MINUTE;
const ONE_DAY = 24 * 60 * MINUTE;

type Envelope = z.infer<typeof scriptEnvelopeSchema>;
type Actor = { kind: string; email?: string; role?: string };

const bundleSchema = z.object({
  parts: z.record(z.object({ ok: z.boolean(), data: z.unknown().optional(), error: z.string().optional() })),
});

/**
 * How old an answer may be and still be shown first. The owner's own access cannot be taken away,
 * so the owner sees the last data at once. For anyone else access is checked again after 5 minutes.
 */
function bundleMaxAge(email: string) {
  const owner = (process.env.CRM_OWNER_EMAIL || '').trim().toLowerCase();
  return owner && owner === email ? ONE_DAY : 5 * MINUTE;
}

let noBundleUntil = 0;

/** Everything a person may see, in one trip. Undefined when the script is older and cannot do this yet. */
async function readBundle(actor: Actor) {
  const email = (actor.email ?? '').trim().toLowerCase();
  if (!email || Date.now() < noBundleUntil) return undefined;
  try {
    return await rememberedRead(['crm.bundle', email], bundleMaxAge(email), async () => {
      const res = await callScript('crm.bundle', { actor: { kind: 'team', email }, isWrite: false });
      return { ...res, data: bundleSchema.parse(res.data) };
    });
  } catch (err) {
    // The person has no access, or the script is older: ask the old way, which gives the exact answer.
    if (!(err instanceof ScriptSaidNo) && !(err instanceof z.ZodError)) throw err;
    if (!/access/i.test(err.message)) noBundleUntil = Date.now() + 5 * MINUTE;
    return undefined;
  }
}

/** One part of the bundle, or the same question asked alone. Undefined only without a shared store (unit tests). */
async function readPart(action: string, actor: Actor, maxAgeMs = TEN_MINUTES): Promise<Pick<Envelope, 'data'> | undefined> {
  const bundle = await readBundle(actor);
  const part = bundle?.value.data.parts[action];
  if (part) {
    if (!part.ok) throw new ScriptSaidNo(part.error || 'Workspace script error');
    return { data: part.data };
  }
  const alone = await rememberedRead([action, actor.role ?? '', (actor.email ?? '').toLowerCase()], maxAgeMs, () =>
    callScript(action, { actor, isWrite: false })
  );
  return alone?.value;
}

async function readScript(action: string, actor: Actor, maxAgeMs = TEN_MINUTES): Promise<Pick<Envelope, 'data'>> {
  return (await readPart(action, actor, maxAgeMs)) ?? callScript(action, { actor, isWrite: false });
}

async function cachedRead<T>(
  cacheKey: string,
  rev: number,
  loader: () => Promise<T>
): Promise<T> {
  const hit = scopedCache.get(cacheKey);
  if (hit && hit.rev === rev) return hit.value as T;
  const val = await loader();
  scopedCache.set(cacheKey, { value: val, rev });
  return val;
}

const rowsFrom = (data: unknown, key: string): Record<string, unknown>[] => {
  const d = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>;
  const list = d[key];
  return Array.isArray(list) ? (list as Record<string, unknown>[]) : [];
};

const toPulse = (res: Pick<Envelope, 'rev' | 'at' | 'mode' | 'copiedAt'>): CrmPulse =>
  crmPulseSchema.parse({
    rev: res.rev ?? 1,
    at: res.at ?? new Date().toISOString(),
    mode: res.mode ?? 'Copy',
    copiedAt: res.copiedAt ?? null,
  });

export const sheetsCrmData: CrmData = {
  async getPulse(ctx?: CrmActionContext): Promise<CrmPulse> {
    const remembered =
      (ctx && (await readBundle(ctx.actor))) ||
      (await rememberedRead(['crm.pulse'], TEN_MINUTES, () => callScript('crm.pulse', { isWrite: false })));
    if (remembered) {
      return { ...toPulse(remembered.value), savedAt: remembered.savedAt, ageMs: Date.now() - remembered.savedAt };
    }
    if (pulseCache && Date.now() < pulseCache.expiresAt) {
      return pulseCache.value;
    }
    const pulse = toPulse(await callScript('crm.pulse', { isWrite: false }));
    pulseCache = { value: pulse, expiresAt: Date.now() + 10_000 };
    return pulse;
  },

  async checkForNews(shownRev: number): Promise<CrmPulse> {
    const pulse = toPulse(await callScript('crm.pulse', { isWrite: false }));
    if (pulse.rev !== shownRev) {
      pulseCache = null;
      forgetReads();
    }
    return pulse;
  },

  async getMe(email: string): Promise<CrmMe | null> {
    try {
      const res = await readScript('crm.me', { kind: 'team', email }, 5 * MINUTE);
      const d = (res.data || {}) as Record<string, unknown>;
      return crmMeSchema.parse({
        email: d.email || email,
        name: d.name || email,
        role: d.role || 'Sales',
        status: d.status || 'Active',
        sessionVersion: Number(d.sessionVersion || 1),
        systems: Array.isArray(d.systems) ? d.systems : [],
      });
    } catch {
      return null;
    }
  },

  async getOverview(ctx: CrmActionContext): Promise<CrmOverviewData> {
    const res = await readScript('crm.overview', ctx.actor);
    return overviewSchema.parse(res.data || { todos: [], metrics: [] });
  },

  async listLeads(ctx: CrmActionContext): Promise<CrmLead[]> {
    const remembered = await readPart('crm.leads.list', ctx.actor);
    if (remembered) return rowsFrom(remembered.data, 'leads').map(mapLead);
    const pulse = await this.getPulse();
    return cachedRead(`leads:${ctx.actor.role}:${ctx.actor.email}`, pulse.rev, async () => {
      const res = await callScript('crm.leads.list', { actor: ctx.actor, isWrite: false });
      return rowsFrom(res.data, 'leads').map(mapLead);
    });
  },

  async getLead(ctx, leadId): Promise<CrmLead | null> {
    const list = await this.listLeads(ctx);
    return list.find((l) => l.leadId === leadId) || null;
  },

  async saveLead(ctx, input) {
    const res = await callScript('crm.lead.save', {
      actor: ctx.actor,
      data: input as Record<string, unknown>,
      requestId: ctx.requestId,
      isWrite: true,
    });
    pulseCache = null;
    return z.object({ leadId: z.string() }).parse(res.data);
  },

  async logLeadNote(ctx, leadId, text, type = 'Note') {
    await callScript('crm.lead.log', {
      actor: ctx.actor,
      data: { leadId, text, type },
      requestId: ctx.requestId,
      isWrite: true,
    });
    pulseCache = null;
  },

  async listQuotes(ctx): Promise<CrmQuote[]> {
    const remembered = await readPart('crm.quotes.list', ctx.actor);
    if (remembered) return rowsFrom(remembered.data, 'quotes').map(mapQuote);
    const pulse = await this.getPulse();
    return cachedRead(`quotes:${ctx.actor.role}:${ctx.actor.email}`, pulse.rev, async () => {
      const res = await callScript('crm.quotes.list', { actor: ctx.actor, isWrite: false });
      return rowsFrom(res.data, 'quotes').map(mapQuote);
    });
  },

  async getQuote(ctx, quoteNo): Promise<CrmQuote | null> {
    const list = await this.listQuotes(ctx);
    const matches = list.filter((q) => q.quoteNo === quoteNo);
    if (matches.length === 0) return null;
    const active = matches.filter((q) => q.status !== 'Replaced');
    const pool = active.length > 0 ? active : matches;
    return pool.sort((a, b) => b.version - a.version)[0] || null;
  },

  async createQuote(ctx, input) {
    const res = await callScript('crm.quote.create', {
      actor: ctx.actor,
      data: input as unknown as Record<string, unknown>,
      requestId: ctx.requestId,
      isWrite: true,
    });
    pulseCache = null;
    return z.object({ quoteNo: z.string(), total: z.number().default(0) }).parse(res.data);
  },

  async createQuoteLink(ctx, quoteNo) {
    const res = await callScript('crm.quote.link', {
      actor: ctx.actor,
      data: { quoteNo },
      requestId: ctx.requestId,
      isWrite: true,
    });
    return z.object({ token: z.string() }).parse(res.data);
  },

  async listClients(ctx): Promise<CrmClient[]> {
    const remembered = await readPart('crm.clients.list', ctx.actor);
    if (remembered) return rowsFrom(remembered.data, 'clients').map(mapClient);
    const pulse = await this.getPulse();
    return cachedRead(`clients:${ctx.actor.role}:${ctx.actor.email}`, pulse.rev, async () => {
      const res = await callScript('crm.clients.list', { actor: ctx.actor, isWrite: false });
      return rowsFrom(res.data, 'clients').map(mapClient);
    });
  },

  async getClient(ctx, clientId): Promise<CrmClient | null> {
    const list = await this.listClients(ctx);
    return list.find((c) => c.clientId === clientId) || null;
  },

  async setupClient(ctx, clientId) {
    await callScript('crm.client.setup', { actor: ctx.actor, data: { clientId }, requestId: ctx.requestId, isWrite: true });
    pulseCache = null;
  },

  async addClientContact(ctx, clientId, contact) {
    await callScript('crm.client.save', {
      actor: ctx.actor,
      data: { clientId, contact },
      requestId: ctx.requestId,
      isWrite: true,
    });
    pulseCache = null;
  },

  async listPayments(ctx): Promise<CrmPayment[]> {
    const remembered = await readPart('crm.payments.list', ctx.actor);
    if (remembered) return rowsFrom(remembered.data, 'payments').map(mapPayment);
    const pulse = await this.getPulse();
    return cachedRead(`payments:${ctx.actor.role}:${ctx.actor.email}`, pulse.rev, async () => {
      const res = await callScript('crm.payments.list', { actor: ctx.actor, isWrite: false });
      return rowsFrom(res.data, 'payments').map(mapPayment);
    });
  },

  async recordPayment(ctx, input) {
    const res = await callScript('crm.payment.record', {
      actor: ctx.actor,
      data: input as unknown as Record<string, unknown>,
      requestId: ctx.requestId,
      isWrite: true,
    });
    pulseCache = null;
    const d = (res.data || {}) as Record<string, unknown>;
    return { receiptNo: String(d.receiptNo || '') };
  },

  async listProjects(ctx): Promise<CrmProject[]> {
    const remembered = await readPart('crm.projects.list', ctx.actor);
    if (remembered) return rowsFrom(remembered.data, 'projects').map(mapProject);
    const pulse = await this.getPulse();
    return cachedRead(`projects:${ctx.actor.role}:${ctx.actor.email}`, pulse.rev, async () => {
      const res = await callScript('crm.projects.list', { actor: ctx.actor, isWrite: false });
      return rowsFrom(res.data, 'projects').map(mapProject);
    });
  },

  async getProject(ctx, quoteNo): Promise<CrmProject | null> {
    const list = await this.listProjects(ctx);
    return list.find((p) => p.quoteNo === quoteNo) || null;
  },

  async stepProject(ctx, quoteNo, step) {
    const res = await callScript('crm.project.step', {
      actor: ctx.actor,
      data: { quoteNo, step },
      requestId: ctx.requestId,
      isWrite: true,
    });
    pulseCache = null;
    return z.object({ message: z.string() }).parse(res.data);
  },

  async overrideProject(ctx, quoteNo, toStage, reason) {
    await callScript('crm.project.override', {
      actor: ctx.actor,
      data: { quoteNo, toStage, reason },
      requestId: ctx.requestId,
      isWrite: true,
    });
    pulseCache = null;
  },

  async cancelProject(ctx, quoteNo, reason, refundRule, refundAmount) {
    await callScript('crm.project.cancel', {
      actor: ctx.actor,
      data: { quoteNo, reason, refundRule, refundAmount },
      requestId: ctx.requestId,
      isWrite: true,
    });
    pulseCache = null;
  },

  async setChecklistItem(ctx, quoteNo, no, status) {
    await callScript('crm.checklist.set', {
      actor: ctx.actor,
      data: { quoteNo, no, status },
      requestId: ctx.requestId,
      isWrite: true,
    });
    pulseCache = null;
  },

  async addChangeRequest(ctx, quoteNo, input) {
    await callScript('crm.change.add', {
      actor: ctx.actor,
      data: { quoteNo, ...input },
      requestId: ctx.requestId,
      isWrite: true,
    });
    pulseCache = null;
  },

  async sendDesignVersion(ctx, quoteNo, link) {
    await callScript('crm.design.send', {
      actor: ctx.actor,
      data: { quoteNo, link },
      requestId: ctx.requestId,
      isWrite: true,
    });
    pulseCache = null;
  },

  async addProjectMessage(ctx, quoteNo, msg) {
    await callScript('crm.project.message', {
      actor: ctx.actor,
      data: { quoteNo, ...msg },
      requestId: ctx.requestId,
      isWrite: true,
    });
    pulseCache = null;
  },

  async replyClientRequest(ctx, quoteNo, index, reply) {
    await callScript('crm.request.reply', {
      actor: ctx.actor,
      data: { quoteNo, index, reply },
      requestId: ctx.requestId,
      isWrite: true,
    });
    pulseCache = null;
  },

  async listExpenses(ctx): Promise<CrmExpense[]> {
    const res = await readScript('crm.expenses.list', ctx.actor);
    return rowsFrom(res.data, 'expenses').map(mapExpense);
  },

  async addExpense(ctx, exp) {
    const res = await callScript('crm.expenses.add', {
      actor: ctx.actor,
      data: exp as unknown as Record<string, unknown>,
      requestId: ctx.requestId,
      isWrite: true,
    });
    pulseCache = null;
    return z.object({ id: z.string() }).parse(res.data);
  },

  async getSettings(ctx): Promise<CrmSettingsData> {
    const res = await readScript('crm.settings.get', ctx.actor);
    return settingsSchema.parse(res.data);
  },

  async saveSettings(ctx, patch) {
    await callScript('crm.settings.save', {
      actor: ctx.actor,
      data: patch as unknown as Record<string, unknown>,
      requestId: ctx.requestId,
      isWrite: true,
    });
    pulseCache = null;
  },

  async requestClientCode(email, ip) {
    const res = await callScript('client.code.request', {
      actor: { kind: 'client', email },
      data: { email, ip },
      isWrite: true,
    });
    return z.object({ message: z.string() }).parse(res.data);
  },

  async verifyClientCode(email, code) {
    try {
      const res = await callScript('client.code.verify', {
        actor: { kind: 'client', email },
        data: { email, code },
        isWrite: true,
      });
      return z.object({ clientId: z.string(), name: z.string(), email: z.string() }).parse(res.data);
    } catch {
      return null;
    }
  },

  async getClientPortalHome(clientId, email) {
    const res = await callScript('client.home', {
      actor: { kind: 'client', clientId, ...(email ? { email } : {}) },
      isWrite: false,
    });
    const d = (res.data || {}) as Record<string, unknown>;
    if (!d.client) return null;
    return {
      client: mapClient(d.client as Record<string, unknown>),
      projects: rowsFrom(d, 'projects').map(mapProject),
      payments: rowsFrom(d, 'payments').map(mapPayment),
      quotes: rowsFrom(d, 'quotes').map(mapQuote),
    };
  },

  async clientMarkTodoSent(clientId, quoteNo, no) {
    await callScript('client.todo.sent', {
      actor: { kind: 'client', clientId },
      data: { quoteNo, no },
      isWrite: true,
    });
  },

  async clientDecideDesign(clientId, email, quoteNo, decision, comment) {
    await callScript('client.design.decide', {
      actor: { kind: 'client', email, clientId },
      data: { quoteNo, decision, comment },
      isWrite: true,
    });
  },

  async clientReportPaid(clientId, paymentId, reference) {
    await callScript('client.request.add', {
      actor: { kind: 'client', clientId },
      data: { type: 'Payment claim', paymentId, reference },
      isWrite: true,
    });
  },

  async clientAddRequest(clientId, quoteNo, text) {
    await callScript('client.request.add', {
      actor: { kind: 'client', clientId },
      data: { quoteNo, text },
      isWrite: true,
    });
  },

  async clientAddColleague(clientId, email, colleague) {
    await callScript('client.colleague.add', {
      actor: { kind: 'client', clientId, email },
      data: colleague,
      isWrite: true,
    });
  },

  async getQuoteByLink(token) {
    try {
      const res = await callScript('link.quote.get', {
        actor: { kind: 'link' },
        data: { token },
        isWrite: false,
      });
      const d = (res.data || {}) as Record<string, unknown>;
      const q = mapQuote((d.quote || {}) as Record<string, unknown>);
      q.items = rowsFrom(d, 'items').map(mapQuoteItem);
      q.payments = rowsFrom(d, 'payments').map(mapQuotePaymentPart);
      return { quote: q, status: d.status === 'accepted' ? 'accepted' : 'active' };
    } catch {
      return {
        quote: mapQuote({}),
        status: 'invalid',
      };
    }
  },

  async acceptQuoteByLink(token, input) {
    const res = await callScript('link.quote.accept', {
      actor: { kind: 'link' },
      data: { token, ...input },
      isWrite: true,
    });
    const d = (res.data || {}) as Record<string, unknown>;
    return {
      quoteNo: String(d.quoteNo || ''),
      version: Number(d.version || 1),
    };
  },

  async listDevEmails() {
    return [];
  },
};
