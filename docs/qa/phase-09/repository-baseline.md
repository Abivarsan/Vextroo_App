# Repository Identity & V2 vs V2_5 Baseline

## 1. Git References (Recorded Read-Only)
| Reference | Commit SHA | Notes |
| :--- | :--- | :--- |
| `refs/heads/V2_5` (Audited HEAD) | `21e98c0c7f3096d415c1e91a42c50aa5ccedcaff` | Clean working tree prior to Phase 09 test/docs additions |
| `refs/remotes/origin/V2` | `f00aa165554cf7a24c0f55e4a85a1634a1878df9` | Latest remote `V2` (`Merge pull request #19 from Abivarsan/V2_4`) |
| `refs/heads/V2` (Local) | `08ee77f7258c1ab3c4bbcbc6bb68f74b1d998a77` | Stale local ref; never checked out or modified |

## 2. Delta Summary (`origin/V2...V2_5`)
Between `origin/V2` (`f00aa16`) and `V2_5` (`21e98c0`), **7 commits** were introduced across **44 files**:
- **39 frontend/view files** (`resources/js/**`, `resources/views/app.blade.php`) implementing Phases 01–08.
- **5 Laravel feature test files** (`QuickProjectCreationTest`, `FasterExpenseLoggingTest`, `CleanerProjectDetailsTest`, `GuidedPayrollTest`, `SimplifiedReportingTest`).
- **0 backend application changes** (`app/` untouched).
- **0 route changes** (`routes/web.php` untouched).
- **0 database migration changes** (`database/migrations/` untouched).
- **0 dependency or build config changes** (`composer.json`, `composer.lock`, `package.json`, `package-lock.json`, `vercel.json` untouched).
- **0 protected Dashboard changes** (`Dashboard.tsx`, `ProjectCard.tsx`, `StatCard.tsx` untouched).

## 3. Verified Runtime & Installed Versions
- **PHP:** `8.3.33`
- **Laravel Framework:** `^13.17` (`inertiajs/inertia-laravel: ^2.0`, `barryvdh/laravel-dompdf: ^3.1`, `tightenco/ziggy: ^2.0`)
- **Node.js / npm:** `v24.15.0` / `11.12.1`
- **Composer:** `2.10.3`
- **Frontend:** React `18.2.0`, TypeScript `5.0.2`, Vite `6.4.4`, Tailwind CSS `3.4.17`, Lucide React `1.16.0`, Headless UI `2.0.0`
- **Test Runner:** PHPUnit `12.5.12` on isolated SQLite `:memory:` (`phpunit.xml`)
