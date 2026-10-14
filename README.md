# Vextroo Construction Management Web Application (v1.0)

A modern, full-stack construction project management, workforce tracking, and financial control web application built with **Laravel 11**, **Inertia.js**, **React 18**, **TypeScript**, and **Tailwind CSS**.

---

## 🚀 Quick Start Guide (For Developers & Teammates)

Follow these steps to set up and run the application on your local machine in under 5 minutes.

### 1. Prerequisites
Ensure you have the following installed on your machine:
- **Git**: [https://git-scm.com/](https://git-scm.com/)
- **PHP 8.2 or 8.3** with extensions (`pdo_sqlite`, `curl`, `mbstring`, `fileinfo`, `openssl`)
- **Composer**: [https://getcomposer.org/](https://getcomposer.org/)
- **Node.js (v18 or v20 LTS)** and **npm**: [https://nodejs.org/](https://nodejs.org/)

---

### 2. Clone & Branch Setup

```bash
# Clone the repository
git clone https://github.com/Abivarsan/Vextroo_App.git

# Navigate into the application root
cd Vextroo_App/vextroo-app

# Switch to your assigned development branch:
# If you are Sabeesan:
git checkout sabeesan

# If you are Abivarsan:
git checkout Abivarsan
```

---

### 3. Install Dependencies

```bash
# Install PHP backend dependencies
composer install

# Install Frontend JavaScript dependencies
npm install
```

---

### 4. Environment Configuration

```bash
# Copy the environment template
cp .env.example .env

# Generate the application encryption key
php artisan key:generate
```

---

### 5. Database Initialization (SQLite)

The application uses SQLite for zero-configuration, self-contained local development.

#### On Windows (PowerShell):
```powershell
New-Item -ItemType File -Path database\database.sqlite -Force
php artisan migrate --seed
```

#### On Windows (Command Prompt):
```cmd
type nul > database\database.sqlite
php artisan migrate --seed
```

#### On macOS / Linux / Git Bash:
```bash
touch database/database.sqlite
php artisan migrate --seed
```

---

### 6. Run the Application

Open **two terminal tabs** in the `vextroo-app` directory:

#### Terminal 1 — Backend Web Server:
```bash
php artisan serve
```
> The application will be running at: **[http://localhost:8000](http://localhost:8000)**

#### Terminal 2 — Frontend Hot Module Replacement (Vite):
```bash
npm run dev
```

---

## 🔑 Default Login Credentials

The database seeder pre-populates the system with initial test accounts:

| Role | Username | Email | Password | Permissions |
| :--- | :--- | :--- | :--- | :--- |
| **System Administrator** | `admin` | `admin@vextroo.com` | `Password123!` | Full access + User Provisioning & Audit Log |
| **Operational Staff** | `staff` | `staff@vextroo.com` | `Password123!` | Projects, Workforce, Petty Cash, Site Ops |

*Note: You can log in using either your **username** or **email** alongside your password.*

---

## 🌿 Git Branching Strategy & Workflow

The repository is structured with the following branch hierarchy:

```text
main (Production)
 └── dev (Integration)
      └── v1 (Stable Release v1.0 Base)
           ├── Abivarsan (Abivarsan's Feature Branch)
           └── sabeesan  (Sabeesan's Feature Branch)
```

### Daily Development Routine for Teammates

#### 1. Always pull the latest base changes before starting work:
```bash
git fetch origin
git merge origin/v1
```

#### 2. Work on your feature, then stage and commit:
```bash
git add .
git commit -m "feat(module): description of changes"
```

#### 3. Push to your personal branch:
- **If you are Sabeesan**:
  ```bash
  git push origin sabeesan
  ```
- **If you are Abivarsan**:
  ```bash
  git push origin Abivarsan
  ```

#### 4. Merging features back into `v1`:
When a feature is finished and tested:
1. Open a Pull Request from `sabeesan` &rarr; `v1` (or `Abivarsan` &rarr; `v1`) on GitHub, or
2. Fast-forward merge via command line:
   ```bash
   git checkout v1
   git pull origin v1
   git merge sabeesan
   php artisan test
   git push origin v1
   ```

---

## 🧪 Running Automated Tests

Run the full PHPUnit feature test suite (59 tests):
```bash
php artisan test
```

To run a specific test suite:
```bash
php artisan test tests/Feature/Auth/UsernameAuthenticationTest.php
php artisan test tests/Feature/Auth/UserDeactivationTest.php
```

---

## 🛠️ Tech Stack & Key Modules
- **Framework**: Laravel 11 (PHP 8.3)
- **Frontend**: React 18, TypeScript, Inertia.js v2, Tailwind CSS, Lucide React
- **Database**: SQLite (default dev) / MySQL / PostgreSQL ready
- **Key Modules**:
  - Authentication & Role Management (`AUTH-01`, `USR-01`, `USR-02`)
  - Client & Vendor Management (`CLI-01`, `VND-01`)
  - Project Tracking & Multi-Tier WBS Tasks (`PRJ-01` to `PRJ-05`, `TSK-01` to `TSK-03`)
  - Workforce & Attendance Registry (`WKF-01`, `ATT-01`)
  - Payroll & Advances Ledger (`PAY-01` to `PAY-03`, `ADV-01` to `ADV-03`)
  - Expense Management & Settlement Approvals (`EXP-01` to `EXP-04`)
  - Client Invoicing & Receipts (`INV-01` to `INV-03`, `REC-01` to `REC-03`)
