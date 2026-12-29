# AdsPeek CRM — Screens Check (`screens-v2`)

| Design File (`crm-build/reference/screens-v2/`) | Built Route | Matches / Remaining Differences |
|---|---|---|
| `Overview.dc.html` | `/crm` | Matches filters (`All`, `Silent`, `Money`, `Stuck`, `Sales`), action button per item, and silent-client panel. |
| `Leads.dc.html` | `/crm/leads`, `/crm/leads/[id]` | Matches split list+detail layout, `Add lead` + `Add from WhatsApp`, possible match `Join`/`Keep separate`, human dates (`12 January`). Join action navigates to matched lead rather than merging rows in-place. |
| `Project.dc.html` | `/crm/projects/[no]` | Matches stage bar, single top box (what is needed, clock pause, working/paused days), single next-step button, cancel with reason+refund rule, and client requests tab. |
| `Payments.dc.html` | `/crm/payments` | Matches 3 totals (`Received`, `Due & Overdue`, `Still to come`), `Client says paid` (`It is in the bank` / `Not found`), split preview, and `Refund` mode. |
| `Client.dc.html` | `/crm/clients/[id]` | Matches contacts + `Make approver` + `Add a person`, payments table with status, quote history, and human dates. |
| `Clients.dc.html` | `/crm/clients` | Matches client list with role scope and summary totals. |
| `Settings.dc.html` | `/crm/settings` | Matches Services, Payment plans, Team & Roles (`Access table by role`), and Systems & Health tabs. |
| `QuoteItems.dc.html` | `/crm/quotes/new`, `/crm/quotes/[no]` | Matches 4-step CRM quote builder and detail view. |
| `QuoteAccept.dc.html` | `/q/[token]` | Matches allowlisted proposal view, acceptance, and accepted state on revisit. |
| `ClientHome.dc.html`, `ClientApprove.dc.html`, `ClientLogin.dc.html`, `TeamLogin.dc.html`, `CrmNav.dc.html`, `Main.dc.html` | `/client`, `/client/login`, `/crm/login`, `CrmShell` | Match core layout and flows; minor spacing/typography differences from static HTML mockups. |
