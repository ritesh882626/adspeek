import fs from 'node:fs';
import path from 'node:path';
import { dbKind } from './env';

type P = string | number | boolean | null | undefined;
/** Runs one SQL question and gives plain JSON rows: numbers are numbers, dates are 'YYYY-MM-DD'. Cast every value as $1::text::type. */
export type Q = <T = Record<string, any>>(sql: string, params?: P[]) => Promise<T[]>;
export interface Db { tx<T>(fn: (q: Q) => Promise<T>): Promise<T>; end(): Promise<void> }

const text = (params: P[] = []) => params.map((p) => (p === undefined || p === null || p === '' ? null : String(p)));
const isSelect = (s: string) => /^\s*(select|with)\b/i.test(s);
const wrap = (s: string) => (isSelect(s) ? `select to_jsonb(crm2_row) as j from (${s}) crm2_row` : s);
const rows = (s: string, r: any[]) => (isSelect(s) ? r.map((x) => (typeof x.j === 'string' ? JSON.parse(x.j) : x.j)) : r);

async function openSupabase(): Promise<Db> {
  const { default: postgres } = await import('postgres');
  const open = (host: string) =>
    postgres({
      host,
      port: Number(process.env.CRM2_DB_PORT || 6543),
      database: process.env.CRM2_DB_NAME || 'postgres',
      username: process.env.CRM2_DB_USER,
      password: process.env.CRM2_DB_PASSWORD,
      ssl: host.startsWith('/') ? false : 'require',
      prepare: false, // needed for Supabase's shared connection (port 6543)
      max: 3,
      idle_timeout: 20,
      connect_timeout: 10,
      onnotice: () => {},
    });
  // Supabase puts a project on one of two addresses. The first one that answers is used.
  const hosts = (process.env.CRM2_DB_HOST || '').split(',').map((h) => h.trim()).filter(Boolean);
  let sql: ReturnType<typeof open> | undefined; let last: unknown;
  for (const h of hosts) {
    const s = open(h);
    try { await s.unsafe('select 1'); sql = s; break; } catch (e) { last = e; await s.end({ timeout: 1 }).catch(() => {}); }
  }
  if (!sql) throw last;
  const ok = sql;
  return {
    tx: (fn) =>
      ok.begin(async (t) => {
        await t.unsafe("set local role crm_app; set local statement_timeout='15s'");
        return fn(async (s, p) => rows(s, (await t.unsafe(wrap(s), text(p) as any)) as any) as any);
      }) as any,
    end: () => ok.end(),
  };
}

export async function openLocal(dir?: string, sample = true): Promise<Db & { root: Q }> {
  const { PGlite } = await import('@electric-sql/pglite');
  const pg = await PGlite.create(dir);
  const there = await pg.query("select 1 from information_schema.schemata where schema_name='crm'");
  if (!there.rows.length) {
    const d = path.join(process.cwd(), 'db/crm2');
    for (const f of fs.readdirSync(d).filter((x) => x.endsWith('.sql')).sort()) await pg.exec(fs.readFileSync(path.join(d, f), 'utf8'));
    if (sample) await pg.exec(fs.readFileSync(path.join(d, 'sample/sample.sql'), 'utf8'));
  }
  const run = (t: any): Q => async (s, p) => rows(s, (await t.query(wrap(s), text(p))).rows as any[]) as any;
  return {
    tx: (fn) => pg.transaction(async (t) => { await t.exec('set local role crm_app'); return fn(run(t)); }) as any,
    root: run(pg),
    end: () => pg.close(),
  };
}

const g = globalThis as unknown as { __crm2db?: Promise<Db> };
/** One shared connection per server. Local data lives in .crm2-local/ (delete that folder to start again). */
export function db(): Promise<Db> {
  if (!g.__crm2db) {
    g.__crm2db = dbKind() === 'supabase' ? openSupabase() : openLocal(path.join(process.cwd(), '.crm2-local'));
    g.__crm2db.catch(() => { g.__crm2db = undefined; });
  }
  return g.__crm2db;
}
export function __setDbForTests(d: Db | undefined) { g.__crm2db = d ? Promise.resolve(d) : undefined; }
