// AdsPeek CRM Engine (no sheet IDs, no secrets)

let CRM_ACTOR_ = '';
let CRM_INITED_ = false;

const CRM_NEW_TABS_ = {
  Team: { book: 'settings', head: ['Email', 'Name', 'Role', 'Status', 'Session version', 'Added on', 'Last active', 'Notes'] },
  Roles: { book: 'settings', head: ['Role', 'Area', 'See', 'Do', 'Scope'] },
  'Service steps': { book: 'settings', head: ['Service', 'Item ID', 'Kind', 'No', 'Area', 'Text', 'Owner', 'Due step', 'Blocks launch', 'Client text', 'Active'] },
  Systems: { book: 'settings', head: ['Key', 'Name', 'Menu group', 'Route', 'Status', 'Roles', 'Version', 'Last OK', 'Notes'] },
  'Client access': { book: 'clients', head: ['Client ID', 'Email', 'Name', 'Level', 'Status', 'Session version', 'Added by', 'Added on', 'Last active'] },
  Contacts: { book: 'clients', head: ['Client ID', 'Email', 'Name', 'Phone', 'Role', 'Main approver', 'Status', 'Added on', 'Added by'] },
  Links: { book: 'quotes', head: ['Link hash', 'Kind', 'Quote No', 'Version', 'Expires on', 'Used on', 'Created by', 'Created on', 'Status'] },
  'Payment plan changes': { book: 'payments', head: ['Time', 'Quote No', 'Before', 'After', 'Reason', 'Approved by client on', 'By'] },
  'Credit notes': { book: 'payments', head: ['Credit No', 'Date', 'Quote No', 'Payment ID', 'Amount', 'Reason', 'By'] },
  'Design versions': { book: 'projects', head: ['Quote No', 'Version', 'Link', 'Sent on', 'Status', 'Client comment', 'Decided by', 'Decided on'] },
  'Client requests': { book: 'projects', head: ['Time', 'Quote No', 'Client ID', 'Type', 'Text', 'Status', 'Reply', 'Linked quote'] },
  Pauses: { book: 'projects', head: ['Time', 'Quote No', 'Who', 'Why', 'From', 'To', 'Days'] },
  Messages: { book: 'projects', head: ['Time', 'Quote No', 'Lead ID', 'From', 'Type', 'Text', 'File link', 'Checklist item', 'By'] },
  Events: { book: 'main', head: ['Event ID', 'Time', 'Type', 'Quote No', 'Client ID', 'Actor', 'Summary', 'Data', 'Handled by'] },
  Checklist: { book: 'delivery', head: ['Quote No', 'Business', 'No', 'Area', 'Item', 'Owner', 'Blocks launch', 'Status', 'Asked on', 'Days waiting', 'Notes or link', 'Done on', 'Done by'] },
  Changes: { book: 'delivery', head: ['Date', 'Quote No', 'Business', 'What was asked', 'Asked by', 'Type', 'What happens', 'Extra price (\u20B9)', 'Status', 'Notes'] }
};

function crmInit_() {
  if (CRM_INITED_) return;
  CRM_INITED_ = true;
  if (typeof FILES !== 'undefined' && !FILES.delivery) {
    try {
      const id = PropertiesService.getScriptProperties().getProperty('DELIVERY_SHEET_ID');
      if (id) FILES.delivery = id;
    } catch (e) {}
  }
  if (typeof SCHEMA !== 'undefined') {
    Object.keys(CRM_NEW_TABS_).forEach(function (k) {
      if (!SCHEMA[k]) SCHEMA[k] = CRM_NEW_TABS_[k];
    });
  }
}

function getRev_() {
  try {
    return Number(PropertiesService.getScriptProperties().getProperty('CRM_REV') || '1');
  } catch (e) {
    return 1;
  }
}

function bumpRev_() {
  try {
    const props = PropertiesService.getScriptProperties();
    const next = Number(props.getProperty('CRM_REV') || '1') + 1;
    if (typeof props.setProperty === 'function') props.setProperty('CRM_REV', String(next));
    return next;
  } catch (e) {
    return 1;
  }
}

function crmDateOnly_(d) {
  if (!d) return '';
  const x = d instanceof Date ? d : new Date(d);
  if (isNaN(x.getTime())) return String(d);
  return Utilities.formatDate(x, 'Asia/Kolkata', 'yyyy-MM-dd');
}

function crmNowIso_() {
  return Utilities.formatDate(new Date(), 'Asia/Kolkata', "yyyy-MM-dd'T'HH:mm:ss'+05:30'");
}

function crmErr_(code, msg) {
  return json_({ ok: false, code: code, error: msg, rev: getRev_() });
}

function crmOk_(data) {
  return json_({
    ok: true,
    rev: getRev_(),
    at: crmNowIso_(),
    mode: mode_(),
    copiedAt: mode_() === 'Copy' ? crmNowIso_() : null,
    data: data || {}
  });
}

function crmHash_(str) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(str));
  return bytes.map(function (b) {
    const v = b < 0 ? b + 256 : b;
    return (v < 16 ? '0' : '') + v.toString(16);
  }).join('');
}

function crmIsWrite_(action) {
  const reads = [
    'crm.pulse', 'crm.me', 'crm.overview', 'crm.leads.list', 'crm.lead.get',
    'crm.quotes.list', 'crm.quote.get', 'crm.clients.list', 'crm.client.get',
    'crm.payments.list', 'crm.projects.list', 'crm.project.get',
    'crm.expenses.list', 'crm.reports.get', 'crm.monthly.list',
    'crm.settings.get', 'crm.team.list', 'crm.services.list', 'crm.systems.list',
    'client.home', 'link.quote.get'
  ];
  return reads.indexOf(action) < 0;
}

function crmActionArea_(action) {
  if (action.indexOf('crm.lead') === 0) return { area: 'Leads', op: action.match(/list|get/) ? 'See' : 'Do' };
  if (action.indexOf('crm.quote') === 0 || action === 'crm.plan.change') return { area: 'Quotes', op: action.match(/list|get/) ? 'See' : 'Do' };
  if (action.indexOf('crm.clientAccess') === 0) return { area: 'Clients', op: 'Do' };
  if (action.indexOf('crm.client') === 0) return { area: 'Clients', op: action.match(/list|get/) ? 'See' : 'Do' };
  if (action.indexOf('crm.payment') === 0) return { area: 'Payments', op: action.match(/list|get/) ? 'See' : 'Do' };
  if (action.indexOf('crm.project') === 0 || action.indexOf('crm.checklist') === 0 || action.indexOf('crm.change') === 0 || action.indexOf('crm.missing') === 0 || action.indexOf('crm.design') === 0) {
    return { area: 'Projects', op: action.match(/list|get/) ? 'See' : 'Do' };
  }
  if (action.indexOf('crm.expense') === 0 || action.indexOf('crm.reports') === 0 || action.indexOf('crm.monthly') === 0) {
    return { area: 'Expenses', op: action.match(/list|get/) ? 'See' : 'Do' };
  }
  if (action.indexOf('crm.settings') === 0 || action.indexOf('crm.team') === 0 || action.indexOf('crm.services') === 0 || action.indexOf('crm.systems') === 0) {
    return { area: 'Settings', op: action.match(/list|get/) ? 'See' : 'Do' };
  }
  if (action === 'crm.overview') return { area: 'Overview', op: 'See' };
  return { area: '', op: 'See' };
}

function crmDefaultRoles_() {
  return [
    { Role: 'Owner', Area: 'Overview', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Owner', Area: 'Leads', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Owner', Area: 'Quotes', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Owner', Area: 'Clients', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Owner', Area: 'Projects', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Owner', Area: 'Payments', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Owner', Area: 'Expenses', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Owner', Area: 'Settings', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Project lead', Area: 'Overview', See: 'Yes', Do: 'No', Scope: 'Assigned' },
    { Role: 'Project lead', Area: 'Quotes', See: 'Yes', Do: 'No', Scope: 'Assigned' },
    { Role: 'Project lead', Area: 'Clients', See: 'Yes', Do: 'Yes', Scope: 'Assigned' },
    { Role: 'Project lead', Area: 'Projects', See: 'Yes', Do: 'Yes', Scope: 'Assigned' },
    { Role: 'Project lead', Area: 'Payments', See: 'Yes', Do: 'No', Scope: 'Assigned' },
    { Role: 'Sales', Area: 'Overview', See: 'Yes', Do: 'No', Scope: 'Own' },
    { Role: 'Sales', Area: 'Leads', See: 'Yes', Do: 'Yes', Scope: 'Own' },
    { Role: 'Sales', Area: 'Quotes', See: 'Yes', Do: 'Yes', Scope: 'Own' },
    { Role: 'Sales', Area: 'Clients', See: 'Yes', Do: 'No', Scope: 'Own' },
    { Role: 'Sales', Area: 'Projects', See: 'Yes', Do: 'No', Scope: 'Own' },
    { Role: 'Sales', Area: 'Payments', See: 'Yes', Do: 'No', Scope: 'Own' },
    { Role: 'Accounts', Area: 'Overview', See: 'Yes', Do: 'No', Scope: 'All' },
    { Role: 'Accounts', Area: 'Quotes', See: 'Yes', Do: 'No', Scope: 'All' },
    { Role: 'Accounts', Area: 'Clients', See: 'Yes', Do: 'No', Scope: 'All' },
    { Role: 'Accounts', Area: 'Projects', See: 'Yes', Do: 'No', Scope: 'All' },
    { Role: 'Accounts', Area: 'Payments', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Accounts', Area: 'Expenses', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Developer', Area: 'Projects', See: 'Yes', Do: 'Yes', Scope: 'Assigned' },
    { Role: 'Developer', Area: 'Clients', See: 'Yes', Do: 'No', Scope: 'Assigned' }
  ];
}

function crmLookupMember_(email) {
  crmInit_();
  let rows = [];
  try { rows = table_('Team').rows; } catch (e) { return null; }
  const m = rows.find(function (r) { return same_(r.Email, email); });
  if (!m || !same_(m.Status, 'Active')) return null;
  return { email: m.Email, name: m.Name, role: m.Role, sessionVersion: Number(m['Session version'] || 1) };
}

function crmRoleRule_(role, area) {
  let rows = [];
  try { rows = table_('Roles').rows; } catch (e) {}
  if (!rows.length) rows = crmDefaultRoles_();
  return rows.find(function (r) { return same_(r.Role, role) && same_(r.Area, area); }) || null;
}

function crmCan_(role, action) {
  if (action === 'crm.pulse' || action === 'crm.me') return { allowed: true, scope: 'All' };
  if (same_(role, 'Owner')) return { allowed: true, scope: 'All' };
  const info = crmActionArea_(action);
  if (!info.area) return { allowed: false, scope: 'None' };
  if (action === 'crm.quote.approveDiscount' || action === 'crm.project.override' || action === 'crm.project.cancel' || action === 'crm.project.refund' || action === 'crm.plan.change') {
    if (action === 'crm.plan.change' && same_(role, 'Accounts')) return { allowed: true, scope: 'All' };
    return { allowed: false, scope: 'None' };
  }
  if (same_(role, 'Developer') && action !== 'crm.projects.list' && action !== 'crm.project.get' && action !== 'crm.checklist.set' && action !== 'crm.clients.list') {
    return { allowed: false, scope: 'None' };
  }
  const rule = crmRoleRule_(role, info.area);
  if (!rule) return { allowed: false, scope: 'None' };
  const ok = info.op === 'See' ? yes_(rule.See) : yes_(rule.Do);
  return { allowed: ok, scope: rule.Scope || 'None' };
}

function crmLogEvent_(type, quoteNo, clientId, summary, dataObj) {
  try {
    append_('Events', {
      'Event ID': 'EV-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      Time: crmNowIso_(),
      Type: type,
      'Quote No': quoteNo || '',
      'Client ID': clientId || '',
      Actor: CRM_ACTOR_ || user_(),
      Summary: summary || '',
      Data: dataObj ? JSON.stringify(dataObj) : '',
      'Handled by': ''
    });
  } catch (e) {}
}

function crmCheckExpect_(row, expect) {
  if (!expect || typeof expect !== 'object') return true;
  return Object.keys(expect).every(function (k) {
    return String(row[k] == null ? '' : row[k]).trim() === String(expect[k] == null ? '' : expect[k]).trim();
  });
}

function crmTestGuardLead_(leadId) {
  if (mode_() === 'Test' && !/^TL/.test(String(leadId || ''))) {
    throw { code: 'TEST_ONLY', message: 'Test mode works only on TL test leads' };
  }
}

function crmTestGuardQuote_(no) {
  if (mode_() === 'Test' && !isTest_(no)) {
    throw { code: 'TEST_ONLY', message: 'Test mode works only on TEST projects' };
  }
}

function crmPost_(b) {
  crmInit_();
  RULES_ = null;
  const action = String(b.action || '');
  const isWrite = crmIsWrite_(action);
  const actor = b.actor || {};

  if (isWrite && mode_() === 'Copy' && action.indexOf('client.code.') !== 0) {
    return crmErr_('COPY_MODE', 'Workspace is in Copy mode');
  }

  let lock = null;
  if (isWrite) {
    lock = LockService.getScriptLock();
    lock.waitLock(45000);
  }

  try {
    // Request ID idempotency for writes
    const cache = CacheService.getScriptCache();
    const reqKey = isWrite && b.requestId ? 'crm_req_' + b.requestId : '';
    if (reqKey) {
      const prev = cache.get(reqKey);
      if (prev) return ContentService.createTextOutput(prev).setMimeType(ContentService.MimeType.JSON);
    }

    let resultObj = null;
    if (action.indexOf('crm.') === 0) {
      const member = crmLookupMember_(actor.email || '');
      if (!member) return crmErr_('UNAUTHORISED', 'Ask the owner for access');
      CRM_ACTOR_ = member.email;
      const perm = crmCan_(member.role, action);
      if (!perm.allowed) return crmErr_('FORBIDDEN', 'Your role cannot do this');
      resultObj = crmHandleTeam_(action, b, member, perm.scope);
    } else if (action.indexOf('client.') === 0) {
      CRM_ACTOR_ = actor.email || 'client';
      resultObj = crmHandleClient_(action, b, actor);
    } else if (action.indexOf('link.') === 0) {
      CRM_ACTOR_ = actor.email || 'link';
      resultObj = crmHandleLink_(action, b);
    } else {
      return crmErr_('BAD_INPUT', 'Unknown action');
    }

    const resText = JSON.stringify({
      ok: true,
      rev: getRev_(),
      at: crmNowIso_(),
      mode: mode_(),
      copiedAt: mode_() === 'Copy' ? crmNowIso_() : null,
      data: resultObj || {}
    });
    if (reqKey) cache.put(reqKey, resText, 21600);
    return ContentService.createTextOutput(resText).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    if (err && err.code) return crmErr_(err.code, err.message || 'Action failed');
    log_('CRM error', action, err && err.stack ? err.stack : String(err));
    return crmErr_('INTERNAL', String(err && err.message ? err.message : err));
  } finally {
    CRM_ACTOR_ = '';
    if (lock) lock.releaseLock();
  }
}

function crmHandleTeam_(action, b, member, scope) {
  const data = b.data || {};
  if (action === 'crm.pulse') return { rev: getRev_(), mode: mode_() };
  if (action === 'crm.me') return { email: member.email, name: member.name, role: member.role };

  if (action === 'crm.leads.list') {
    let rows = table_('Leads').rows;
    if (mode_() === 'Test') rows = rows.filter(function (r) { return /^TL/.test(r['Lead ID']); });
    if (scope === 'Own') rows = rows.filter(function (r) { return !r.Owner || same_(r.Owner, member.email) || same_(r.Owner, member.name); });
    return { leads: rows.map(function (r) { return Object.assign({}, r, { Date: crmDateOnly_(r.Date), 'Next follow-up': crmDateOnly_(r['Next follow-up']) }); }) };
  }

  if (action === 'crm.lead.save') {
    if (data.leadId) {
      crmTestGuardLead_(data.leadId);
      const row = table_('Leads').rows.find(function (r) { return same_(r['Lead ID'], data.leadId); });
      if (!row) throw { code: 'NOT_FOUND', message: 'Lead not found' };
      if (!crmCheckExpect_(row, b.expect)) throw { code: 'CHANGED', message: 'This changed. Refresh and try again.' };
      if ((data.Status === 'Lost' || data.Status === 'Junk') && !String(data['Lost reason'] || '').trim()) {
        throw { code: 'BAD_INPUT', message: 'Lost or Junk needs a reason' };
      }
      const patch = {};
      ['Name', 'Business', 'Email', 'WhatsApp', 'Needs', 'Budget', 'Status', 'Lost reason', 'Notes', 'Owner', 'Next follow-up'].forEach(function (k) {
        if (data[k] !== undefined) patch[k] = data[k];
      });
      patch['Updated on'] = crmNowIso_();
      update_('Leads', row._row, patch);
      crmLogEvent_('lead.updated', row['Quote No'] || '', '', 'Lead updated: ' + data.leadId, patch);
      return { leadId: data.leadId };
    }
    const id = saveLead_(data);
    crmLogEvent_('lead.created', '', '', 'Lead created: ' + id, { name: data.name });
    return { leadId: id };
  }

  if (action === 'crm.quotes.list') {
    let rows = table_('Quotes').rows.filter(function (q) { return mode_() !== 'Test' || isTest_(q['Quote No']); });
    if (scope === 'Own') rows = rows.filter(function (q) { return same_(q['Created by'], member.email) || same_(q['Created by'], member.name); });
    const hidePrices = same_(member.role, 'Project lead');
    return {
      quotes: rows.map(function (q) {
        const out = Object.assign({}, q, { Date: crmDateOnly_(q.Date), 'Valid until': crmDateOnly_(q['Valid until']) });
        if (hidePrices) {
          ['List price', 'Discount', 'One-time', 'Setup', 'Monthly', 'GST amount', 'Total', 'Discount %', 'Discount note'].forEach(function (f) { delete out[f]; });
        }
        return out;
      })
    };
  }

  if (action === 'crm.quote.create' || action === 'crm.quote.revise') {
    const opts = Object.assign({}, data.opts || {}, { createdBy: member.email });
    if (action === 'crm.quote.revise' && data.quoteNo) opts.revise = data.quoteNo;
    if (opts.revise) crmTestGuardQuote_(opts.revise);
    if (opts.parent) crmTestGuardQuote_(opts.parent);
    check_({ client: data.client, items: data.items, opts: opts });
    const no = createQuote_(data.client, data.items, opts);
    crmLogEvent_('quote.created', no, '', 'Quote created: ' + no, { version: opts.revise ? 'revised' : 1 });
    return { quoteNo: no };
  }

  if (action === 'crm.quote.link') {
    crmTestGuardQuote_(data.quoteNo);
    const q = quote_(data.quoteNo);
    const rawToken = crmHash_(data.quoteNo + ':' + Date.now() + ':' + Math.random()) + crmHash_(Math.random());
    const hash = crmHash_(rawToken);
    append_('Links', {
      'Link hash': hash,
      Kind: 'quote',
      'Quote No': q['Quote No'],
      Version: Number(q.Version || 1),
      'Expires on': crmDateOnly_(q['Valid until'] || plus_(today_(), 14)),
      'Used on': '',
      'Created by': member.email,
      'Created on': crmNowIso_(),
      Status: 'Active'
    });
    crmLogEvent_('quote.link', q['Quote No'], '', 'Private link created', { version: q.Version });
    return { token: rawToken, quoteNo: q['Quote No'], version: Number(q.Version || 1) };
  }

  if (action === 'crm.payments.list') {
    const rows = table_('Payments').rows.filter(function (p) { return mode_() !== 'Test' || isTest_(p['Quote No']); });
    const hideAmounts = same_(member.role, 'Project lead');
    return {
      payments: rows.map(function (p) {
        const out = Object.assign({}, p, { 'Due date': crmDateOnly_(p['Due date']), 'Last received on': crmDateOnly_(p['Last received on']) });
        if (hideAmounts) {
          delete out.Amount; delete out.Received; delete out.Balance;
        }
        return out;
      })
    };
  }

  if (action === 'crm.payment.record') {
    const parts = Array.isArray(data.parts) ? data.parts : [{ paymentId: data.paymentId, amount: data.amount }];
    if (!parts.length) throw { code: 'BAD_INPUT', message: 'No payment parts specified' };
    const ref = String(data.reference || '').trim();
    const recRows = table_('Receipts').rows;
    parts.forEach(function (part) {
      const pRow = table_('Payments').rows.find(function (x) { return same_(x['Payment ID'], part.paymentId); });
      if (!pRow) throw { code: 'NOT_FOUND', message: 'Payment not found: ' + part.paymentId };
      crmTestGuardQuote_(pRow['Quote No']);
      if (b.expect && parts.length === 1 && !crmCheckExpect_(pRow, b.expect)) {
        throw { code: 'CHANGED', message: 'This changed. Refresh and try again.' };
      }
      if (ref && recRows.some(function (r) { return same_(r.Reference, ref) && same_(r['Payment ID'], part.paymentId); })) {
        throw { code: 'DUPLICATE', message: 'This payment reference is already recorded' };
      }
    });
    const results = [];
    parts.forEach(function (part) {
      const amt = Number(part.amount);
      if (amt < 0) {
        // Refund creates credit note and never reopens payment
        const pRow = table_('Payments').rows.find(function (x) { return same_(x['Payment ID'], part.paymentId); });
        append_('Credit notes', {
          'Credit No': 'CN-' + Date.now(),
          Date: crmDateOnly_(data.date || new Date()),
          'Quote No': pRow['Quote No'],
          'Payment ID': part.paymentId,
          Amount: Math.abs(amt),
          Reason: data.reason || 'Refund',
          By: member.email
        });
        crmLogEvent_('payment.refund', pRow['Quote No'], '', 'Credit note issued', { amount: Math.abs(amt), paymentId: part.paymentId });
        results.push({ paymentId: part.paymentId, refunded: Math.abs(amt) });
      } else {
        const got = receive_(part.paymentId, amt, data.date ? new Date(data.date) : new Date(), data.method || 'UPI', ref);
        results.push({ paymentId: part.paymentId, received: got });
      }
    });
    return { results: results };
  }

  if (action === 'crm.projects.list') {
    let rows = table_('Projects').rows.filter(function (p) { return mode_() !== 'Test' || isTest_(p['Quote No']); });
    if (scope === 'Assigned') rows = rows.filter(function (p) { return !p.Owner || String(p.Owner).toLowerCase().indexOf(member.email.toLowerCase()) >= 0 || String(p.Owner).toLowerCase().indexOf(member.name.toLowerCase()) >= 0; });
    return { projects: rows };
  }

  if (action === 'crm.project.step') {
    crmTestGuardQuote_(data.quoteNo);
    const p = project_(data.quoteNo);
    if (!p) throw { code: 'NOT_FOUND', message: 'Project not found' };
    if (!crmCheckExpect_(p, b.expect)) throw { code: 'CHANGED', message: 'This changed. Refresh and try again.' };
    const msg = act_(data.quoteNo, data.step);
    crmLogEvent_('project.step', data.quoteNo, '', data.step + ': ' + msg, { step: data.step });
    return { message: msg };
  }

  if (action === 'crm.project.override') {
    crmTestGuardQuote_(data.quoteNo);
    if (!String(data.reason || '').trim()) throw { code: 'BAD_INPUT', message: 'Reason is required to override' };
    const p = project_(data.quoteNo);
    if (!p) throw { code: 'NOT_FOUND', message: 'Project not found' };
    stage_(data.quoteNo, data.toStage || 'Build', data.nextStep || 'Override by owner', 'Us', member.email);
    crmLogEvent_('project.override', data.quoteNo, '', 'Owner override: ' + data.reason, { toStage: data.toStage });
    return { ok: true };
  }

  if (action === 'crm.project.cancel') {
    crmTestGuardQuote_(data.quoteNo);
    if (!String(data.reason || '').trim()) throw { code: 'BAD_INPUT', message: 'Reason is required to cancel' };
    const p = project_(data.quoteNo);
    if (!p) throw { code: 'NOT_FOUND', message: 'Project not found' };
    table_('Payments').rows.filter(function (x) { return same_(root_(x['Quote No']), root_(data.quoteNo)) && Number(x.Amount) - Number(x.Received || 0) > 0; }).forEach(function (x) {
      update_('Payments', x._row, { Status: 'Cancelled' });
    });
    stage_(data.quoteNo, 'Closed', 'Cancelled: ' + data.reason, 'Nobody', member.email);
    crmLogEvent_('project.cancelled', data.quoteNo, '', 'Project cancelled: ' + data.reason, { refundRule: data.refundRule || 'client_cancel' });
    return { status: 'Closed' };
  }

  if (action === 'crm.checklist.set') {
    crmTestGuardQuote_(data.quoteNo);
    const rows = table_('Checklist').rows;
    const item = rows.find(function (r) { return same_(r['Quote No'], data.quoteNo) && String(r.No) === String(data.no); });
    if (!item) throw { code: 'NOT_FOUND', message: 'Checklist item not found' };
    if (same_(member.role, 'Developer') && !same_(item.Owner, 'Developer') && !same_(item.Area, 'Build')) {
      throw { code: 'FORBIDDEN', message: 'Developers can only update build checklist items' };
    }
    update_('Checklist', item._row, { Status: data.status, 'Done on': data.status === 'Done' ? crmDateOnly_(new Date()) : '', 'Done by': data.status === 'Done' ? member.email : '' });
    crmLogEvent_('checklist.updated', data.quoteNo, '', 'Checklist #' + data.no + ' -> ' + data.status, {});
    return { ok: true };
  }

  if (action === 'crm.overview') {
    return { rev: getRev_(), mode: mode_(), role: member.role };
  }

  if (action === 'crm.clients.list') {
    let rows = table_('Clients').rows.filter(function (c) { return mode_() !== 'Test' || isTest_(c.Projects); });
    return { clients: rows };
  }

  return { ok: true };
}

function crmHandleClient_(action, b, actor) {
  const data = b.data || {};
  const cache = CacheService.getScriptCache();

  if (action === 'client.code.request') {
    const email = String(data.email || '').trim().toLowerCase();
    const ip = String(data.ip || 'unknown');
    const eKey = 'otp_lim_e_' + crmHash_(email);
    const iKey = 'otp_lim_i_' + crmHash_(ip);
    const eCnt = Number(cache.get(eKey) || '0');
    const iCnt = Number(cache.get(iKey) || '0');
    if (eCnt >= 5 || iCnt >= 20) throw { code: 'LIMIT', message: 'Too many code requests. Please wait an hour.' };
    cache.put(eKey, String(eCnt + 1), 3600);
    cache.put(iKey, String(iCnt + 1), 3600);

    try {
      if (typeof MailApp !== 'undefined' && typeof MailApp.getRemainingDailyQuota === 'function' && MailApp.getRemainingDailyQuota() < 20) {
        throw { code: 'LIMIT', message: 'Daily email quota is low. Ask the owner for a sign-in link.' };
      }
    } catch (e) {
      if (e && e.code === 'LIMIT') throw e;
    }

    let accessRows = [];
    try { accessRows = table_('Client access').rows; } catch (e) {}
    const match = accessRows.find(function (r) { return same_(r.Email, email) && same_(r.Status, 'Active'); });
    if (match) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      const payload = JSON.stringify({ hash: crmHash_(email + ':' + code), exp: Date.now() + 600000, tries: 0, clientId: match['Client ID'], name: match.Name });
      cache.put('otp_' + crmHash_(email), payload, 600);
      GmailApp.sendEmail(email, 'Your AdsPeek sign-in code: ' + code, 'Your 6-digit code is ' + code + '. Valid for 10 minutes.');
    }
    return { message: 'If this email is registered, a code is on its way.' };
  }

  if (action === 'client.code.verify') {
    const email = String(data.email || '').trim().toLowerCase();
    const code = String(data.code || '').trim();
    const key = 'otp_' + crmHash_(email);
    const raw = cache.get(key);
    if (!raw) throw { code: 'EXPIRED', message: 'Code expired or invalid. Request a new code.' };
    const rec = JSON.parse(raw);
    if (Date.now() > rec.exp) { cache.remove && cache.remove(key); throw { code: 'EXPIRED', message: 'Code expired.' }; }
    if (rec.tries >= 5) throw { code: 'LIMIT', message: 'Too many wrong tries. Request a new code.' };
    if (crmHash_(email + ':' + code) !== rec.hash) {
      rec.tries += 1;
      cache.put(key, JSON.stringify(rec), 600);
      throw { code: 'UNAUTHORISED', message: 'Invalid code' };
    }
    cache.put(key, '', 1);
    return { email: email, clientId: rec.clientId, name: rec.name };
  }

  // Authenticated client actions: clientId comes ONLY from session actor, never data.clientId
  const sessionClientId = String(actor.clientId || '');
  if (!sessionClientId) throw { code: 'UNAUTHORISED', message: 'Sign in required' };
  const cRow = table_('Clients').rows.find(function (c) { return same_(c['Client ID'], sessionClientId); });
  if (!cRow) throw { code: 'NOT_FOUND', message: 'Client not found' };
  const myProjects = String(cRow.Projects || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);

  if (action === 'client.home') {
    const projects = table_('Projects').rows.filter(function (p) { return myProjects.indexOf(root_(p['Quote No'])) >= 0; });
    const payments = table_('Payments').rows.filter(function (p) { return myProjects.indexOf(root_(p['Quote No'])) >= 0 && yes_(p.Agreed); });
    return { client: { clientId: cRow['Client ID'], business: cRow.Business, name: cRow['Client name'] }, projects: projects, payments: payments };
  }

  if (action === 'client.todo.sent') {
    const qNo = String(data.quoteNo || '');
    if (myProjects.indexOf(root_(qNo)) < 0) throw { code: 'FORBIDDEN', message: 'Not your project' };
    const item = table_('Checklist').rows.find(function (r) { return same_(r['Quote No'], qNo) && String(r.No) === String(data.no); });
    if (!item) throw { code: 'NOT_FOUND', message: 'Checklist item not found' };
    update_('Checklist', item._row, { Status: 'Sent by client' });
    crmLogEvent_('client.todo.sent', qNo, sessionClientId, 'Client marked #' + data.no + ' sent', {});
    return { status: 'Sent by client' };
  }

  if (action === 'client.design.decide') {
    const qNo = String(data.quoteNo || '');
    if (myProjects.indexOf(root_(qNo)) < 0) throw { code: 'FORBIDDEN', message: 'Not your project' };
    const access = table_('Client access').rows.find(function (r) { return same_(r['Client ID'], sessionClientId) && same_(r.Email, actor.email); });
    if (!access || !same_(access.Level, 'Approver')) throw { code: 'FORBIDDEN', message: 'Only the main approver can approve' };
    if (data.decision === 'approve') act_(qNo, 'Design approved');
    else act_(qNo, 'Change requested');
    return { ok: true };
  }

  return { ok: true };
}

function crmHandleLink_(action, b) {
  const data = b.data || {};
  const token = String(data.token || '');
  if (!token) throw { code: 'UNAUTHORISED', message: 'Missing link token' };
  const hash = crmHash_(token);
  const link = table_('Links').rows.find(function (r) { return r['Link hash'] === hash && same_(r.Status, 'Active'); });
  if (!link) throw { code: 'NOT_FOUND', message: 'Link invalid or expired' };
  if (link['Expires on'] && day_(link['Expires on']) < today_()) throw { code: 'EXPIRED', message: 'This link has expired' };

  const q = quote_(link['Quote No']);
  if (Number(q.Version || 1) !== Number(link.Version || 1)) {
    throw { code: 'CHANGED', message: 'This quote was updated to v' + q.Version };
  }

  if (action === 'link.quote.get') {
    return { quote: q, items: items_(q['Quote No']), payments: table_('Payments').rows.filter(function (p) { return same_(p['Quote No'], q['Quote No']); }) };
  }

  if (action === 'link.quote.accept') {
    crmTestGuardQuote_(q['Quote No']);
    if (!String(data.name || '').trim() || !data.agreed) throw { code: 'BAD_INPUT', message: 'Type your name and tick the box to accept' };
    const msg = markSigned_(q['Quote No'], data.name + ' (' + (data.email || q.Email) + ')');
    update_('Links', link._row, { Status: 'Used', 'Used on': crmNowIso_() });
    crmLogEvent_('quote.accepted', q['Quote No'], '', 'Accepted via private link', { version: q.Version, by: data.name });
    return { message: msg, version: Number(q.Version || 1) };
  }

  return { ok: true };
}

function crmSetupPreview() {
  return crmSetupRun_(true);
}

function crmSetup() {
  return crmSetupRun_(false);
}

function crmSetupRun_(preview) {
  crmInit_();
  const report = [];
  Object.keys(CRM_NEW_TABS_).forEach(function (tabName) {
    const def = CRM_NEW_TABS_[tabName];
    if (def.book === 'delivery' && !FILES.delivery) {
      report.push('SKIP ' + tabName + ' (DELIVERY_SHEET_ID not set)');
      return;
    }
    const bk = SpreadsheetApp.openById(FILES[def.book]);
    let sh = bk.getSheetByName(tabName);
    if (!sh) {
      report.push((preview ? 'WOULD CREATE tab: ' : 'CREATED tab: ') + tabName);
      if (!preview && typeof bk.insertSheet === 'function') {
        sh = bk.insertSheet(tabName);
        sh.getRange(1, 1, 1, def.head.length).setValues([def.head]);
      }
    } else {
      const existing = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(function (h) { return String(h).trim(); });
      const missing = def.head.filter(function (h) { return existing.indexOf(h) < 0; });
      if (missing.length) {
        report.push((preview ? 'WOULD ADD columns to ' : 'ADDED columns to ') + tabName + ': ' + missing.join(', '));
        if (!preview) {
          sh.getRange(1, existing.length + 1, 1, missing.length).setValues([missing]);
        }
      }
    }
  });

  if (!preview) {
    // Seed Roles if empty
    try {
      if (table_('Roles').rows.length === 0) {
        appendMany_('Roles', crmDefaultRoles_());
        report.push('SEEDED Roles (' + crmDefaultRoles_().length + ' rows)');
      }
    } catch (e) {}

    // Seed Owner in Team if empty
    try {
      if (table_('Team').rows.length === 0) {
        const ownerEmail = PropertiesService.getScriptProperties().getProperty('CRM_OWNER_EMAIL') || user_();
        append_('Team', { Email: ownerEmail, Name: 'Owner', Role: 'Owner', Status: 'Active', 'Session version': 1, 'Added on': crmDateOnly_(new Date()), 'Last active': '', Notes: 'Initial owner' });
        report.push('SEEDED Team owner: ' + ownerEmail);
      }
    } catch (e) {}
  } else {
    report.push('WOULD SEED Roles, Systems, Service steps, and Owner if empty');
  }

  return report;
}

// ---------- existing client import (Prompt 10)
function crmImportRows_() {
  const propId = PropertiesService.getScriptProperties().getProperty('IMPORT_SHEET_ID');
  if (!propId) return [];
  const bk = SpreadsheetApp.openById(propId);
  const sh = bk.getSheets()[0];
  if (!sh) return [];
  return read_(sh).rows;
}

function importPreview() {
  crmInit_();
  const rows = crmImportRows_();
  const existingClients = table_('Clients').rows;
  const out = [];
  rows.forEach(function (r) {
    const confirm = String(r.Confirm || '').trim().toLowerCase();
    const biz = String(r.Business || '').trim();
    if (confirm !== 'yes') {
      out.push({ business: biz, status: 'SKIP', reason: 'Not marked Yes' });
      return;
    }
    if (!biz || !r.Total) {
      out.push({ business: biz, status: 'NEEDS_ANSWER', reason: 'Missing business or total' });
      return;
    }
    const dup = existingClients.some(function (c) { return same_(c.Business, biz); });
    out.push({ business: biz, status: dup ? 'SKIP_EXISTING' : 'ADD' });
  });
  return out;
}

function importRun() {
  crmInit_();
  const rows = crmImportRows_();
  const existingQuotes = table_('Quotes').rows;
  const added = [];
  rows.forEach(function (r, idx) {
    if (String(r.Confirm || '').trim().toLowerCase() !== 'yes') return;
    const biz = String(r.Business || '').trim();
    if (!biz || !r.Total) return;
    const oldNo = 'OLD-' + String(idx + 1).padStart(4, '0');
    if (existingQuotes.some(function (q) { return same_(q['Quote No'], oldNo); })) return;
    const invNo = String(r['Invoice No'] || '').trim();
    const invNote = invNo ? ('Old invoice ' + invNo + ' (' + crmDateOnly_(r.Date || new Date()) + ')') : '';
    append_('Quotes', {
      'Quote No': oldNo,
      Version: 1,
      Type: 'New',
      Date: r.Date || new Date(),
      Status: 'Won',
      'Client name': r['Client name'] || biz,
      Business: biz,
      Email: r.Email || '',
      Total: Number(r.Total || 0),
      'Internal notes': invNote
    });
    if (invNo) {
      append_('Invoices', {
        'Invoice No': invNo,
        Date: r.Date || new Date(),
        'Quote No': oldNo,
        Type: 'History',
        Client: biz,
        Email: r.Email || '',
        Total: Number(r.Total || 0),
        'Amount paid': Number(r.Received || 0),
        Balance: Number(r.Total || 0) - Number(r.Received || 0),
        Status: 'Paid'
      });
    }
    added.push(oldNo);
  });
  if (typeof reconcile_ === 'function') {
    const bad = reconcile_();
    if (bad && bad.length) throw new Error('Reconcile mismatch: ' + bad.join('; '));
  }
  return added;
}

function importUndo() {
  crmInit_();
  let n = 0;
  table_('Quotes').rows.filter(function (q) { return /^OLD-/.test(String(q['Quote No'])); }).forEach(function (q) {
    update_('Quotes', q._row, { Status: 'Off' });
    n++;
  });
  return n + ' imported quotes marked Off';
}
