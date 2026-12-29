# Document Templates — Payment Plan Placeholders

Do **not** edit live document templates automatically. Update the older **Proposal** and **Quotation v3** Google Slides / Docs templates using these exact placeholders so 1, 2, 3, or custom payment parts render without typed percentages (`10%`, `30%`, `60%`):

## Templates to Update
1. **Proposal template (Google Slides)**
   - **Remove typed rows:** `"10% · To book"`, `"30% · At scope / design sign-off"`, `"60% · Before launch"` (or any fixed `10%`, `30%`, `60%` table cells).
   - **Replace with 6 dynamic rows** (unused rows are automatically removed by `slides_()`):
     - Row 1: `{{pay1_name}}` | `{{pay1_share}}` | `{{pay1_when}}` | `{{pay1_amount}}`
     - Row 2: `{{pay2_name}}` | `{{pay2_share}}` | `{{pay2_when}}` | `{{pay2_amount}}`
     - Row 3: `{{pay3_name}}` | `{{pay3_share}}` | `{{pay3_when}}` | `{{pay3_amount}}`
     - Row 4: `{{pay4_name}}` | `{{pay4_share}}` | `{{pay4_when}}` | `{{pay4_amount}}`
     - Row 5: `{{pay5_name}}` | `{{pay5_share}}` | `{{pay5_when}}` | `{{pay5_amount}}`
     - Row 6: `{{pay6_name}}` | `{{pay6_share}}` | `{{pay6_when}}` | `{{pay6_amount}}`
2. **Quotation v3 & Agreement templates**
   - Replace any typed `"10% advance"` / `"30%"` / `"60%"` with `{{first_amount}}` and `{{pay1_name}}`–`{{pay6_amount}}`.
