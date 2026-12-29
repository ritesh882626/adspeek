import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export function hasWorkspaceScript(): boolean {
  return fs.existsSync(path.join(process.cwd(), 'crm-build/reference/workspace-script-v3.txt'));
}

export function parsePatchesFromMarkdown(): Array<{ find: string; replace: string }> {
  const md = fs.readFileSync(path.join(process.cwd(), 'apps-script/PATCHES.md'), 'utf8');
  const re = /\*\*Find this:\*\*\s*```js\r?\n([\s\S]*?)\r?\n```\s*\*\*Replace with this:\*\*\s*```js\r?\n([\s\S]*?)\r?\n```/g;
  const out: Array<{ find: string; replace: string }> = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(md)) !== null) {
    out.push({ find: m[1], replace: m[2] });
  }
  if (out.length === 0) {
    throw new Error('No patches parsed from apps-script/PATCHES.md');
  }
  return out;
}

export function applyPatchesToScript(raw: string): string {
  let src = raw;
  const patches = parsePatchesFromMarkdown();
  patches.forEach((p, idx) => {
    const count = src.split(p.find).length - 1;
    if (count !== 1) {
      throw new Error(`Patch #${idx + 1} "Find this" expected 1 match in workspace-script-v3.txt, found ${count}:\n${p.find.slice(0, 120)}`);
    }
    src = src.replace(p.find, p.replace);
  });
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
