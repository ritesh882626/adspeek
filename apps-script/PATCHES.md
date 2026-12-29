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
    case 'Send design': need(); if (!yes_(p['Content complete'])) throw new Error('Complete content first'); if (Number(p['Revisions used'] || 0) > Number(p['Revision limit'] || 2) && (typeof crmHasExtraDesignQuote_ !== 'function' || !crmHasExtraDesignQuote_(no))) throw new Error('Included design rounds used. Quote an extra round first'); sendMail_('design_ready', no, {}); stage_(no, 'Design', 'Client approves the design', 'Client'); pause_(no, 'Client', 'Client approves design'); return 'Design sent, clock paused';
    case 'Change requested': { need(); const n = Number(p['Revisions used'] || 0) + 1; update_('Projects', p._row, { 'Revisions used': n }); resume_(no); stage_(no, 'Design', 'Make the changes'); return n > Number(p['Revision limit'] || 2) ? 'Round ' + n + ' is extra: quote it first' : 'Round ' + n + ' of ' + p['Revision limit']; }
    case 'Design approved': need(); if (p.Stage !== 'Design') throw new Error('Design must be sent first'); resume_(no); stage_(no, 'Design', 'Start the build after payment', 'Client'); sendMail_('design_approved', no, {}); stepDone_(no, 'Design approved'); if (typeof crmTickStep_ === 'function') crmTickStep_(no, '20'); if (waiting_(no).length) pause_(no, 'Client', 'Waiting for build payment'); return 'Design approved';
    case 'Start build': { need(); if (!yes_(p['Content complete'])) throw new Error('Complete content first'); if (p.Stage !== 'Design' || !String(p['Next step'] || '').match(/build|payment/i)) throw new Error('Design must be approved first'); const w = waiting_(no); if (w.length) throw new Error(w[0].Payment + ' of ' + rs_(w[0].Balance) + ' is not paid. Set "Work waits" to No in Payments to continue anyway'); stage_(no, 'Build', 'Build and test'); return 'Build started'; }
    case 'Send preview': need(); if (p.Stage !== 'Build') throw new Error('Start build first'); sendMail_('preview_ready', no, {}); stage_(no, 'Approve', 'Client checks the preview', 'Client'); pause_(no, 'Client', 'Client checks preview'); return 'Preview sent, clock paused';
    case 'Preview approved': need(); if (p.Stage !== 'Approve') throw new Error('Send preview first'); resume_(no); stage_(no, 'Launch', 'Collect the last payment, then transfer'); stepDone_(no, 'Preview approved'); stepDone_(no, 'Before transfer'); return 'Preview approved';
    case 'Store transferred': need(); if (p.Stage !== 'Launch') throw new Error('Preview must be approved first'); if (typeof crmOpenLaunchSteps_ === 'function') { const openSteps = crmOpenLaunchSteps_(no); if (openSteps.length) throw new Error('Open launch-blocking checklist steps: ' + openSteps.join(', ')); } paidGate_(no); stage_(no, 'Handover', 'Client accepts the store within 7 days', 'Client'); return sendMail_('store_transfer', no, {});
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

---

## 12. `payStatus_` — keep `Cancelled` status forever

**Find this:**
```js
function payStatus_(p) {
  const bal = Number(p.Amount || 0) - Number(p.Received || 0);
```
**Replace with this:**
```js
function payStatus_(p) {
  if (p.Status === 'Cancelled') return 'Cancelled';
  const bal = Number(p.Amount || 0) - Number(p.Received || 0);
```

---

## 13. `tryOpen_` & `markSigned_` — seed Checklist, Contacts, Client access, and Backup owner

**Find this:**
```js
  if (q['Parent No']) { quoteRow_(no, { Status: 'Won', 'Won on': today_() }); const p = project_(no), x = Number(q['Extra days'] || 0); if (p && x) { update_('Projects', p._row, { 'Days added: extra work': Number(p['Days added: extra work'] || 0) + x, 'Reason for change': no }); clock_(no); } }
  else sendMail_('agreement_signed', no, {}, q['Agreement PDF'] ? file_(q['Agreement PDF']) : null);
  stepDone_(no, 'On signing'); tryOpen_(no); syncClient_(no); return 'Signed by ' + (by || q['Client name']);
```
**Replace with this:**
```js
  if (q['Parent No']) { quoteRow_(no, { Status: 'Won', 'Won on': today_() }); const p = project_(no), x = Number(q['Extra days'] || 0); if (p && x) { update_('Projects', p._row, { 'Days added: extra work': Number(p['Days added: extra work'] || 0) + x, 'Reason for change': no }); clock_(no); } if (typeof crmSeedChecklistForQuote_ === 'function') crmSeedChecklistForQuote_(no); }
  else sendMail_('agreement_signed', no, {}, q['Agreement PDF'] ? file_(q['Agreement PDF']) : null);
  stepDone_(no, 'On signing'); tryOpen_(no); syncClient_(no); return 'Signed by ' + (by || q['Client name']);
```

**Find this:**
```js
  append_('Projects', Object.assign({ 'Quote No': no, Business: q.Business, Client: q['Client name'], Email: q.Email, Stage: 'Content', 'Stage since': today_(), 'Waiting on': 'Client', Pause: 'No', 'Working days': days, 'Start rule': rules_()['Clock starts'] || 'Content complete', 'Content received': 0, 'Content complete': 'No', 'Revisions used': 0, 'Revision limit': num_('Design rounds included', 2), 'Next step': 'Client sends the content', Services: srv.join(', '), Owner: rules_()['Team members'] || '', 'Days added: client': 0, 'Days added: us': 0, 'Days added: extra work': 0, 'Paused days': 0, Testimonial: 'Not asked', 'Case study OK': 'Not asked' }, ph));
```
**Replace with this:**
```js
  append_('Projects', Object.assign({ 'Quote No': no, Business: q.Business, Client: q['Client name'], Email: q.Email, Stage: 'Content', 'Stage since': today_(), 'Waiting on': 'Client', Pause: 'No', 'Working days': days, 'Start rule': rules_()['Clock starts'] || 'Content complete', 'Content received': 0, 'Content complete': 'No', 'Revisions used': 0, 'Revision limit': num_('Design rounds included', 2), 'Next step': 'Client sends the content', Services: srv.join(', '), Owner: rules_()['Team members'] || '', 'Backup owner': rules_()['Backup email'] || 'Owner', 'Days added: client': 0, 'Days added: us': 0, 'Days added: extra work': 0, 'Paused days': 0, Testimonial: 'Not asked', 'Case study OK': 'Not asked' }, ph));
  if (typeof crmOnProjectOpen_ === 'function') crmOnProjectOpen_(no);
```

---

## 14. `pause_` & `resume_` — log `Pauses` tab with Who, Why, From, To

**Find this:**
```js
function pause_(no, who) { const p = project_(no); if (yes_(p.Pause) && p['Paused since']) return; update_('Projects', p._row, { Pause: 'Yes', 'Paused since': today_(), 'Waiting on': who || p['Waiting on'] || 'Client' }); clock_(no); }
function resume_(no) { const p = project_(no); if (!p['Paused since']) { update_('Projects', p._row, { Pause: 'No' }); clock_(no); return; } update_('Projects', p._row, { Pause: 'No', 'Paused since': '', 'Paused days': Number(p['Paused days'] || 0) + Math.max(0, workBetween_(p['Paused since'], today_())), 'Waiting on': 'Us' }); clock_(no); }
```
**Replace with this:**
```js
function pause_(no, who, why) { const p = project_(no); if (yes_(p.Pause) && p['Paused since']) return; const w = who || p['Waiting on'] || 'Client', r = why || p['Next step'] || 'Waiting on client'; update_('Projects', p._row, { Pause: 'Yes', 'Paused since': today_(), 'Waiting on': w }); if (typeof crmLogPause_ === 'function') crmLogPause_(no, w, r); clock_(no); }
function resume_(no) { const p = project_(no); if (!p['Paused since']) { update_('Projects', p._row, { Pause: 'No' }); clock_(no); return; } const d = Math.max(0, workBetween_(p['Paused since'], today_())); update_('Projects', p._row, { Pause: 'No', 'Paused since': '', 'Paused days': Number(p['Paused days'] || 0) + d, 'Waiting on': 'Us' }); if (typeof crmClosePause_ === 'function') crmClosePause_(no, d); clock_(no); }
```

---

## 15. `daily` — mark silent projects `Dormant` after 30 working days

**Find this:**
```js
    table_('Projects').rows.filter(p => mayTouch_(p['Quote No'])).forEach(p => { const age = p['Stage since'] ? Math.round((t - day_(p['Stage since'])) / 864e5) : 0; if (p.Stage === 'Content' && !yes_(p['Content complete']) && [2, 4, 7].indexOf(age) >= 0) sendMail_('content_reminder', p['Quote No'], {}); if (p['Support ends'] && Math.round((day_(p['Support ends']) - t) / 864e5) === 3) sendMail_('support_ending', p['Quote No'], {}); if (p['Completed on'] && Math.round((t - day_(p['Completed on'])) / 864e5) === 7) sendMail_('review_request', p['Quote No'], {}); if (p['Check-in date'] && day_(p['Check-in date']).getTime() === t.getTime()) sendMail_('check_in', p['Quote No'], {}); if (t.getDay() === 5 && ['Design', 'Build', 'Approve', 'Launch'].indexOf(p.Stage) >= 0) sendMail_('friday_update', p['Quote No'], {}); });
```
**Replace with this:**
```js
    table_('Projects').rows.filter(p => mayTouch_(p['Quote No'])).forEach(p => { const age = p['Stage since'] ? Math.round((t - day_(p['Stage since'])) / 864e5) : 0; if (p.Stage === 'Content' && !yes_(p['Content complete']) && workBetween_(p['Stage since'], t) >= 30) { stage_(p['Quote No'], 'Dormant', 'Client silent 30+ working days', 'Client', 'System'); return; } if (p.Stage === 'Content' && !yes_(p['Content complete']) && [2, 4, 7].indexOf(age) >= 0) sendMail_('content_reminder', p['Quote No'], {}); if (p['Support ends'] && Math.round((day_(p['Support ends']) - t) / 864e5) === 3) sendMail_('support_ending', p['Quote No'], {}); if (p['Completed on'] && Math.round((t - day_(p['Completed on'])) / 864e5) === 7) sendMail_('review_request', p['Quote No'], {}); if (p['Check-in date'] && day_(p['Check-in date']).getTime() === t.getTime()) sendMail_('check_in', p['Quote No'], {}); if (t.getDay() === 5 && ['Design', 'Build', 'Approve', 'Launch'].indexOf(p.Stage) >= 0) sendMail_('friday_update', p['Quote No'], {}); });
```

---

## 16. `receive_` — auto-tick final payment checklist step (26)

**Find this:**
```js
  if (projectPaid_(p['Quote No'])) sendMail_('all_paid', p['Quote No'], {});
```
**Replace with this:**
```js
  if (projectPaid_(p['Quote No'])) { if (typeof crmTickStep_ === 'function') crmTickStep_(p['Quote No'], '26'); sendMail_('all_paid', p['Quote No'], {}); }
```

---

## 17. `tryOpen_` — never reuse Client IDs

**Find this:**
```js
  else append_('Clients', { 'Client ID': 'C' + String(table_('Clients').rows.length + 1).padStart(4, '0'), 'Client name': q['Client name'], Business: q.Business, Email: q.Email, WhatsApp: q.WhatsApp, 'Store owner email': q.Email, Approver: q['Client name'], Status: 'Active', 'Client since': today_(), Projects: no, State: q.State, Country: q.Country, Address: q.Address, GSTIN: q.GSTIN });
```
**Replace with this:**
```js
  else append_('Clients', { 'Client ID': typeof crmNextClientId_ === 'function' ? crmNextClientId_() : ('C' + String(table_('Clients').rows.length + 1).padStart(4, '0')), 'Client name': q['Client name'], Business: q.Business, Email: q.Email, WhatsApp: q.WhatsApp, 'Store owner email': q.Email, Approver: q['Client name'], Status: 'Active', 'Client since': today_(), Projects: no, State: q.State, Country: q.Country, Address: q.Address, GSTIN: q.GSTIN });
```

---

## 18. `clearTests` — remove test rows from all 12 new CRM tabs

**Find this:**
```js
function clearTests() {
  let n = 0; const folders = [];
  table_('Clients').rows.filter(c => isTest_(c.Projects) && c['Upload folder']).forEach(c => { ['Upload folder', 'From AdsPeek folder', 'Our files folder'].forEach(k => { if (c[k]) folders.push(idFrom_(c[k])); }); });
  [['Leads', r => /^TL/.test(r['Lead ID'])], ['Quotes', r => isTest_(r['Quote No'])], ['Quote Items', r => isTest_(r['Quote No'])], ['Clients', r => isTest_(r.Projects)], ['Payments', r => isTest_(r['Quote No'])], ['Receipts', r => isTest_(r['Quote No'])], ['Invoices', r => isTest_(r['Quote No'])], ['Invoice Items', r => isTest_(r['Invoice No'])], ['Projects', r => isTest_(r['Quote No'])], ['Stage Log', r => isTest_(r['Quote No'])]].forEach(x => { const t = table_(x[0]); t.rows.filter(x[1]).map(r => r._row).sort((a, b) => b - a).forEach(r => { t.sh.deleteRow(r); n++; }); });
  folders.forEach(id => { try { DriveApp.getFolderById(id).setTrashed(true); } catch (e) {} }); rebuildMain_(); reports_(); log_('Test records removed', '', n + ' rows'); return n + ' test rows removed';
}
```
**Replace with this:**
```js
function clearTests() {
  let n = 0; const folders = [];
  const testClientIds = table_('Clients').rows.filter(c => isTest_(c.Projects)).map(c => c['Client ID']);
  const testLeadIds = table_('Leads').rows.filter(r => /^TL/.test(r['Lead ID'])).map(r => r['Lead ID']);
  table_('Clients').rows.filter(c => isTest_(c.Projects) && c['Upload folder']).forEach(c => { ['Upload folder', 'From AdsPeek folder', 'Our files folder'].forEach(k => { if (c[k]) folders.push(idFrom_(c[k])); }); });
  [['Leads', r => /^TL/.test(r['Lead ID'])], ['Quotes', r => isTest_(r['Quote No'])], ['Quote Items', r => isTest_(r['Quote No'])], ['Clients', r => isTest_(r.Projects)], ['Payments', r => isTest_(r['Quote No'])], ['Receipts', r => isTest_(r['Quote No'])], ['Invoices', r => isTest_(r['Quote No'])], ['Invoice Items', r => isTest_(r['Invoice No'])], ['Projects', r => isTest_(r['Quote No'])], ['Stage Log', r => isTest_(r['Quote No'])]].forEach(x => { const t = table_(x[0]); t.rows.filter(x[1]).map(r => r._row).sort((a, b) => b - a).forEach(r => { t.sh.deleteRow(r); n++; }); });
  if (typeof crmClearTests_ === 'function') n += crmClearTests_(testClientIds, testLeadIds);
  folders.forEach(id => { try { DriveApp.getFolderById(id).setTrashed(true); } catch (e) {} }); rebuildMain_(); reports_(); log_('Test records removed', '', n + ' rows'); return n + ' test rows removed';
}
```

---

## 19. `copyFromOld` — never reuse Client IDs

**Find this:**
```js
append_('Clients', mapClient_(r, table_('Clients').rows.length + 1)); n.clients++;
```
**Replace with this:**
```js
append_('Clients', Object.assign(mapClient_(r, 0), { 'Client ID': typeof crmNextClientId_ === 'function' ? crmNextClientId_() : 'C' + String(table_('Clients').rows.length + 1).padStart(4, '0') })); n.clients++;
```
