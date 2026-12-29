#!/usr/bin/env node
/**
 * Production page smoke test for /crm, /client, and /q routes across all sample roles.
 * Runs against `next start` with CRM_DATA_SOURCE=mock and all live env vars emptied.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const PORT = Number(process.env.CRM_PAGES_PORT || 3199);
const BASE_URL = `http://127.0.0.1:${PORT}`;

const TEAM_ROLES = [
  { email: 'owner@example.com', label: 'Owner (Ritesh Singh)' },
  { email: 'lead@example.com', label: 'Project lead (Ananya)' },
  { email: 'sales@example.com', label: 'Sales (Kabir)' },
  { email: 'accounts@example.com', label: 'Accounts (Meera)' },
  { email: 'dev@example.com', label: 'Developer (Vikram)' },
];

const CRM_ROUTES = [
  '/crm',
  '/crm/leads',
  '/crm/leads/TL0001',
  '/crm/quotes',
  '/crm/quotes/new',
  '/crm/quotes/TESTQ-2026-0001',
  '/crm/clients',
  '/crm/clients/C0001',
  '/crm/payments',
  '/crm/projects',
  '/crm/projects/TESTQ-2026-0002',
  '/crm/dev',
  '/crm/monthly',
  '/crm/expenses',
  '/crm/reports',
  '/crm/settings',
];

const CLIENT_ROUTES = ['/client', '/client/payments', '/client/requests', '/client/files'];
const PUBLIC_ROUTES = ['/q/demo-kora-link'];

function startServer() {
  const env = {
    ...process.env,
    NODE_ENV: 'production',
    CRM_ENABLED: 'true',
    CRM_DATA_SOURCE: 'mock',
    CRM_SESSION_SECRET: process.env.CRM_SESSION_SECRET || 'dev-crm-pages-test-secret-0123456789',
    APPS_SCRIPT_URL: '',
    APPS_SCRIPT_TOKEN: '',
    LEAD_SHEET_URL: '',
    LEAD_WEBHOOK_URL: '',
    LEAD_WEBHOOK_TOKEN: '',
    META_CAPI_TOKEN: '',
    NEXT_PUBLIC_META_PIXEL_ID: '',
  };
  const proc = spawn('npx', ['next', 'start', '-p', String(PORT)], {
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return proc;
}

async function waitForReady(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Server did not become ready at ${url} within ${timeoutMs}ms`);
}

async function checkRoute(page, roleName, route, failures) {
  const consoleErrors = [];
  const pageErrors = [];
  const onConsole = (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  };
  const onPageError = (err) => {
    pageErrors.push(String(err));
  };
  page.on('console', onConsole);
  page.on('pageerror', onPageError);

  try {
    const res = await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle', timeout: 20000 });
    const status = res ? res.status() : 0;
    if (status !== 200) {
      failures.push({ role: roleName, route, reason: `HTTP ${status}` });
      return;
    }
    const h1Count = await page.locator('h1').count();
    if (h1Count === 0) {
      failures.push({ role: roleName, route, reason: 'Missing <h1>' });
      return;
    }
    const h1Text = (await page.locator('h1').first().textContent())?.trim() || '';
    if (!h1Text) {
      failures.push({ role: roleName, route, reason: 'Empty <h1>' });
      return;
    }
    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      failures.push({
        role: roleName,
        route,
        reason: `Errors: ${[...consoleErrors, ...pageErrors].join(' | ').slice(0, 220)}`,
      });
    }
  } catch (err) {
    failures.push({ role: roleName, route, reason: String(err).slice(0, 220) });
  } finally {
    page.off('console', onConsole);
    page.off('pageerror', onPageError);
  }
}

async function main() {
  const server = startServer();
  let browser;
  const failures = [];
  let totalChecks = 0;

  try {
    await waitForReady(`${BASE_URL}/crm/login`);
    browser = await chromium.launch({ headless: true });

    for (const role of TEAM_ROLES) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      await page.goto(`${BASE_URL}/crm/login`, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: role.label }).click();
      await page.waitForURL((url) => url.pathname === '/crm' || url.pathname === '/crm/', { timeout: 15000 });

      for (const route of CRM_ROUTES) {
        totalChecks += 1;
        await checkRoute(page, role.email, route, failures);
        if (process.env.CRM_SCREENSHOTS === '1' && role.email === 'owner@example.com') {
          const outDir = path.join(process.cwd(), 'docs/crm/screens');
          fs.mkdirSync(outDir, { recursive: true });
          const slug = route.replace(/^\//, '').replace(/\//g, '_') || 'crm';
          await page.setViewportSize({ width: 1440, height: 900 });
          await page.screenshot({ path: path.join(outDir, `${slug}-1440.png`), fullPage: false });
          await page.setViewportSize({ width: 390, height: 844 });
          await page.screenshot({ path: path.join(outDir, `${slug}-390.png`), fullPage: false });
          await page.setViewportSize({ width: 1440, height: 900 });
        }
      }
      await context.close();
    }

    // Client portal routes
    {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      await page.goto(`${BASE_URL}/client/login`, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: /Send sign-in code/i }).click();
      await page.getByLabel(/6-digit code/i).fill('123456');
      await page.getByRole('button', { name: /Sign in/i }).click();
      await page.waitForURL((url) => url.pathname === '/client' || url.pathname === '/client/', { timeout: 15000 });

      for (const route of CLIENT_ROUTES) {
        totalChecks += 1;
        await checkRoute(page, 'client:rohan@example.com', route, failures);
      }
      await context.close();
    }

    // Public quote link
    {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      for (const route of PUBLIC_ROUTES) {
        totalChecks += 1;
        await checkRoute(page, 'public', route, failures);
      }
      await context.close();
    }

    console.log(`crm:pages checked ${totalChecks} routes, failures: ${failures.length}`);
    if (failures.length > 0) {
      console.table(failures);
      process.exitCode = 1;
    }
  } finally {
    if (browser) await browser.close();
    server.kill('SIGTERM');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
