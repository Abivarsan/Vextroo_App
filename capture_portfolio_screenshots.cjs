const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
    ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
    : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const BASE_URL = 'http://127.0.0.1:8000';

const OUT_DIR_1 = path.join(__dirname, 'portfolio_screenshots');
const OUT_DIR_2 = path.join(__dirname, '..', 'portfolio_screenshots');

[OUT_DIR_1, OUT_DIR_2].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function capture(page, filename, description) {
    console.log(`[Capturing] ${filename} - ${description}`);
    await sleep(1500); // ensure fonts, transitions & layout settle
    const path1 = path.join(OUT_DIR_1, filename);
    const path2 = path.join(OUT_DIR_2, filename);
    await page.screenshot({ path: path1, fullPage: false });
    fs.copyFileSync(path1, path2);
    const size = fs.statSync(path1).size;
    console.log(`  ✓ Saved ${filename} (${(size / 1024).toFixed(1)} KB) - URL: ${page.url()}`);
}

async function clickTabWithText(page, textMatch) {
    const buttons = await page.$$('button');
    for (const btn of buttons) {
        const text = await page.evaluate(el => el.textContent, btn);
        if (text && text.toLowerCase().includes(textMatch.toLowerCase())) {
            await btn.click();
            await sleep(1000);
            return true;
        }
    }
    return false;
}

async function run() {
    console.log(`Starting headless Chrome from: ${CHROME_PATH}`);
    const browser = await puppeteer.launch({
        executablePath: CHROME_PATH,
        headless: 'new',
        defaultViewport: {
            width: 1600,
            height: 1000,
            deviceScaleFactor: 1.5,
        },
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--window-size=1600,1000',
        ],
    });

    const page = await browser.newPage();

    try {
        // 1. Welcome / Public Landing
        console.log('\n--- 1. Public Pages ---');
        await page.goto(`${BASE_URL}/welcome`, { waitUntil: 'networkidle0' });
        await capture(page, '01_landing_welcome.png', 'Public Welcome & Portal Landing');

        // 2. Authentication Portal
        await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' });
        await capture(page, '02_login_portal.png', 'Clean Authentication Portal');

        // Perform Login
        console.log('\n--- Authenticating as Administrator ---');
        await page.type('#email', 'admin@vextroo.com');
        await page.type('#password', 'Password123!');
        await Promise.all([
            page.waitForNavigation({ waitUntil: 'networkidle0' }),
            page.keyboard.press('Enter'),
        ]);
        console.log(`  ✓ Successfully authenticated into session. Current URL: ${page.url()}`);

        // 3. Executive KPI Dashboard
        console.log('\n--- 2. Executive Operations ---');
        await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'networkidle0' });
        await capture(page, '03_executive_dashboard.png', 'Executive KPI Dashboard & Quick Actions');

        // 4. Projects Portfolio Directory
        console.log('\n--- 3. Projects 360 Module ---');
        await page.goto(`${BASE_URL}/projects`, { waitUntil: 'networkidle0' });
        await capture(page, '04_projects_directory.png', 'Active Projects Portfolio Ledger');

        // 5. Project 360 - Overview Tab
        await page.goto(`${BASE_URL}/projects/1`, { waitUntil: 'networkidle0' });
        await capture(page, '05_project_360_overview.png', 'Project 360 - Overview & Contract Details');

        // 6. Project 360 - Financials Tab
        console.log('  Switching to Financial Statement tab...');
        await clickTabWithText(page, 'Financial Statement');
        await capture(page, '06_project_360_financials.png', 'Project 360 - Financials, RCV & Cost Breakdown');

        // 7. Project 360 - Tasks & Milestones Tab
        console.log('  Switching to Tasks tab...');
        await clickTabWithText(page, 'Tasks');
        await capture(page, '07_project_360_tasks_milestones.png', 'Project 360 - Site Tasks & Milestones');

        // 8. Project 360 - Billing & Receipts Tab
        console.log('  Switching to Billing & Receipts tab...');
        await clickTabWithText(page, 'Billing & Receipts');
        await capture(page, '08_project_360_billing_receipts.png', 'Project 360 - Progress Invoicing & Receipts');

        // 9. Expenses Management
        console.log('\n--- 4. Expense Vouchers & Settlements ---');
        await page.goto(`${BASE_URL}/expenses`, { waitUntil: 'networkidle0' });
        await capture(page, '09_expenses_management.png', 'Multi-Line Expense Voucher Register');

        // 10. Expense Voucher Detail
        await page.goto(`${BASE_URL}/expenses/1`, { waitUntil: 'networkidle0' });
        await capture(page, '10_expense_voucher_detail.png', 'Expense Voucher Audit & Settlement Breakdown');

        // 11. Client Invoices Journal
        console.log('\n--- 5. Commercial Finance ---');
        await page.goto(`${BASE_URL}/finance/invoices`, { waitUntil: 'networkidle0' });
        await capture(page, '11_client_invoices_journal.png', 'Commercial Client Invoices & Receivables');

        // 12. Cash Receipts Register
        await page.goto(`${BASE_URL}/finance/receipts`, { waitUntil: 'networkidle0' });
        await capture(page, '12_cash_receipts_register.png', 'Cash Receipts & Bank Reconciliation Register');

        // 13. Workforce Directory
        console.log('\n--- 6. Workforce & Wages ---');
        await page.goto(`${BASE_URL}/workforce`, { waitUntil: 'networkidle0' });
        await capture(page, '13_workforce_roster_ratecards.png', 'Field Tradesmen Roster & Salary Rate Cards');

        // 14. Daily Site Attendance Matrix
        await page.goto(`${BASE_URL}/attendance`, { waitUntil: 'networkidle0' });
        await capture(page, '14_daily_site_attendance.png', 'Daily Site Muster Attendance & Overtime Matrix');

        // 15. Monthly Payroll Wage Cycles
        await page.goto(`${BASE_URL}/payroll`, { waitUntil: 'networkidle0' });
        await capture(page, '15_payroll_wage_cycles.png', 'Monthly Wage Cycles & Period Locking');

        // 16. Payroll Run Worker Breakdown
        await page.goto(`${BASE_URL}/payroll/1`, { waitUntil: 'networkidle0' });
        await capture(page, '16_payroll_worker_breakdown.png', 'Worker Wage Slips & Calculation Breakdown');

        // 17. Wage Advances Ledger
        await page.goto(`${BASE_URL}/advances`, { waitUntil: 'networkidle0' });
        await capture(page, '17_wage_advances_ledger.png', 'Mid-Month Salary Advances & Recovery Ledger');

        // 18. Master Clients Directory
        console.log('\n--- 7. Master Data & Settings ---');
        await page.goto(`${BASE_URL}/masters/clients`, { waitUntil: 'networkidle0' });
        await capture(page, '18_master_client_directory.png', 'Master Client & Employer Directory');

        // 19. Master Vendors Directory
        await page.goto(`${BASE_URL}/masters/vendors`, { waitUntil: 'networkidle0' });
        await capture(page, '19_master_vendor_directory.png', 'Master Supplier & Subcontractor Directory');

        // 20. Operational Settings
        await page.goto(`${BASE_URL}/settings`, { waitUntil: 'networkidle0' });
        await capture(page, '20_system_settings_baselines.png', 'Operational Baselines, Workday & Overtime Rules');

        // 21. Reports Engine
        console.log('\n--- 8. Financial Intelligence & Administration ---');
        await page.goto(`${BASE_URL}/reports`, { waitUntil: 'networkidle0' });
        await capture(page, '21_financial_intelligence_reports.png', 'Standard Financial Reports Catalog (R01-R12)');

        // 22. User Access Administration
        await page.goto(`${BASE_URL}/users`, { waitUntil: 'networkidle0' });
        await capture(page, '22_user_access_administration.png', 'RBAC User Management & Security Access');

        // 23. User Profile
        await page.goto(`${BASE_URL}/profile`, { waitUntil: 'networkidle0' });
        await capture(page, '23_user_profile_security.png', 'User Profile & Security Credentials');

        console.log('\n======================================================');
        console.log('✓ Successfully captured all 23 portfolio screenshots!');
        console.log(`✓ Stored in: ${OUT_DIR_1}`);
        console.log(`✓ Stored in: ${OUT_DIR_2}`);
        console.log('======================================================\n');
    } catch (err) {
        console.error('Error during capture:', err);
    } finally {
        await browser.close();
    }
}

run();
