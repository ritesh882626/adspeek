'use client';

import { useMemo, useState } from 'react';
import { SOURCES } from '../constants';
import { act, newId } from '@/lib/crm2/client';
import {
  Day,
  Drawer,
  ErrorBanner,
  Select,
  useList,
  useSave,
  useToast,
} from '../ui';

const TARGET_FIELDS = [
  { key: '', label: 'Skip' },
  { key: 'first_name', label: 'First name' },
  { key: 'last_name', label: 'Last name' },
  { key: 'name', label: 'Full name' },
  { key: 'job', label: 'Job' },
  { key: 'company', label: 'Company' },
  { key: 'website', label: 'Website' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'industry', label: 'Industry' },
  { key: 'city', label: 'City' },
  { key: 'country', label: 'Country' },
  { key: 'size', label: 'Company size' },
  { key: 'maps_url', label: 'Google Maps' },
] as const;

type TargetKey = (typeof TARGET_FIELDS)[number]['key'];

function guessField(header: string): TargetKey {
  const h = header.trim().toLowerCase();
  if (h === 'first name' || h === 'firstname' || h === 'first') return 'first_name';
  if (h === 'last name' || h === 'lastname' || h === 'last') return 'last_name';
  if (h === 'name' || h === 'full name' || h === 'contact name') return 'name';
  if (h === 'title' || h === 'job title' || h === 'job' || h === 'role') return 'job';
  if (h === 'company' || h === 'company name' || h === 'business') return 'company';
  if (h === 'website' || h === 'url' || h === 'domain') return 'website';
  if (h === 'email' || h === 'email address' || h === 'e-mail') return 'email';
  if (h === 'phone' || h === 'mobile' || h === 'corporate phone' || h === 'whatsapp') return 'phone';
  if (h.includes('linkedin')) return 'linkedin';
  if (h === 'industry') return 'industry';
  if (h === 'city') return 'city';
  if (h === 'country') return 'country';
  if (h.includes('employee') || h === 'size') return 'size';
  if (h.includes('maps')) return 'maps_url';
  return '';
}

function parseDelimited(rawText: string): { headers: string[]; rows: string[][] } {
  const text = rawText.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const firstLine = text.split('\n')[0] || '';
  const commaCount = (firstLine.match(/,/g) || []).length;
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const semiCount = (firstLine.match(/;/g) || []).length;
  const delim = tabCount > commaCount && tabCount >= semiCount ? '\t' : semiCount > commaCount ? ';' : ',';

  const out: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c !== '')) out.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some((c) => c !== '')) out.push(row);

  if (out.length === 0) return { headers: [], rows: [] };
  return { headers: out[0], rows: out.slice(1).slice(0, 5000) };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function BulkDrawer({
  open,
  onClose,
  onDone,
}: {
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const { data: uploads, refresh: refreshUploads } = useList<any[]>(
    'leads.uploads',
    open ? {} : undefined,
    open ? undefined : []
  );

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [fileName, setFileName] = useState('pasted.csv');
  const [source, setSource] = useState<(typeof SOURCES)[number]>('Apollo');
  const [pasteText, setPasteText] = useState('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<TargetKey[]>([]);
  const [fileWarn, setFileWarn] = useState<string | null>(null);

  const [uploadId, setUploadId] = useState<string>(() => newId());
  const [progress, setProgress] = useState({ sent: 0, total: 0 });
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const [result, setResult] = useState<{
    added: number;
    filled: number;
    companies: number;
    skipped: number;
    undone?: boolean;
  } | null>(null);

  function loadText(text: string, name: string) {
    setFileWarn(null);
    const parsed = parseDelimited(text);
    if (parsed.headers.length === 0 || parsed.rows.length === 0) {
      setFileWarn('No rows found in this file.');
      return;
    }
    setFileName(name);
    setHeaders(parsed.headers);
    setRawRows(parsed.rows);
    const used = new Set<TargetKey>();
    setMapping(
      parsed.headers.map((h) => {
        const g = guessField(h);
        if (g && !used.has(g)) {
          used.add(g);
          return g;
        }
        return '';
      })
    );
    setStep(2);
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.name.toLowerCase().endsWith('.xlsx') || f.name.toLowerCase().endsWith('.xls')) {
      setFileWarn('Save it as CSV first (File -> Save As -> CSV UTF-8).');
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setFileWarn('File is over 5 MB. Split it into smaller CSV files.');
      return;
    }
    const text = await f.text();
    loadText(text, f.name);
  }

  const mappedData = useMemo(() => {
    const good: Record<string, string | null>[] = [];
    const bad: { rowNum: number; reason: string; raw: string }[] = [];
    const seenEmails = new Set<string>();
    let badEmailCount = 0;
    let emptyCount = 0;
    let dupCount = 0;

    rawRows.forEach((cols, idx) => {
      const rowNum = idx + 2;
      const obj: Record<string, string> = {};
      mapping.forEach((target, ci) => {
        if (!target) return;
        const val = (cols[ci] || '').trim();
        if (val) obj[target] = val;
      });
      const fullName =
        obj.name || [obj.first_name, obj.last_name].filter(Boolean).join(' ').trim();
      const company = (obj.company || '').trim();
      const email = (obj.email || '').trim().toLowerCase();

      if (!fullName && !company) {
        emptyCount++;
        bad.push({ rowNum, reason: 'Missing name and company', raw: cols.join(', ') });
        return;
      }
      if (email && !EMAIL_RE.test(email)) {
        badEmailCount++;
        bad.push({ rowNum, reason: `Wrong email (${email})`, raw: cols.join(', ') });
        return;
      }
      if (email && seenEmails.has(email)) {
        dupCount++;
        bad.push({ rowNum, reason: `Duplicate email (${email})`, raw: cols.join(', ') });
        return;
      }
      if (email) seenEmails.add(email);

      const clean: Record<string, string | null> = {};
      if (fullName) clean.name = fullName;
      for (const k of ['job', 'company', 'website', 'email', 'phone', 'linkedin', 'industry', 'city', 'country', 'size', 'maps_url']) {
        if (obj[k]) clean[k] = obj[k];
      }
      good.push(clean);
    });

    return { good, bad, badEmailCount, emptyCount, dupCount };
  }, [rawRows, mapping]);

  const hasNameOrCompany =
    mapping.includes('name') ||
    mapping.includes('first_name') ||
    mapping.includes('company');

  async function startUpload() {
    const uid = newId();
    setUploadId(uid);
    setStep(4);
    setUploading(true);
    setUploadErr(null);
    setResult(null);
    const total = mappedData.good.length;
    setProgress({ sent: 0, total });

    let added = 0;
    let filled = 0;
    let companies = 0;
    let skipped = 0;

    for (let i = 0; i < total; i += 200) {
      const chunk = mappedData.good.slice(i, i + 200);
      const batchId = newId();
      let res: any = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        res = await act(
          'people.upload',
          {
            upload_id: uid,
            file: fileName,
            source,
            rows: chunk,
          },
          batchId
        );
        if (res.ok) break;
      }
      if (!res || !res.ok) {
        setUploadErr(res?.text || 'Upload stopped. Try again.');
        setUploading(false);
        return;
      }
      added += Number(res.data?.added ?? 0);
      filled += Number(res.data?.filled ?? 0);
      companies += Number(res.data?.companies ?? 0);
      skipped += Number(res.data?.left_out ?? res.data?.skipped ?? 0);
      setProgress({ sent: Math.min(total, i + chunk.length), total });
    }

    setResult({ added, filled, companies, skipped });
    setUploading(false);
    await refreshUploads();
    onDone();
  }

  async function undoUpload(idToUndo: string) {
    const res = await run('people.undoUpload', { upload_id: idToUndo });
    if (res.ok) {
      const d = res.data || {};
      show(
        `${Number(d.removed ?? 0)} removed${d.kept ? `, ${d.kept} kept` : ''}`
      );
      if (idToUndo === uploadId && result) {
        setResult({ ...result, undone: true });
      }
      await refreshUploads();
      onDone();
    }
  }

  function downloadProblems() {
    const lines = ['Row,Reason,Data'];
    for (const b of mappedData.bad) {
      const safe = (v: string) => {
        const s = /^[=+\-@]/.test(v) ? `'${v}` : v;
        return `"${s.replace(/"/g, '""')}"`;
      };
      lines.push(`${b.rowNum},${safe(b.reason)},${safe(b.raw)}`);
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `problems-${fileName}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Drawer
      open={open}
      onClose={() => {
        if (uploading) return;
        onClose();
      }}
      title="Bulk add leads"
      subtitle={`Step ${step} of 4`}
    >
      <ErrorBanner error={error} onDismiss={clearError} />
      {fileWarn ? (
        <div className="errbar" role="alert">
          <span>{fileWarn}</span>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="col" style={{ gap: 14 }}>
          <div className="fld">
            <label htmlFor="bulk-src">Source</label>
            <Select
              id="bulk-src"
              className="sel"
              value={source}
              onChange={(e) => setSource(e.target.value as any)}
            >
              {SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>

          <div className="fld">
            <label htmlFor="bulk-file">Choose a CSV file (up to 5 MB, 5,000 rows)</label>
            <input
              id="bulk-file"
              type="file"
              accept=".csv,.txt,.xlsx,.xls"
              className="inp"
              onChange={handleFile}
            />
          </div>

          <div className="fld">
            <label htmlFor="bulk-paste">Or paste rows from a sheet</label>
            <textarea
              id="bulk-paste"
              className="txa"
              placeholder="Paste CSV or tab-separated rows with headers..."
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
            />
          </div>

          <div className="fx" style={{ justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn bk"
              disabled={!pasteText.trim()}
              onClick={() => loadText(pasteText, 'pasted.csv')}
            >
              Next
            </button>
          </div>

          {Array.isArray(uploads) && uploads.length > 0 ? (
            <section className="card" style={{ marginTop: 6 }}>
              <h2 style={{ marginBottom: 8 }}>Recent uploads</h2>
              {uploads.slice(0, 5).map((u) => (
                <div key={u.id} className="li">
                  <div className="grow">
                    <p style={{ fontWeight: 600 }}>{u.file_name}</p>
                    <p className="mu sm">
                      {u.added} added · {u.source} · <Day value={u.created_at} />
                    </p>
                  </div>
                  {!u.undone_at ? (
                    <button
                      type="button"
                      className="btn"
                      disabled={saving}
                      onClick={() => undoUpload(u.id)}
                    >
                      Undo
                    </button>
                  ) : (
                    <span className="chip">Undone</span>
                  )}
                </div>
              ))}
            </section>
          ) : null}
        </div>
      ) : null}

      {step === 2 ? (
        <div className="col" style={{ gap: 12 }}>
          <p className="mu sm">
            Match your columns from <strong>{fileName}</strong> ({rawRows.length} rows).
          </p>
          <div className="col" style={{ gap: 8 }}>
            {headers.map((h, idx) => (
              <div
                key={`${h}-${idx}`}
                className="card"
                style={{ padding: '10px 12px' }}
              >
                <div className="fx sb" style={{ gap: 10 }}>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontWeight: 600 }}>{h}</p>
                    <p className="mu sm">{rawRows[0]?.[idx] || 'Empty in row 1'}</p>
                  </div>
                  <Select
                    className="sel"
                    style={{ width: 150 }}
                    aria-label={`Column ${h}`}
                    value={mapping[idx] || ''}
                    onChange={(e) => {
                      const val = e.target.value as TargetKey;
                      setMapping((prev) =>
                        prev.map((m, i) => {
                          if (i === idx) return val;
                          if (val && m === val) return '';
                          return m;
                        })
                      );
                    }}
                  >
                    {TARGET_FIELDS.map((tf) => (
                      <option key={tf.key} value={tf.key}>
                        {tf.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            ))}
          </div>
          <div className="fx sb" style={{ marginTop: 6 }}>
            <button type="button" className="btn" onClick={() => setStep(1)}>
              Back
            </button>
            <button
              type="button"
              className="btn bk"
              disabled={!hasNameOrCompany}
              onClick={() => setStep(3)}
            >
              Next
            </button>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="col" style={{ gap: 12 }}>
          <div className="k4 k3" style={{ marginBottom: 0 }}>
            <div className="card">
              <p className="mu sm">Ready to add</p>
              <p className="big n">{mappedData.good.length}</p>
            </div>
            <div className="card">
              <p className="mu sm">Wrong email</p>
              <p className="big n">{mappedData.badEmailCount}</p>
            </div>
            <div className="card">
              <p className="mu sm">Duplicate / empty</p>
              <p className="big n">{mappedData.dupCount + mappedData.emptyCount}</p>
            </div>
          </div>

          {mappedData.bad.length > 0 ? (
            <section className="card">
              <h2 style={{ marginBottom: 8 }}>First rows skipped</h2>
              {mappedData.bad.slice(0, 5).map((b) => (
                <div key={`${b.rowNum}-${b.reason}`} className="li">
                  <span className="chip late">Row {b.rowNum}</span>
                  <span className="sm grow">{b.reason}</span>
                </div>
              ))}
            </section>
          ) : null}

          <div className="fx sb">
            <button type="button" className="btn" onClick={() => setStep(2)}>
              Back
            </button>
            <button
              type="button"
              className="btn bk"
              disabled={mappedData.good.length === 0}
              onClick={startUpload}
            >
              Add {mappedData.good.length} people
            </button>
          </div>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="col" style={{ gap: 14 }}>
          <div>
            <p style={{ fontWeight: 600, marginBottom: 6 }}>
              {uploading
                ? `Uploading ${progress.sent} of ${progress.total}...`
                : uploadErr
                  ? 'Upload paused'
                  : 'Upload finished'}
            </p>
            <div className="track" style={{ height: 10 }}>
              <span
                style={{
                  width: `${
                    progress.total > 0
                      ? Math.round((progress.sent / progress.total) * 100)
                      : 0
                  }%`,
                  background: '#2540FF',
                }}
              />
            </div>
          </div>

          {uploadErr ? (
            <div className="errbar">
              <span>{uploadErr}</span>
              <button type="button" className="btn" onClick={startUpload}>
                Try again
              </button>
            </div>
          ) : null}

          {result ? (
            <section className="card col" style={{ gap: 10 }}>
              <div className="fx sb">
                <span>Added</span>
                <strong className="n">{result.added}</strong>
              </div>
              <div className="fx sb">
                <span>Filled missing details</span>
                <strong className="n">{result.filled}</strong>
              </div>
              <div className="fx sb">
                <span>Companies</span>
                <strong className="n">{result.companies}</strong>
              </div>
              <div className="fx sb">
                <span>Left out</span>
                <strong className="n">{result.skipped + mappedData.bad.length}</strong>
              </div>

              <div className="fx" style={{ marginTop: 6, gap: 8 }}>
                {mappedData.bad.length > 0 ? (
                  <button type="button" className="btn" onClick={downloadProblems}>
                    Download problems CSV
                  </button>
                ) : null}
                {!result.undone ? (
                  <button
                    type="button"
                    className="btn"
                    disabled={saving}
                    onClick={() => undoUpload(uploadId)}
                  >
                    Undo this upload
                  </button>
                ) : (
                  <span className="chip">Upload undone</span>
                )}
              </div>
            </section>
          ) : null}
        </div>
      ) : null}
    </Drawer>
  );
}
