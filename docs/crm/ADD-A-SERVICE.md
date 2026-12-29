# Adding a New Service (No Code Needed)

1. Open `/crm/settings` (or the `Prices`, `Timelines`, and `Service steps` tabs in Google Sheets).
2. Add the service package and add-ons under **Services** with their `Service`, `Item ID`, `Name`, `Billing` (`One-time`, `Monthly`, or `Setup`), and `Price`.
3. Add its working-day split in `Timelines` and its client inputs / tasks / launch checks in `Service steps`.
4. The new service appears immediately in `/crm/quotes/new`, project checklists, `/client`, and `/crm/reports` without deploying code.
5. Turning a service `Active: No` hides it from new quotes while keeping existing projects working.
