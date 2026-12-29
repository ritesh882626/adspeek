# Adding a Connected System (Event Handler Pattern)

Every CRM write appends an `Events` row (`quote.created`, `payment.received`, `project.step`, `design.approved`, etc.).

1. Add a row to the `Systems` tab (`Key`, `Name`, `Menu group`, `Route`, `Status: Off | Test | On`, `Roles`).
2. To react to events (for example WhatsApp or Razorpay later), add one small handler file in Apps Script that checks the `Systems` row status (`On` / `Test`) before running and writes to `Log`.
3. Turning the system `Off` in `/crm/settings` disables it immediately without changing core CRM code.
