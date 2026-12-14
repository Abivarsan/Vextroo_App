# Release Readiness & Rollback Plan

## 1. Mandatory Release Gate Evaluation
| Release Gate | Status | Notes |
| :--- | :---: | :--- |
| Zero unresolved P0 or P1 defects | **PASS** | `0` P0, `0` P1 (`2` pre-existing P2 disclosed) |
| All mandatory business workflows (Phases 01–08, Workflows A/B/C) | **PASS** | Verified via PHPUnit + Puppeteer |
| Financial & Payroll reconciliation | **PASS** | Exact match across backend, UI, CSV, PDF |
| Mandatory authorization (RBAC) tests | **PASS** | Guest redirected, Staff `403` on `/users`, Admin authorized |
| Protected Dashboard visual & file integrity | **PASS** | Zero edits; pixel-identical `390px` & `1440px` screenshots |
| TypeScript (`tsc --noEmit`) & Vite Production Build | **PASS** | Exit code `0`, `0` errors |
| Automated regression test suite (`php artisan test`) | **PASS** | `121/121` passed (`1,259` assertions) |
| Physical iOS/Android device verification | **NOT TESTED** | Emulated in Chromium only |
| Online dependency advisory scan (`composer audit` / `npm audit`) | **BLOCKED** | Offline sandbox policy (zero dependency changes since `origin/V2`) |

### Overall Release Readiness Classification
**CONDITIONALLY READY**

### Conditions Before Production Release
1. Complete a quick manual smoke check on a physical iOS/Android device (virtual keyboard on Attendance/Expense forms, native receipt file/camera picker, CSV/PDF download).
2. Run `composer audit --locked` and `npm audit` on a network-enabled machine before merging PR to `V2`.
3. Owner acknowledgement of pre-existing `P2` items (`D-01` CSV formula neutralization, `D-02` Vercel `/tmp/storage` receipt persistence) as either accepted for this release or scheduled for a follow-up patch.

---

## 2. Backup & Rollback Plan (For Future Approved Release — NOT EXECUTED)
- **Current Production Reference (`origin/V2`):** `f00aa165554cf7a24c0f55e4a85a1634a1878df9`
- **Audited Candidate (`V2_5`):** `21e98c0c7f3096d415c1e91a42c50aa5ccedcaff`
- **Database Migration Risk:** **None** (`0` new migrations between `origin/V2` and `V2_5`).
- **Pre-Release Backup:** Take a manual Neon PostgreSQL branch/snapshot backup prior to merging `V2_5` → `V2` and verify snapshot readability.
- **Post-Release Smoke Tests:** Login as Admin & Staff, verify Dashboard, create/view test project, verify Attendance matrix, inspect Payroll run, generate `R01`/`R02`/`R04` + CSV/PDF export.
- **Rollback Trigger & Procedure:** If any 5xx error, auth regression, or UI blocker appears on Vercel production:
  1. Immediately promote the previous `f00aa16` deployment in **Vercel Deployments → Instant Rollback** (zero-downtime frontend/app rollback).
  2. Revert the merge commit on `V2` via GitHub PR.
  3. Because `V2_5` contains **no schema migrations**, application rollback does **not** require destructive database rollback (and any new production transactions created post-release remain intact in Neon PostgreSQL).
