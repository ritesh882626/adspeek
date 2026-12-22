/**
 * adspeek — Website inputs web app
 * Receives JSON from the website's /api/lead, /api/contact and /api/subscribe routes
 * and appends one row to the matching tab of "adspeek — Website inputs".
 *
 * Setup (one time):
 *  1. Open the Google Sheet "adspeek — Website inputs" → Extensions → Apps Script.
 *  2. Replace Code.gs with this file. Save.
 *  3. Project Settings → Script Properties:
 *       API_TOKEN     = a long random string (same value goes in Vercel env LEAD_WEBHOOK_TOKEN)
 *       NOTIFY_EMAIL  = where new-lead alerts go (optional)
 *  4. Run `testPing` once from the editor and accept the permissions.
 *  5. Deploy → New deployment → Web app → Execute as: Me → Who has access: Anyone → Deploy.
 *  6. Copy the Web app URL into Vercel env LEAD_WEBHOOK_URL. Redeploy the site.
 *
 * Rows are written by header name, so columns can be reordered but must not be renamed.
 */

const TABS = { lead: 'Leads', contact: 'Contact', newsletter: 'Newsletter' };
const TZ = 'Asia/Kolkata';

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const props = PropertiesService.getScriptProperties();
    const token = props.getProperty('API_TOKEN');
    if (!token || body.token !== token) return out_({ ok: false, error: 'unauthorised' });
    const type = String(body.type || 'lead');
    const tab = TABS[type];
    if (!tab) return out_({ ok: false, error: 'unknown type' });
    if (body.hp) { log_(type, 'spam', 'honeypot'); return out_({ ok: true }); }   // silently drop bots

    const now = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss');
    const row = mapRow_(type, body, now);
    if (type === 'newsletter' && emailExists_(row['Email'])) return out_({ ok: true, duplicate: true });

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try { append_(tab, row); } finally { lock.releaseLock(); }

    if (type !== 'newsletter') notify_(type, row, props.getProperty('NOTIFY_EMAIL'));
    return out_({ ok: true, id: row['Lead ID'] || row['Message ID'] || '' });
  } catch (err) {
    log_('error', 'fail', String(err && err.stack || err));
    return out_({ ok: false, error: 'server error' });
  }
}

function doGet() { return out_({ ok: true, service: 'adspeek website inputs' }); }

function mapRow_(type, b, now) {
  const s = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 500);
  const list = v => Array.isArray(v) ? v.join(', ') : s(v);
  const common = {
    'Timestamp': now, 'Page': s(b.page), 'UTM source': s(b.utm_source), 'UTM medium': s(b.utm_medium),
    'UTM campaign': s(b.utm_campaign), 'Referrer': s(b.referrer), 'Device': s(b.device)
  };
  if (type === 'lead') return Object.assign(common, {
    'Lead ID': 'L' + Utilities.formatDate(new Date(), TZ, 'yyMMddHHmmss'),
    'Name': s(b.name, 120), 'WhatsApp': s(b.phone, 30), 'Email': s(b.email, 160), 'Brand or website': s(b.website, 200),
    'Services': list(b.services), 'Goal': s(b.goal, 200), 'Start timing': s(b.when, 80), 'Message': s(b.note || b.message, 2000),
    'WhatsApp updates OK': b.whatsappOptIn === false ? 'No' : 'Yes', 'Landing page': s(b.landingPage),
    'Source': s(b.source, 60), 'Client viewed': s(b.client, 120),
    'UTM content': s(b.utm_content), 'UTM term': s(b.utm_term), 'gclid': s(b.gclid), 'fbclid': s(b.fbclid), 'Status': 'New'
  });
  if (type === 'contact') return Object.assign(common, {
    'Message ID': 'C' + Utilities.formatDate(new Date(), TZ, 'yyMMddHHmmss'),
    'Topic': s(b.topic, 80), 'Name': s(b.name, 120), 'Phone': s(b.phone, 30), 'Email': s(b.email, 160), 'Message': s(b.message, 3000), 'Status': 'New'
  });
  return { 'Timestamp': now, 'Email': s(b.email, 160).toLowerCase(), 'Page': s(b.page), 'Source': s(b.source || 'footer', 60),
           'UTM source': s(b.utm_source), 'UTM campaign': s(b.utm_campaign), 'Status': 'Subscribed' };
}

function append_(tabName, obj) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(tabName);
  if (!sh) throw new Error('Missing tab: ' + tabName);
  const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(h => String(h).trim());
  const row = head.map(h => (obj[h] === undefined ? '' : obj[h]));
  // Prevent formula injection from public input
  sh.appendRow(row.map(v => (typeof v === 'string' && /^[=+\-@]/.test(v)) ? "'" + v : v));
}

function emailExists_(email) {
  if (!email) return false;
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TABS.newsletter);
  const n = sh.getLastRow();
  if (n < 2) return false;
  return sh.getRange(2, 2, n - 1, 1).getValues().some(r => String(r[0]).toLowerCase() === email);
}

function notify_(type, row, to) {
  if (!to) return;
  const subject = type === 'lead'
    ? 'New lead: ' + row['Name'] + ' — ' + row['Services']
    : 'New message: ' + row['Name'] + ' — ' + row['Topic'];
  const lines = Object.keys(row).filter(k => row[k]).map(k => k + ': ' + row[k]);
  MailApp.sendEmail(to, subject, lines.join('\n') + '\n\nOpen the sheet: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
}

function log_(type, result, detail) {
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Log');
    if (sh) sh.appendRow([Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'), type, result, String(detail).slice(0, 2000)]);
  } catch (x) {}
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function testPing() { log_('test', 'ok', 'Apps Script can write to this sheet'); }
