# AdsPeek CRM — Script Actions Inventory

Every handler in `apps-script/Crm.gs`, what it reads/writes, who may call it, and the test that verifies it.

| Action | Writes | Allowed Roles | Test Proof |
|---|---|---|---|
| `crm.pulse` | Read-only | Token only | `lib/crm/connected.test.ts` (`change number works without a person`) |
| `crm.me` | Read-only | Active team member | `apps-script/tests/crm-engine.test.ts` |
| `crm.overview` | Read-only | Owner, Project lead, Sales, Accounts | `lib/crm/connected.test.ts`, `lib/crm/connected-2.test.ts` |
| `crm.leads.list` | Read-only | Owner, Sales (Own) | `lib/crm/connected.test.ts`, `apps-script/tests/crm-engine.test.ts` |
| `crm.lead.get` | Read-only | Owner, Sales (Own) | `lib/crm/connected.test.ts` |
| `crm.lead.save` | `Leads`, `Events` | Owner, Sales (Own) | `lib/crm/connected-2.test.ts` (`sales cannot change another person's lead`) |
| `crm.lead.log` | `Activity`, `Leads`, `Events` | Owner, Sales (Own) | `lib/crm/connected.test.ts` (`lead note`) |
| `crm.lead.status` | `Leads`, `Activity`, `Events` | Owner, Sales (Own) | `apps-script/tests/crm-engine.test.ts` |
| `crm.quotes.list` | Read-only | Owner, Project lead (no ₹), Sales (Own), Accounts | `lib/crm/connected-2.test.ts`, `apps-script/tests/crm-engine.test.ts` |
| `crm.quote.get` | Read-only | Same as `crm.quotes.list` | `lib/crm/connected.test.ts`, `lib/crm/connected-2.test.ts` |
| `crm.quote.create` | `Quotes`, `Quote Items`, `Payments`, `Events` | Owner, Sales | `lib/crm/connected.test.ts`, `lib/crm/connected-2.test.ts` |
| `crm.quote.revise` | `Quotes`, `Quote Items`, `Payments`, `Events` | Owner, Sales (Own) | `lib/crm/connected-2.test.ts` (`after a revision, opening the quote shows the newest version`) |
| `crm.quote.approveDiscount` | `Quotes`, `Events` | Owner | `apps-script/tests/crm-engine.test.ts` |
| `crm.quote.link` | `Links`, `Events` | Owner, Sales (Own) | `lib/crm/connected.test.ts`, `lib/crm/connected-2.test.ts` |
| `crm.plan.change` | `Payments`, `Payment plan changes`, `Events` | Owner, Accounts (with client `plan_change` link) | `lib/crm/connected-3.test.ts` (`crm.plan.change requires a signed client plan_change link`) |
| `crm.clients.list` | Read-only | Owner, Project lead (Assigned), Sales (Own), Accounts, Developer (Assigned) | `lib/crm/connected.test.ts` |
| `crm.client.get` | Read-only | Same as `crm.clients.list` | `lib/crm/connected.test.ts` |
| `crm.client.save` | `Contacts`, `Events` | Owner, Project lead (Assigned) | `lib/crm/connected.test.ts` (`contact`), `lib/crm/connected-2.test.ts` |
| `crm.clientAccess.add` | `Client access` | Owner, Project lead (Assigned) | `apps-script/tests/crm-engine.test.ts` |
| `crm.clientAccess.off` | `Client access` | Owner, Project lead (Assigned) | `apps-script/tests/crm-engine.test.ts` |
| `crm.payments.list` | Read-only | Owner, Project lead (no ₹), Sales (Own), Accounts | `lib/crm/connected.test.ts`, `lib/crm/connected-2.test.ts` |
| `crm.payment.record` | `Receipts`, `Payments`, `Invoices`, `Credit notes`, `Client requests`, `Events` | Owner, Accounts | `lib/crm/connected.test.ts`, `lib/crm/connected-2.test.ts` |
| `crm.payment.request` | `Events` + email | Owner, Accounts | `apps-script/tests/stress-test.test.ts` |
| `crm.projects.list` | Read-only | Owner, Project lead (Assigned), Sales (Own), Accounts, Developer (Assigned) | `lib/crm/connected.test.ts` |
| `crm.project.get` | Read-only | Same as `crm.projects.list` | `lib/crm/connected.test.ts`, `lib/crm/connected-2.test.ts` |
| `crm.project.step` | `Projects`, `Stage Log`, `Pauses`, `Events` | Owner, Project lead (Assigned) | `lib/crm/connected-2.test.ts` |
| `crm.project.message` | `Messages`, `Events` | Owner, Project lead (Assigned) | `lib/crm/connected.test.ts`, `lib/crm/connected-2.test.ts` |
| `crm.project.override` | `Projects`, `Stage Log`, `Events` | Owner | `apps-script/tests/crm-engine.test.ts` |
| `crm.project.cancel` / `crm.project.refund` | `Payments`, `Credit notes`, `Projects`, `Events` | Owner | `lib/crm/connected.test.ts`, `lib/crm/connected-2.test.ts` |
| `crm.checklist.set` | `Checklist`, `Events` | Owner, Project lead (Assigned), Developer (Build items, Assigned) | `apps-script/tests/crm-engine.test.ts` |
| `crm.change.add` | `Changes`, `Events` | Owner, Project lead (Assigned) | `lib/crm/connected.test.ts` (`change request`) |
| `crm.change.decide` | `Changes` | Owner, Project lead (Assigned) | `apps-script/tests/crm-engine.test.ts` |
| `crm.request.reply` | `Client requests`, `Events` | Owner, Project lead (Assigned) | `lib/crm/connected-3.test.ts` (`crm.request.reply closes a client request with a reply`) |
| `crm.design.send` | `Design versions`, `Projects`, `Pauses`, `Events` | Owner, Project lead (Assigned) | `lib/crm/connected.test.ts`, `lib/crm/connected-2.test.ts` |
| `crm.missing.draft` / `crm.missing.send` | `Events` + email | Owner, Project lead (Assigned) | `apps-script/tests/stress-test.test.ts` |
| `crm.expenses.list` / `crm.expenses.add` | `Expenses` | Owner, Accounts | `lib/crm/connected.test.ts` (`expense`) |
| `crm.reports.get` / `crm.monthly.list` | Read-only | Owner, Accounts | `apps-script/tests/crm-engine.test.ts` |
| `crm.settings.get` / `crm.settings.save` | `Rules`, `Team`, `Prices`, `Systems`, `Payment plans`, `Events` | Owner | `lib/crm/connected.test.ts`, `lib/crm/connected-2.test.ts` (`settings really save`) |
| `crm.team.list` / `crm.team.save` | `Team` | Owner | `apps-script/tests/crm-engine.test.ts` |
| `crm.services.list` / `crm.systems.list` | Read-only | Owner | `apps-script/tests/crm-engine.test.ts` |
| `client.code.request` / `client.code.verify` | Cache OTP (+ email in Live/Test) | Public (rate-limited) | `apps-script/tests/crm-engine.test.ts`, `lib/crm/connected.test.ts` |
| `client.home` | Read-only | Active client (session `clientId`) | `apps-script/tests/crm-engine.test.ts`, `lib/crm/connected-2.test.ts` |
| `client.todo.sent` | `Checklist`, `Events` | Active client (own project) | `lib/crm/client-portal.test.ts` |
| `client.design.decide` | `Design versions`, `Projects`, `Events` | Client Approver (own project) | `lib/crm/client-portal.test.ts` |
| `client.request.add` | `Client requests`, `Events` | Active client (own project/payment) | `lib/crm/connected.test.ts`, `lib/crm/connected-2.test.ts` |
| `client.colleague.add` | `Contacts` | Active client | `lib/crm/connected-2.test.ts` (`client add colleague uses client.colleague.add`) |
| `link.quote.get` | Read-only (allowlisted) | Valid or accepted link token | `lib/crm/connected.test.ts`, `lib/crm/connected-2.test.ts` |
| `link.quote.accept` | `Quotes`, `Payments`, `Links`, `Events` | Valid active link token | `lib/crm/connected-2.test.ts` |
| `link.quote.askChange` | `Client requests`, `Events` | Valid active link token | `apps-script/tests/crm-engine.test.ts` |
