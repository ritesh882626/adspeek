import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export function hasWorkspaceScript(): boolean {
  return fs.existsSync(path.join(process.cwd(), 'crm-build/reference/workspace-script-v3.txt'));
}

export function applyPatchesToScript(raw: string): string {
  let src = raw;
  // 1a appendMany_
  src = src.replace(
    `sh.getRange(row, 1, list.length, t.head.length).setValues(list.map(o => t.head.map(h => h === 'Confirm' ? false : safe_(o[h]))));\n}`,
    `sh.getRange(row, 1, list.length, t.head.length).setValues(list.map(o => t.head.map(h => h === 'Confirm' ? false : safe_(o[h]))));\n  if (typeof bumpRev_ === 'function') bumpRev_();\n}`
  );
  // 1b append_
  src = src.replace(
    `sh.getRange(row, 1, 1, t.head.length).setValues([t.head.map(h => h === 'Confirm' ? false : safe_(o[h]))]);\n  return row;\n}`,
    `sh.getRange(row, 1, 1, t.head.length).setValues([t.head.map(h => h === 'Confirm' ? false : safe_(o[h]))]);\n  if (typeof bumpRev_ === 'function') bumpRev_();\n  return row;\n}`
  );
  // 1c update_
  src = src.replace(
    `Object.keys(o).forEach(k => { const c = head.indexOf(k); if (c >= 0) sh.getRange(row, c + 1).setValue(safe_(o[k])); });\n}`,
    `Object.keys(o).forEach(k => { const c = head.indexOf(k); if (c >= 0) sh.getRange(row, c + 1).setValue(safe_(o[k])); });\n  if (typeof bumpRev_ === 'function') bumpRev_();\n}`
  );
  // 2 book_
  src = src.replace(
    `function book_(tab) { const k = SCHEMA[tab].book; return BOOKS_[k] || (BOOKS_[k] = SpreadsheetApp.openById(FILES[k])); }`,
    `function book_(tab) { if (typeof crmInit_ === 'function') crmInit_(); const k = SCHEMA[tab].book; return BOOKS_[k] || (BOOKS_[k] = SpreadsheetApp.openById(FILES[k])); }`
  );
  // 3 user_
  src = src.replace(
    `function user_() { try { return Session.getActiveUser().getEmail() || 'Script'; } catch (e) { return 'Script'; } }`,
    `function user_() { if (typeof CRM_ACTOR_ !== 'undefined' && CRM_ACTOR_) return CRM_ACTOR_; try { return Session.getActiveUser().getEmail() || 'Script'; } catch (e) { return 'Script'; } }`
  );
  // 4 saveLead_
  src = src.replace(
    `if (open) { update_('Leads', open._row, o); return open['Lead ID']; }`,
    `if (open) {\n    const keep = { Needs: [open.Needs, o.Needs].filter(String).filter((x, i, a) => a.indexOf(x) === i).join(', '), Notes: [open.Notes, o.Notes].filter(String).join(' | '), 'Updated on': new Date() };\n    update_('Leads', open._row, keep);\n    append_('Activity', { Time: new Date(), 'Lead ID': open['Lead ID'], 'Quote No': open['Quote No'] || '', Type: 'Repeat enquiry', Outcome: o.Source, Text: [o.Needs, o.Notes].filter(String).join(' — '), By: o.Source });\n    return open['Lead ID'];\n  }`
  );
  // 5 act_ strict order
  src = src.replace(
    `    case 'Send design': need(); sendMail_('design_ready', no, {}); stage_(no, 'Design', 'Client approves the design', 'Client'); pause_(no, 'Client'); return 'Design sent, clock paused';\n    case 'Change requested': { need(); const n = Number(p['Revisions used'] || 0) + 1; update_('Projects', p._row, { 'Revisions used': n }); resume_(no); stage_(no, 'Design', 'Make the changes'); return n > Number(p['Revision limit'] || 2) ? 'Round ' + n + ' is extra: quote it first' : 'Round ' + n + ' of ' + p['Revision limit']; }\n    case 'Design approved': need(); resume_(no); stage_(no, 'Design', 'Start the build after payment', 'Client'); sendMail_('design_approved', no, {}); stepDone_(no, 'Design approved'); return 'Design approved';\n    case 'Start build': { need(); const w = waiting_(no); if (w.length) throw new Error(w[0].Payment + ' of ' + rs_(w[0].Balance) + ' is not paid. Set "Work waits" to No in Payments to continue anyway'); stage_(no, 'Build', 'Build and test'); return 'Build started'; }\n    case 'Send preview': need(); sendMail_('preview_ready', no, {}); stage_(no, 'Approve', 'Client checks the preview', 'Client'); pause_(no, 'Client'); return 'Preview sent, clock paused';\n    case 'Preview approved': need(); resume_(no); stage_(no, 'Launch', 'Collect the last payment, then transfer'); stepDone_(no, 'Preview approved'); stepDone_(no, 'Before transfer'); return 'Preview approved';\n    case 'Store transferred': need(); paidGate_(no); stage_(no, 'Handover', 'Client accepts the store within 7 days', 'Client'); return sendMail_('store_transfer', no, {});\n    case 'Send handover': { need(); paidGate_(no); const f = signOff_(no), end = plus_(today_(), num_('Free fixes (days)', 15)); sendMail_('handover', no, {}, f); finalInvoice_(no); stage_(no, 'Support', 'Free fixes until ' + fmt_(end), 'Nobody'); update_('Projects', p._row, { 'Handover sent on': new Date(), 'Completed on': today_(), 'Support ends': end, 'Check-in date': plus_(today_(), 30) }); return 'Handover sent'; }`,
    `    case 'Send design': need(); if (!yes_(p['Content complete'])) throw new Error('Complete content first'); sendMail_('design_ready', no, {}); stage_(no, 'Design', 'Client approves the design', 'Client'); pause_(no, 'Client'); return 'Design sent, clock paused';\n    case 'Change requested': { need(); const n = Number(p['Revisions used'] || 0) + 1; update_('Projects', p._row, { 'Revisions used': n }); resume_(no); stage_(no, 'Design', 'Make the changes'); return n > Number(p['Revision limit'] || 2) ? 'Round ' + n + ' is extra: quote it first' : 'Round ' + n + ' of ' + p['Revision limit']; }\n    case 'Design approved': need(); if (p.Stage !== 'Design') throw new Error('Design must be sent first'); resume_(no); stage_(no, 'Design', 'Start the build after payment', 'Client'); sendMail_('design_approved', no, {}); stepDone_(no, 'Design approved'); if (waiting_(no).length) pause_(no, 'Client'); return 'Design approved';\n    case 'Start build': { need(); if (!yes_(p['Content complete'])) throw new Error('Complete content first'); if (p.Stage !== 'Design' || !String(p['Next step'] || '').match(/build|payment/i)) throw new Error('Design must be approved first'); const w = waiting_(no); if (w.length) throw new Error(w[0].Payment + ' of ' + rs_(w[0].Balance) + ' is not paid. Set "Work waits" to No in Payments to continue anyway'); stage_(no, 'Build', 'Build and test'); return 'Build started'; }\n    case 'Send preview': need(); if (p.Stage !== 'Build') throw new Error('Start build first'); sendMail_('preview_ready', no, {}); stage_(no, 'Approve', 'Client checks the preview', 'Client'); pause_(no, 'Client'); return 'Preview sent, clock paused';\n    case 'Preview approved': need(); if (p.Stage !== 'Approve') throw new Error('Send preview first'); resume_(no); stage_(no, 'Launch', 'Collect the last payment, then transfer'); stepDone_(no, 'Preview approved'); stepDone_(no, 'Before transfer'); return 'Preview approved';\n    case 'Store transferred': need(); if (p.Stage !== 'Launch') throw new Error('Preview must be approved first'); paidGate_(no); stage_(no, 'Handover', 'Client accepts the store within 7 days', 'Client'); return sendMail_('store_transfer', no, {});\n    case 'Send handover': { need(); if (p.Stage !== 'Handover') throw new Error('Transfer store first'); paidGate_(no); const f = signOff_(no), end = plus_(today_(), num_('Free fixes (days)', 15)); sendMail_('handover', no, {}, f); finalInvoice_(no); stage_(no, 'Support', 'Free fixes until ' + fmt_(end), 'Nobody'); update_('Projects', p._row, { 'Handover sent on': new Date(), 'Completed on': today_(), 'Support ends': end, 'Check-in date': plus_(today_(), 30) }); return 'Handover sent'; }`
  );
  // 8 doPost
  src = src.replace(
    `if (b.hp) return json_({ ok: true }); const lock = LockService.getScriptLock(); lock.waitLock(45000);`,
    `if (b.hp) return json_({ ok: true });\n  if (/^(crm|client|link)\\./.test(String(b.action || '')) && typeof crmPost_ === 'function') return crmPost_(b);\n  const lock = LockService.getScriptLock(); lock.waitLock(45000);`
  );
  // 9 doGet
  src = src.replace(
    `return json_({ ok: true, version: String(items.length) + '-' + items.reduce((a, i) => a + i.price, 0), updatedAt: new Date().toISOString(), items: items, settings: { milestones: std, fx: { INR: 1, USD: num_('USD rate (\\u20B9 per $)', 0), EUR: num_('EUR rate (\\u20B9 per \\u20AC)', 0) }, defaultGst: num_('Default GST %', 0), gstRates: String(s['GST rates'] || '0, 5, 12, 18').split(',').map(Number), freeDiscount: num_('Discount needs a reason above %', 10) } });`,
    `const plans = uniq_(table_('Payment plans').rows.map(r => r.Plan)).map(n => ({ name: n, payments: planRows_(n).map(r => ({ payment: r.Payment, share: Number(r['Share %']) || 0, amount: Number(r['Fixed amount']) || 0, when: r['Due when'], waits: r['Work waits'] })) }));\n  return json_({ ok: true, version: String(items.length) + '-' + items.reduce((a, i) => a + i.price, 0), updatedAt: new Date().toISOString(), items: items, settings: { milestones: std, paymentPlans: plans, normalPlan: s['Normal payment plan'] || 'Standard', fx: { INR: 1, USD: num_('USD rate (\\u20B9 per $)', 0), EUR: num_('EUR rate (\\u20B9 per \\u20AC)', 0) }, defaultGst: num_('Default GST %', 0), gstRates: String(s['GST rates'] || '0, 5, 12, 18').split(',').map(Number), freeDiscount: num_('Discount needs a reason above %', 10) } });`
  );
  // 10 sendMail_
  src = src.replace(
    `real = f.to || (no ? quote_(no).Email : '')`,
    `real = f.to || (c && c.Email ? c.Email : (no ? quote_(no).Email : ''))`
  );
  // 11 mainData_ silent client todo
  src = src.replace(
    `agreed.filter(p => payStatus_(p) === 'Overdue').forEach(p => todo.push(['Payment overdue', p.Business, p.Payment + ' ' + rs_(bal(p)), p['Quote No']]));`,
    `agreed.filter(p => payStatus_(p) === 'Overdue').forEach(p => todo.push(['Payment overdue', p.Business, p.Payment + ' ' + rs_(bal(p)), p['Quote No']]));\n  pr.filter(p => p.Stage === 'Content' && !yes_(p['Content complete']) && p['Stage since'] && workBetween_(p['Stage since'], t) >= 10).forEach(p => todo.push(['Silent client', p.Business, 'Call client for content', p['Quote No']]));`
  );
  return src;
}

export function makeEngine(mode: 'Copy' | 'Test' | 'Live' = 'Live', opts?: { quota?: number }) {
  const basePath = path.join(process.cwd(), 'crm-build/reference/workspace-script-v3.txt');
  const crmPath = path.join(process.cwd(), 'apps-script/Crm.gs');
  const seedPath = path.join(process.cwd(), 'crm-build/reference/stress-test/seed.json');

  const baseSrc = applyPatchesToScript(fs.readFileSync(basePath, 'utf8'));
  const crmSrc = fs.readFileSync(crmPath, 'utf8');

  const mails: Array<{ at: string; kind: string; to: string; s: string; b: string }> = [];
  const files: Record<string, unknown> = {};
  const props: Record<string, string> = {
    API_TOKEN: 't',
    DELIVERY_SHEET_ID: 'delivery_book_1',
    CRM_OWNER_EMAIL: 'owner@adspeek.test',
  };
  const cacheMap: Record<string, string> = {};
  let remainingQuota = opts?.quota ?? 80;

  const ctx = vm.createContext({ console, mails });
  vm.runInContext(
    `var __now=new Date('2026-12-01T11:00:00+05:30').getTime();var __D=Date;Date=class extends __D{constructor(...a){a.length?super(...a):super(__now)}static now(){return __now}};`,
    ctx
  );

  type MockBook = {
    id: string;
    s: Record<string, Sheet>;
    getSheetByName: (n: string) => Sheet | null;
    insertSheet: (n: string) => Sheet;
    getSheets: () => Sheet[];
    setRecalculationInterval: () => void;
  };
  const books: Record<string, MockBook> = {};
  const book = (id: string): MockBook => {
    if (books[id]) return books[id];
    const b: MockBook = {
      id,
      s: {},
      getSheetByName(n: string) { return b.s[n] || null; },
      insertSheet(n: string) {
        const s = new Sheet(n);
        b.s[n] = s;
        return s;
      },
      getSheets() { return Object.values(b.s); },
      setRecalculationInterval() {},
    };
    books[id] = b;
    return b;
  };
  class Range {
    s: Sheet;
    r: number;
    c: number;
    nr: number;
    nc: number;
    constructor(s: Sheet, r: number, c: number, nr = 1, nc = 1) {
      this.s = s;
      this.r = r;
      this.c = c;
      this.nr = nr;
      this.nc = nc;
    }
    getValues() {
      const o: unknown[][] = [];
      for (let i = 0; i < this.nr; i++) {
        const x: unknown[] = [];
        for (let j = 0; j < this.nc; j++) x.push(this.s.get(this.r + i, this.c + j));
        o.push(x);
      }
      return o;
    }
    getValue() {
      return this.s.get(this.r, this.c);
    }
    setValue(v: unknown) {
      this.s.set(this.r, this.c, v);
      return this;
    }
    setValues(v: unknown[][]) {
      v.forEach((x, i) => x.forEach((y, j) => this.s.set(this.r + i, this.c + j, y)));
      return this;
    }
    clearContent() {
      for (let i = 0; i < this.nr; i++) for (let j = 0; j < this.nc; j++) this.s.set(this.r + i, this.c + j, '');
      return this;
    }
    setDataValidation() { return this; }
    setFontWeight() { return this; }
    insertCheckboxes() { return this; }
    setNote() { return this; }
    getSheet() { return this.s; }
    getRow() { return this.r; }
    getColumn() { return this.c; }
    getNumRows() { return this.nr; }
    getNumColumns() { return this.nc; }
  }

  class Sheet {
    n: string;
    d: unknown[][] = [];
    constructor(n: string) {
      this.n = n;
    }
    get(r: number, c: number) {
      const x = this.d[r - 1];
      const v = x && x[c - 1];
      return v === undefined ? '' : v;
    }
    set(r: number, c: number, v: unknown) {
      while (this.d.length < r) this.d.push([]);
      this.d[r - 1][c - 1] = v;
    }
    getName() { return this.n; }
    getLastRow() {
      let n = this.d.length;
      while (n && !this.d[n - 1].some((v) => v !== '' && v !== undefined)) n--;
      return n;
    }
    getLastColumn() { return Math.max(1, ...this.d.map((x) => x.length)); }
    getMaxRows() { return 2000; }
    insertRowsAfter() {}
    getDataRange() { return new Range(this, 1, 1, Math.max(1, this.getLastRow()), this.getLastColumn()); }
    getRange(r: number | string, c?: number, nr?: number, nc?: number) {
      if (typeof r === 'string') return new Range(this, 2, 2);
      return new Range(this, r, c || 1, nr || 1, nc || 1);
    }
    deleteRow(r: number) { this.d.splice(r - 1, 1); }
  }

  // book() defined above

  let fid = 0;
  const mkFile = (n: string) => {
    const id = 'F' + String(++fid).padStart(30, '0');
    const f = {
      id,
      n,
      getId: () => id,
      getUrl: () => 'https://drive/' + id,
      setName(x: string) { this.n = x; return this; },
      getName: () => n,
      getAs() { return this; },
      makeCopy: (x: string) => mkFile(x),
      moveTo() {},
    };
    files[id] = f;
    return f;
  };
  const folders: Record<string, unknown> = {};
  const byId: Record<string, unknown> = {};
  const iter = (a: unknown[]) => {
    let i = 0;
    return { hasNext: () => i < a.length, next: () => a[i++] };
  };
  const mkFolder = (n: string) => {
    const id = 'D' + String(++fid).padStart(30, '0');
    const subList: Array<{ n: string }> = [];
    const fileList: unknown[] = [];
    const f = {
      id,
      n,
      sub: subList,
      files: fileList,
      getId: () => id,
      getUrl: () => 'https://drive/' + id,
      getName: () => n,
      getFoldersByName: (x: string) => iter(subList.filter((s) => s.n === x)),
      createFolder: (x: string) => { const s = mkFolder(x); subList.push(s); return s; },
      getFiles: () => iter(fileList),
      createFile: (x: { n?: string }) => { const y = mkFile(x.n || 'x'); fileList.push(y); return y; },
      addEditor() {},
      addViewer() {},
      setTrashed() {},
    };
    folders[id] = f;
    return f;
  };

  Object.assign(ctx, {
    SpreadsheetApp: {
      openById: book,
      flush() {},
      create: (n: string) => {
        const f = mkFile(n);
        const b = book(f.id);
        b.s.S = new Sheet('S');
        return { getSheets: () => [b.s.S], getId: () => f.id };
      },
      newDataValidation: () => ({ requireValueInList() { return this; }, setAllowInvalid() { return this; }, build() { return {}; } }),
      RecalculationInterval: { MINUTE: 1 },
    },
    DriveApp: {
      getFileById: (id: string) => files[id] || (files[id] = mkFile(id)),
      getFolderById: (id: string) => folders[id] || (byId[id] = byId[id] || mkFolder(id)),
    },
    GmailApp: {
      sendEmail: (to: string, s: string, b: string) =>
        mails.push({ at: vm.runInContext('new Date().toISOString().slice(0,10)', ctx), kind: 'sent', to, s, b }),
      createDraft: (to: string, s: string, b: string) =>
        mails.push({ at: vm.runInContext('new Date().toISOString().slice(0,10)', ctx), kind: 'draft', to, s, b }),
      getAliases: () => [],
      search: () => [],
    },
    MailApp: {
      getRemainingDailyQuota: () => remainingQuota,
    },
    Session: {
      getActiveUser: () => ({ getEmail: () => 'owner@adspeek.test' }),
      getEffectiveUser: () => ({ getEmail: () => 'owner@adspeek.test' }),
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, tryLock: () => true, releaseLock() {} }) },
    CacheService: {
      getScriptCache: () => ({
        get: (k: string) => cacheMap[k] ?? null,
        put: (k: string, v: string) => { cacheMap[k] = v; },
        remove: (k: string) => { delete cacheMap[k]; },
      }),
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k: string) => props[k] ?? null,
        setProperty: (k: string, v: string) => { props[k] = String(v); },
      }),
    },
    ContentService: {
      createTextOutput: (t: string) => ({ t, setMimeType() { return this; } }),
      MimeType: { JSON: 1 },
    },
    MimeType: { PDF: 1 },
    ScriptApp: {},
    SlidesApp: {},
    DocumentApp: {},
    Utilities: {
      DigestAlgorithm: { SHA_256: 'SHA_256' },
      computeDigest: (_alg: string, str: string) => Array.from(crypto.createHash('sha256').update(String(str)).digest()),
      formatDate: (d: Date, tz: string, f: string) => {
        const dt = new Date(d.toLocaleString('en-US', { timeZone: tz || 'Asia/Kolkata' }));
        const p = (n: number) => String(n).padStart(2, '0');
        const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const map: Record<string, string | number> = {
          yyyy: dt.getFullYear(),
          MMM: M[dt.getMonth()],
          MM: p(dt.getMonth() + 1),
          dd: p(dt.getDate()),
          yy: String(dt.getFullYear()).slice(2),
          d: dt.getDate(),
          HH: p(dt.getHours()),
          ss: p(dt.getSeconds()),
          h: dt.getHours() % 12 || 12,
          mm: p(dt.getMinutes()),
          a: dt.getHours() < 12 ? 'AM' : 'PM',
        };
        return f.replace(/yyyy|MMM|MM|dd|yy|HH|ss|mm|d|h|a/g, (k) => String(map[k]));
      },
    },
  });

  vm.runInContext(baseSrc, ctx);
  vm.runInContext(crmSrc, ctx);
  vm.runInContext(
    `slides_=function(k,name){return DriveApp.getFileById('x'+name).setName(name)};fillDoc_=function(t,name){return DriveApp.getFileById('x'+name).setName(name)};copyFromOld=function(){return {}};backup_=function(){};`,
    ctx
  );

  const run = (c: string) => vm.runInContext(c, ctx);
  run('crmInit_()');
  const schema = run('JSON.parse(JSON.stringify(SCHEMA))') as Record<string, { book: string; head: string[] }>;
  const FILES = run('JSON.parse(JSON.stringify(FILES))') as Record<string, string>;
  for (const [k, v] of Object.entries(schema)) {
    const b = book(FILES[v.book]) as { s: Record<string, Sheet> };
    const s = new Sheet(k);
    s.d.push([...v.head]);
    b.s[k] = s;
  }
  (book(FILES.main) as { s: Record<string, Sheet> }).s.Main = new Sheet('Main');

  const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8')) as Record<string, unknown[]>;
  for (const [t, rows] of Object.entries(seed)) {
    (ctx as Record<string, unknown>).__r = rows;
    run(`appendMany_(${JSON.stringify(t)}, __r)`);
  }
  run('crmSetup()');
  run(`setRule_('Mode', '${mode}')`);

  return {
    run,
    ctx,
    mails,
    setQuota(q: number) { remainingQuota = q; },
    at(d: string) { run(`__now=new __D('${d}T11:00:00+05:30').getTime();RULES_=null`); },
    advanceMs(ms: number) { run(`__now+=${ms}`); },
    rows(t: string, f?: (r: Record<string, unknown>) => boolean) {
      const r = run(`JSON.parse(JSON.stringify(table_('${t}').rows))`) as Record<string, unknown>[];
      return f ? r.filter(f) : r;
    },
    tryrun(c: string) {
      try { return { ok: run(c) }; } catch (e) { return { stop: (e as Error).message }; }
    },
    days(from: string, to: string) {
      let d = new Date(from + 'T00:00:00Z');
      const e = new Date(to + 'T00:00:00Z');
      while (d <= e) {
        this.at(d.toISOString().slice(0, 10));
        run('daily()');
        d = new Date(+d + 864e5);
      }
    },
    post(b: Record<string, unknown>, tokenOverride?: string) {
      const payload = JSON.stringify({ token: tokenOverride ?? 't', ...b });
      return JSON.parse(run(`doPost({postData:{contents:${JSON.stringify(payload)}}}).t`)) as Record<string, unknown>;
    },
    getCatalogue(tokenOverride?: string) {
      return JSON.parse(
        run(`doGet({parameter:{action:'catalogue',token:${JSON.stringify(tokenOverride ?? 't')}}}).t`)
      ) as Record<string, unknown>;
    },
  };
}
