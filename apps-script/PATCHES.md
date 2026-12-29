# Workspace Script Patches (from `workspace-script-v3.txt`)

Apply each "Find this" → "Replace with this" in order inside the AdsPeek Workspace Apps Script project, alongside `Crm.gs`.

---

## 1. `appendMany_`, `append_`, `update_` — bump `rev`

### 1a. `appendMany_`
**Find this:**
```js
function appendMany_(tab, list) {
  if (!list.length) return; const sh = book_(tab).getSheetByName(tab), t = read_(sh), row = t.rows.length ? Math.max.apply(null, t.rows.map(r => r._row)) + 1 : 2;
  if (row + list.length > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), list.length + 20);
  sh.getRange(row, 1, list.length, t.head.length).setValues(list.map(o => t.head.map(h => h === 'Confirm' ? false : safe_(o[h]))));
}
```
**Replace with this:**
```js
function appendMany_(tab, list) {
  if (!list.length) return; const sh = book_(tab).getSheetByName(tab), t = read_(sh), row = t.rows.length ? Math.max.apply(null, t.rows.map(r => r._row)) + 1 : 2;
  if (row + list.length > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), list.length + 20);
  sh.getRange(row, 1, list.length, t.head.length).setValues(list.map(o => t.head.map(h => h === 'Confirm' ? false : safe_(o[h]))));
  if (typeof bumpRev_ === 'function') bumpRev_();
}
```

### 1b. `append_`
**Find this:**
```js
function append_(tab, o) {
  const sh = book_(tab).getSheetByName(tab), t = read_(sh);
  const row = t.rows.length ? Math.max.apply(null, t.rows.map(r => r._row)) + 1 : 2;
  if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 20);
  sh.getRange(row, 1, 1, t.head.length).setValues([t.head.map(h => h === 'Confirm' ? false : safe_(o[h]))]);
  return row;
}
```
**Replace with this:**
```js
function append_(tab, o) {
  const sh = book_(tab).getSheetByName(tab), t = read_(sh);
  const row = t.rows.length ? Math.max.apply(null, t.rows.map(r => r._row)) + 1 : 2;
  if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 20);
  sh.getRange(row, 1, 1, t.head.length).setValues([t.head.map(h => h === 'Confirm' ? false : safe_(o[h]))]);
  if (typeof bumpRev_ === 'function') bumpRev_();
  return row;
}
```

### 1c. `update_`
**Find this:**
```js
function update_(tab, row, o) {
  const sh = book_(tab).getSheetByName(tab), head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(h => String(h).trim());
  Object.keys(o).forEach(k => { const c = head.indexOf(k); if (c >= 0) sh.getRange(row, c + 1).setValue(safe_(o[k])); });
}
```
**Replace with this:**
```js
function update_(tab, row, o) {
  const sh = book_(tab).getSheetByName(tab), head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(h => String(h).trim());
  Object.keys(o).forEach(k => { const c = head.indexOf(k); if (c >= 0) sh.getRange(row, c + 1).setValue(safe_(o[k])); });
  if (typeof bumpRev_ === 'function') bumpRev_();
}
```

---

## 2. `book_` — register Delivery book & CRM tabs lazily

**Find this:**
```js
function book_(tab) { const k = SCHEMA[tab].book; return BOOKS_[k] || (BOOKS_[k] = SpreadsheetApp.openById(FILES[k])); }
```
**Replace with this:**
```js
function book_(tab) { if (typeof crmInit_ === 'function') crmInit_(); const k = SCHEMA[tab].book; return BOOKS_[k] || (BOOKS_[k] = SpreadsheetApp.openById(FILES[k])); }
```

---

## 3. `user_` — return current CRM actor when present

**Find this:**
```js
function user_() { try { return Session.getActiveUser().getEmail() || 'Script'; } catch (e) { return 'Script'; } }
```
**Replace with this:**
```js
function user_() { if (typeof CRM_ACTOR_ !== 'undefined' && CRM_ACTOR_) return CRM_ACTOR_; try { return Session.getActiveUser().getEmail() || 'Script'; } catch (e) { return 'Script'; } }
```

---

## 4. `saveLead_` — never overwrite first Source / Campaign; log repeat enquiry

**Find this:**
```js
function saveLead_(b) {
  const phone = b.phone || b.whatsapp || '', prev = findLead_(b.email, phone), open = prev.find(l => ['Won', 'Lost'].indexOf(l.Status) < 0 && !l['Quote No']);
  const o = { Name: b.name, Email: b.email || '', WhatsApp: phone, Needs: [].concat(b.services || b.need || []).join(', '), Notes: [b.goal, b.note || b.message].filter(String).filter(x => x).join('. '), 'Start timing': b.when || b.startTiming || '', Website: b.website || '', Campaign: b.utm_campaign || b.campaign || '', Source: b.source || (b.fbclid || /face|insta|meta|^ig$/i.test(b.utm_source || '') ? 'Meta ads' : b.gclid || /google/i.test(b.utm_source || '') ? 'Google' : 'Website'), 'Updated on': new Date() };
  if (open) { update_('Leads', open._row, o); return open['Lead ID']; }
```
**Replace with this:**
```js
function saveLead_(b) {
  const phone = b.phone || b.whatsapp || '', prev = findLead_(b.email, phone), open = prev.find(l => ['Won', 'Lost'].indexOf(l.Status) < 0 && !l['Quote No']);
  const o = { Name: b.name, Email: b.email || '', WhatsApp: phone, Needs: [].concat(b.services || b.need || []).join(', '), Notes: [b.goal, b.note || b.message].filter(String).filter(x => x).join('. '), 'Start timing': b.when || b.startTiming || '', Website: b.website || '', Campaign: b.utm_campaign || b.campaign || '', Source: b.source || (b.fbclid || /face|insta|meta|^ig$/i.test(b.utm_source || '') ? 'Meta ads' : b.gclid || /google/i.test(b.utm_source || '') ? 'Google' : 'Website'), 'Updated on': new Date() };
  if (open) {
    const keep = { Needs: [open.Needs, o.Needs].filter(String).filter((x, i, a) => a.indexOf(x) === i).join(', '), Notes: [open.Notes, o.Notes].filter(String).join(' | '), 'Updated on': new Date() };
    update_('Leads', open._row, keep);
    append_('Activity', { Time: new Date(), 'Lead ID': open['Lead ID'], 'Quote No': open['Quote No'] || '', Type: 'Repeat enquiry', Outcome: o.Source, Text: [o.Needs, o.Notes].filter(String).join(' — '), By: o.Source });
    return open['Lead ID'];
  }
```

---

## 5. `act_` — enforce strict stage order & payment/approval gates

**Find this:**
```js
    case 'Send design': need(); sendMail_('design_ready', no, {}); stage_(no, 'Design', 'Client approves the design', 'Client'); pause_(no, 'Client'); return 'Design sent, clock paused';
    case 'Change requested': { need(); const n = Number(p['Revisions used'] || 0) + 1; update_('Projects', p._row, { 'Revisions used': n }); resume_(no); stage_(no, 'Design', 'Make the changes'); return n > Number(p['Revision limit'] || 2) ? 'Round ' + n + ' is extra: quote it first' : 'Round ' + n + ' of ' + p['Revision limit']; }
    case 'Design approved': need(); resume_(no); stage_(no, 'Design', 'Start the build after payment', 'Client'); sendMail_('design_approved', no, {}); stepDone_(no, 'Design approved'); return 'Design approved';
    case 'Start build': { need(); const w = waiting_(no); if (w.length) throw new Error(w[0].Payment + ' of ' + rs_(w[0].Balance) + ' is not paid. Set "Work waits" to No in Payments to continue anyway'); stage_(no, 'Build', 'Build and test'); return 'Build started'; }
    case 'Send preview': need(); sendMail_('preview_ready', no, {}); stage_(no, 'Approve', 'Client checks the preview', 'Client'); pause_(no, 'Client'); return 'Preview sent, clock paused';
    case 'Preview approved': need(); resume_(no); stage_(no, 'Launch', 'Collect the last payment, then transfer'); stepDone_(no, 'Preview approved'); stepDone_(no, 'Before transfer'); return 'Preview approved';
    case 'Store transferred': need(); paidGate_(no); stage_(no, 'Handover', 'Client accepts the store within 7 days', 'Client'); return sendMail_('store_transfer', no, {});
    case 'Send handover': { need(); paidGate_(no); const f = signOff_(no), end = plus_(today_(), num_('Free fixes (days)', 15)); sendMail_('handover', no, {}, f); finalInvoice_(no); stage_(no, 'Support', 'Free fixes until ' + fmt_(end), 'Nobody'); update_('Projects', p._row, { 'Handover sent on': new Date(), 'Completed on': today_(), 'Support ends': end, 'Check-in date': plus_(today_(), 30) }); return 'Handover sent'; }
```
**Replace with this:**
```js
    case 'Send design': need(); if (!yes_(p['Content complete'])) throw new Error('Complete content first'); sendMail_('design_ready', no, {}); stage_(no, 'Design', 'Client approves the design', 'Client'); pause_(no, 'Client'); return 'Design sent, clock paused';
    case 'Change requested': { need(); const n = Number(p['Revisions used'] || 0) + 1; update_('Projects', p._row, { 'Revisions used': n }); resume_(no); stage_(no, 'Design', 'Make the changes'); return n > Number(p['Revision limit'] || 2) ? 'Round ' + n + ' is extra: quote it first' : 'Round ' + n + ' of ' + p['Revision limit']; }
    case 'Design approved': need(); if (p.Stage !== 'Design') throw new Error('Design must be sent first'); resume_(no); stage_(no, 'Design', 'Start the build after payment', 'Client'); sendMail_('design_approved', no, {}); stepDone_(no, 'Design approved'); if (waiting_(no).length) pause_(no, 'Client'); return 'Design approved';
    case 'Start build': { need(); if (!yes_(p['Content complete'])) throw new Error('Complete content first'); if (p.Stage !== 'Design' || !String(p['Next step'] || '').match(/build|payment/i)) throw new Error('Design must be approved first'); const w = waiting_(no); if (w.length) throw new Error(w[0].Payment + ' of ' + rs_(w[0].Balance) + ' is not paid. Set "Work waits" to No in Payments to continue anyway'); stage_(no, 'Build', 'Build and test'); return 'Build started'; }
    case 'Send preview': need(); if (p.Stage !== 'Build') throw new Error('Start build first'); sendMail_('preview_ready', no, {}); stage_(no, 'Approve', 'Client checks the preview', 'Client'); pause_(no, 'Client'); return 'Preview sent, clock paused';
    case 'Preview approved': need(); if (p.Stage !== 'Approve') throw new Error('Send preview first'); resume_(no); stage_(no, 'Launch', 'Collect the last payment, then transfer'); stepDone_(no, 'Preview approved'); stepDone_(no, 'Before transfer'); return 'Preview approved';
    case 'Store transferred': need(); if (p.Stage !== 'Launch') throw new Error('Preview must be approved first'); paidGate_(no); stage_(no, 'Handover', 'Client accepts the store within 7 days', 'Client'); return sendMail_('store_transfer', no, {});
    case 'Send handover': { need(); if (p.Stage !== 'Handover') throw new Error('Transfer store first'); paidGate_(no); const f = signOff_(no), end = plus_(today_(), num_('Free fixes (days)', 15)); sendMail_('handover', no, {}, f); finalInvoice_(no); stage_(no, 'Support', 'Free fixes until ' + fmt_(end), 'Nobody'); update_('Projects', p._row, { 'Handover sent on': new Date(), 'Completed on': today_(), 'Support ends': end, 'Check-in date': plus_(today_(), 30) }); return 'Handover sent'; }
```

---

## 6. `UPLOADS` — add folders 7 and 8

**Find this:**
```js
const UPLOADS = ['1. Products', '2. Brand story', '3. About us', '4. Contact details', '5. Images & logo', '6. Anything else'];
```
**Replace with this:**
```js
const UPLOADS = ['1. Products', '2. Brand story', '3. About us', '4. Contact details', '5. Images & logo', '6. Anything else', '7. Policies and GST', '8. Access and accounts'];
```
*(Keep `UPLOADS.slice(0, 5)` inside `contentCheck_()` so it continues counting the first 5.)*

---

## 7. `backup_` — include Delivery book

**Find this:**
```js
function backup_() { const f = sub_(DriveApp.getFolderById(FILES.backups), Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd')); ['main', 'leads', 'quotes', 'clients', 'payments', 'projects', 'expenses', 'reports', 'settings'].forEach(k => { const x = DriveApp.getFileById(FILES[k]); x.makeCopy(x.getName(), f); }); }
```
**Replace with this:**
```js
function backup_() { if (typeof crmInit_ === 'function') crmInit_(); const f = sub_(DriveApp.getFolderById(FILES.backups), Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd')); ['main', 'leads', 'quotes', 'clients', 'payments', 'projects', 'expenses', 'reports', 'settings', 'delivery'].forEach(k => { if (!FILES[k]) return; const x = DriveApp.getFileById(FILES[k]); x.makeCopy(x.getName(), f); }); }
```

---

## 8. `doPost` — route `crm.*`, `client.*`, `link.*` to `crmPost_`

**Find this:**
```js
  const tk = PropertiesService.getScriptProperties().getProperty('API_TOKEN'); if (!tk || b.token !== tk) return json_({ ok: false, error: 'unauthorised' });
  if (b.hp) return json_({ ok: true }); const lock = LockService.getScriptLock(); lock.waitLock(45000);
```
**Replace with this:**
```js
  const tk = PropertiesService.getScriptProperties().getProperty('API_TOKEN'); if (!tk || b.token !== tk) return json_({ ok: false, error: 'unauthorised' });
  if (b.hp) return json_({ ok: true });
  if (/^(crm|client|link)\./.test(String(b.action || '')) && typeof crmPost_ === 'function') return crmPost_(b);
  const lock = LockService.getScriptLock(); lock.waitLock(45000);
```

---

## 9. `doGet` — add `paymentPlans` and `normalPlan`

**Find this:**
```js
  const items = table_('Prices').rows.filter(r => r['Item ID'] && !same_(r.Active, 'No')).map((r, i) => ({ service: r.Service, id: r['Item ID'], name: r.Item, description: r.Description || '', price: Number(r.Price) || 0, billing: r.Billing || 'One-time', unit: r.Unit || '', includes: String(r.Includes || '').split(',').map(x => x.trim()).filter(String), sort: i })), s = rules_(), std = planRows_(s['Normal payment plan']).map(r => Number(r['Share %']) || 0).concat([0, 0, 0]).slice(0, 3);   // the website expects exactly three numbers
  return json_({ ok: true, version: String(items.length) + '-' + items.reduce((a, i) => a + i.price, 0), updatedAt: new Date().toISOString(), items: items, settings: { milestones: std, fx: { INR: 1, USD: num_('USD rate (\u20B9 per $)', 0), EUR: num_('EUR rate (\u20B9 per \u20AC)', 0) }, defaultGst: num_('Default GST %', 0), gstRates: String(s['GST rates'] || '0, 5, 12, 18').split(',').map(Number), freeDiscount: num_('Discount needs a reason above %', 10) } }); }
```
**Replace with this:**
```js
  const items = table_('Prices').rows.filter(r => r['Item ID'] && !same_(r.Active, 'No')).map((r, i) => ({ service: r.Service, id: r['Item ID'], name: r.Item, description: r.Description || '', price: Number(r.Price) || 0, billing: r.Billing || 'One-time', unit: r.Unit || '', includes: String(r.Includes || '').split(',').map(x => x.trim()).filter(String), sort: i })), s = rules_(), std = planRows_(s['Normal payment plan']).map(r => Number(r['Share %']) || 0).concat([0, 0, 0]).slice(0, 3);
  const plans = uniq_(table_('Payment plans').rows.map(r => r.Plan)).map(n => ({ name: n, payments: planRows_(n).map(r => ({ payment: r.Payment, share: Number(r['Share %']) || 0, amount: Number(r['Fixed amount']) || 0, when: r['Due when'], waits: r['Work waits'] })) }));
  return json_({ ok: true, version: String(items.length) + '-' + items.reduce((a, i) => a + i.price, 0), updatedAt: new Date().toISOString(), items: items, settings: { milestones: std, paymentPlans: plans, normalPlan: s['Normal payment plan'] || 'Standard', fx: { INR: 1, USD: num_('USD rate (\u20B9 per $)', 0), EUR: num_('EUR rate (\u20B9 per \u20AC)', 0) }, defaultGst: num_('Default GST %', 0), gstRates: String(s['GST rates'] || '0, 5, 12, 18').split(',').map(Number), freeDiscount: num_('Discount needs a reason above %', 10) } }); }
```

---

## 10. `sendMail_` — use current client Email

**Find this:**
```js
  const me = Session.getEffectiveUser().getEmail(), real = f.to || (no ? quote_(no).Email : ''), to = m === 'Test' ? me : real, sub = (m === 'Test' ? '[TEST for ' + real + '] ' : '') + fill(t.Subject), body = fill(t.Message), o = { name: f.sign + ' | adspeek' };
```
**Replace with this:**
```js
  const me = Session.getEffectiveUser().getEmail(), real = f.to || (c && c.Email ? c.Email : (no ? quote_(no).Email : '')), to = m === 'Test' ? me : real, sub = (m === 'Test' ? '[TEST for ' + real + '] ' : '') + fill(t.Subject), body = fill(t.Message), o = { name: f.sign + ' | adspeek' };
```

---

## 11. `mainData_` — include silent clients (10+ working days) in `todo`

**Find this:**
```js
  agreed.filter(p => payStatus_(p) === 'Overdue').forEach(p => todo.push(['Payment overdue', p.Business, p.Payment + ' ' + rs_(bal(p)), p['Quote No']]));
```
**Replace with this:**
```js
  agreed.filter(p => payStatus_(p) === 'Overdue').forEach(p => todo.push(['Payment overdue', p.Business, p.Payment + ' ' + rs_(bal(p)), p['Quote No']]));
  pr.filter(p => p.Stage === 'Content' && !yes_(p['Content complete']) && p['Stage since'] && workBetween_(p['Stage since'], t) >= 10).forEach(p => todo.push(['Silent client', p.Business, 'Call client for content', p['Quote No']]));
```
