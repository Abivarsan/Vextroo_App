# Financial, Payroll & Report Export Reconciliation

All financial calculations were executed on isolated `:memory:` SQLite in `Phase09IntegratedAuditTest` against the unmodified backend calculation engine (`PayrollCalculationService`, `GenerateReportAction`, `ProjectDetailViewModel`).

## 1. Workflow A Financial Reconciliation (`PRJ-P09-A`)
| Financial Metric | Expected Value | Actual Backend / UI | Exported (CSV / PDF) | Diff | Status |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Original Contract Amount | `£100,000.00` | `100,000.00` | `100,000.00` | `0.00` | **PASS** |
| Approved Variations | `£20,000.00` | `20,000.00` | `20,000.00` | `0.00` | **PASS** |
| Revised Contract Value (RCV) | `£120,000.00` | `120,000.00` | `120,000.00` | `0.00` | **PASS** |
| Expense Total (2 lines `£1,500` + `£300` tax) | `£1,800.00` | `1,800.00` | Verified | `0.00` | **PASS** |
| Expense Settled / Payable (`£600` paid) | `£600.00` / `£1,200.00` | `600.00` / `1,200.00` | Verified | `0.00` | **PASS** |
| Client Receipts Received (`£10k` + `£20k`) | `£30,000.00` | `30,000.00` | `30,000.00` | `0.00` | **PASS** |
| Client Contract Balance Due (`£120k - £30k`) | `£90,000.00` | `90,000.00` | `90,000.00` | `0.00` | **PASS** |

## 2. Payroll Reconciliation (`WRK-P09-01`, Oct 2026)
- **Inputs:** Daily rate `£120.00/day`, `8.0` std hrs/day (`£15.00/hr`), `1.5×` OT multiplier, 1 Full Day + 1 Half Day (`1.5` days) + `2.0` hrs OT, `£50.00` Salary Advance.
- **Base Pay:** `1.5 × £120.00 = £180.00` → Actual `£180.00` (**PASS**)
- **Overtime Pay:** `2.0 × (£120/8) × 1.5 = £45.00` → Actual `£45.00` (**PASS**)
- **Gross Earning:** `£180.00 + £45.00 = £225.00` → Actual `£225.00` (**PASS**)
- **Advance Deduction:** `£50.00` → Actual `£50.00` (**PASS**)
- **Net Payable:** `£225.00 - £50.00 = £175.00` → Actual `£175.00` (**PASS**)
- **Lock, Settlement & Payslip PDF:** Locked (`status = Locked`), settled `£175.00`, Payslip returned `200 OK` (`%PDF`) (**PASS**)

## 3. Multi-Project Isolation (`PRJ-ISO-A` vs `PRJ-ISO-B`)
- Expense (`£2,500.00`) and Attendance (`8h`) recorded strictly on `PRJ-ISO-A` with shared vendor and worker.
- `R02` for `PRJ-ISO-B` verified `0.00` Posted Non-Labour Expenses and `0.00` Earned Labour Wages (**PASS**).
- `R07` for `PRJ-ISO-B` verified `0` attendance rows (**PASS**).
