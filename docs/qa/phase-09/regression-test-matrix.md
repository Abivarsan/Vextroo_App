# Regression Test Matrix (Phases 01–08 & Integrated Workflows)

## 1. Phase-by-Phase & Workflow Summary
| Area | Evidence Source | Status |
| :--- | :--- | :---: |
| **Phase 01 — Simplified Sidebar** | `AuthenticatedLayout.tsx` + `Navigation/*`, Puppeteer 9-viewport QA, RBAC check | **PASS** |
| **Phase 02 — Quick Project Creation** | `QuickProjectCreationTest` + `Phase09IntegratedAuditTest` (Workflows A/C) | **PASS** |
| **Phase 03 — Faster Expense Logging** | `FasterExpenseLoggingTest` + `Phase09IntegratedAuditTest` (Workflows A/B) | **PASS** |
| **Phase 04 — One-Tap Attendance** | `AttendanceLoggingTest`, `InactiveWorkerAttendanceTest`, `Phase09IntegratedAuditTest`, Puppeteer resize state check | **PASS** |
| **Phase 05 — Cleaner Project Details** | `CleanerProjectDetailsTest` + `Phase09IntegratedAuditTest` (Variations, Tasks, Billing) | **PASS** |
| **Phase 06 — Guided Payroll** | `GuidedPayrollTest` + `Phase09IntegratedAuditTest` (Calculate, Lock, Settle, Payslip PDF) | **PASS** |
| **Phase 07 — Simplified Reporting** | `SimplifiedReportingTest` + `ReportExportTest` + `R01`–`R12` baseline parity (`12/12` match) | **PASS** |
| **Phase 08 — Mobile UI Polish** | 21-page Puppeteer audit (`320px`, `375px`, `390px`, `414px`, `667×375` landscape, `768px`, `1024px`, `1440px`, `1920px`) — `0px` overflow everywhere | **PASS** |
| **Workflow A — Full Project Lifecycle** | `Phase09IntegratedAuditTest::test_workflow_a_full_project_lifecycle_and_financial_reconciliation` | **PASS** |
| **Workflow B — Multi-Project Isolation** | `Phase09IntegratedAuditTest::test_workflow_b_multi_project_isolation` | **PASS** |
| **Workflow C — Failure & Recovery** | `Phase09IntegratedAuditTest::test_workflow_c_validation_failures_and_rbac_matrix` | **PASS** |
| **Protected Dashboard Visual Parity** | `Dashboard.tsx`/`ProjectCard.tsx`/`StatCard.tsx` untouched; pixel-identical before/after screenshots (`390px`, `1440px`) | **PASS** |
| **Firefox / WebKit Cross-Browser** | Not installed in local sandbox | **NOT TESTED** |
| **Physical iOS Safari / Android Chrome** | Hardware virtual keyboard, native camera capture, physical notch safe-area, mobile downloads | **NOT TESTED** |
| **Dependency Vulnerability Audit** | `composer audit --locked` & `npm audit` blocked by offline sandbox network policy | **BLOCKED** |

## 2. Technical Verification Commands
| Command | Exit Code | Result | Details |
| :--- | :---: | :---: | :--- |
| `npx.cmd tsc --noEmit` | `0` | **PASS** | Zero TypeScript errors |
| `npm.cmd run build` | `0` | **PASS** | Vite `6.4.4`, `2945` modules, built in `7.62s` (`app.js` 361.49 kB / 120.13 kB gzip) |
| `php artisan test` | `0` | **PASS** | `121/121` tests passed, `1,259` assertions, `0` failures, `15.34s` |
| `git diff --check` | `0` | **PASS** | Zero whitespace or conflict-marker issues |
