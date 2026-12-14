# Security, Authorization, Database & Performance Audit

## 1. RBAC Permission Matrix (Verified in `Phase09IntegratedAuditTest`)
| Module / Endpoint | Guest | Staff (`role=staff`) | Admin (`role=admin`) | Status |
| :--- | :---: | :---: | :---: | :---: |
| `/dashboard`, `/projects`, `/expenses`, `/attendance`, `/payroll`, `/reports` | `302 /login` | `200 OK` | `200 OK` | **PASS** |
| `/reports/export`, `/reports/export-pdf` | `302 /login` | `200 OK` | `200 OK` | **PASS** |
| `/users` (`GET`, `POST`, status, reset-password) | `302 /login` | `403 Forbidden` | `200 OK` | **PASS** |
| `/settings` | `302 /login` | `200 OK` | `200 OK` | **PASS** |

## 2. Application Security Review (Scoped Assessment)
- **Authentication & CSRF:** All authenticated routes wrapped in Laravel `auth` middleware + CSRF token verification.
- **SQL Injection & Mass Assignment:** Eloquent ORM & parameterized query builders used consistently; `$fillable` defined on models; FormRequest validation enforced on write endpoints.
- **Security Headers (`vercel.json`):** `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- **Pre-existing Security Observations (Not Introduced by V2_5):** See `D-01` (CSV formula neutralization) and `D-02` (public receipt disk / Vercel ephemeral `/tmp/storage`) in [defect-register.md](./defect-register.md).

## 3. Database Compatibility (`origin/V2` vs `V2_5`)
- **Zero schema migrations** were added, modified, or deleted between `origin/V2` (`f00aa16`) and `V2_5` (`21e98c0`).
- **Caveat:** Automated tests run on SQLite `:memory:`; production runs Neon PostgreSQL (`PgBouncer`). Because zero migrations or SQL queries changed on `V2_5`, PostgreSQL compatibility risk is minimal, though a post-release smoke check on Neon is recommended.

## 4. Local Performance Measurements (`127.0.0.1:8001`, SQLite, Chromium 1440px)
| Route / Export | HTTP Status | Local Duration | Payload Size | Page Errors |
| :--- | :---: | :---: | :---: | :---: |
| `/dashboard` | `200` | `1,910 ms` | `45.4 KB` | `0` |
| `/projects` | `200` | `1,332 ms` | `42.8 KB` | `0` |
| `/projects/1` | `200` | `1,793 ms` | `136.2 KB` | `0` |
| `/expenses` | `200` | `1,850 ms` | `49.8 KB` | `0` |
| `/attendance` | `200` | `1,568 ms` | `45.0 KB` | `0` |
| `/payroll` | `200` | `1,564 ms` | `41.2 KB` | `0` |
| `/payroll/2` | `200` | `1,695 ms` | `45.7 KB` | `0` |
| `/reports` | `200` | `1,508 ms` | `42.4 KB` | `0` |
| `/reports?code=R04...` | `200` | `1,437 ms` | `63.4 KB` | `0` |
| CSV Export (`R04`) | `200` | `453 ms` | `7.4 KB` | `0` |
| PDF Export (`R02`) | `200` | `620 ms` | `5.7 KB` | `0` |

*Note: Local PHP built-in single-threaded dev server timings are for relative baseline observation only and do not represent production Vercel/Neon latency. `/projects/1` (`136 KB`) eagerly ships all 5 tab datasets in one Inertia payload, which avoids extra round-trips on tab switch.*
