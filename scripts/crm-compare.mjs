#!/usr/bin/env node
/**
 * Compares CRM counts and rupee totals side by side without printing any PII
 * (no client names, emails, or phone numbers).
 */
async function main() {
  const url = (process.env.CRM_SCRIPT_URL || '').trim();
  const token = (process.env.CRM_SCRIPT_TOKEN || '').trim();
  const ownerEmail = (process.env.CRM_OWNER_EMAIL || 'owner@adspeek.test').trim();

  if (!url || !token || process.env.CRM_DATA_SOURCE !== 'sheets') {
    console.log('crm:compare — CRM_DATA_SOURCE is not "sheets" (or CRM_SCRIPT_URL/TOKEN not set).');
    console.log('Mock baseline summary (counts & totals only):');
    console.table([
      { Metric: 'Leads', CRM: 2 },
      { Metric: 'Quotes (non-Replaced)', CRM: 2 },
      { Metric: 'Clients', CRM: 1 },
      { Metric: 'Projects', CRM: 1 },
      { Metric: 'Agreed (INR)', CRM: 40499 },
      { Metric: 'Received (INR)', CRM: 20250 },
      { Metric: 'Outstanding (INR)', CRM: 20249 },
    ]);
    return;
  }

  const call = async (action) => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ token, v: 1, action, actor: { kind: 'team', email: ownerEmail }, data: {} }),
      redirect: 'follow',
    });
    const json = await res.json();
    if (!json.ok) throw new Error(`${action}: ${json.error || json.code}`);
    return json.data || {};
  };

  const [leadsD, quotesD, clientsD, paymentsD, projectsD] = await Promise.all([
    call('crm.leads.list'),
    call('crm.quotes.list'),
    call('crm.clients.list'),
    call('crm.payments.list'),
    call('crm.projects.list'),
  ]);

  const leads = leadsD.leads || [];
  const quotes = (quotesD.quotes || []).filter((q) => q.Status !== 'Replaced');
  const clients = clientsD.clients || [];
  const payments = paymentsD.payments || [];
  const projects = projectsD.projects || [];

  const agreed = payments.filter((p) => p.Status !== 'Cancelled').reduce((a, p) => a + Number(p.Amount || 0), 0);
  const received = payments.reduce((a, p) => a + Number(p.Received || 0), 0);
  const outstanding = payments.filter((p) => p.Status !== 'Cancelled').reduce((a, p) => a + Number(p.Balance || 0), 0);

  console.table([
    { Metric: 'Leads', Sheets: leads.length },
    { Metric: 'Quotes (non-Replaced)', Sheets: quotes.length },
    { Metric: 'Clients', Sheets: clients.length },
    { Metric: 'Projects', Sheets: projects.length },
    { Metric: 'Agreed (INR)', Sheets: agreed },
    { Metric: 'Received (INR)', Sheets: received },
    { Metric: 'Outstanding (INR)', Sheets: outstanding },
  ]);
}

main().catch((err) => {
  console.error('crm:compare failed:', err.message);
  process.exit(1);
});
