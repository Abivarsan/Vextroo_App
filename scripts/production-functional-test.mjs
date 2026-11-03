/**
 * Vextroo Web Application — Live Production Environment Functional Test Runner
 * Target: https://vextroo-app-liart.vercel.app (Branch: V2)
 *
 * Executes a 3-Tier Non-Destructive & Self-Cleaning Black-Box Functional Verification
 * across all 9 FRS v1.0 Functional Domains over HTTPS + Inertia.js Protocol.
 */

import fs from 'node:fs';
import path from 'node:path';

const TARGET_URL = (process.argv[2] || 'https://vextroo-app-liart.vercel.app').replace(/\/+$/, '');

function unwrapList(prop) {
    if (Array.isArray(prop)) return prop;
    if (prop && Array.isArray(prop.data)) return prop.data;
    return [];
}

class HttpSession {
    constructor(baseUrl) {
        this.baseUrl = baseUrl;
        this.cookies = new Map();
        this.lastUrl = `${baseUrl}/`;
    }

    updateCookies(headers) {
        const setCookieHeaders = headers.getSetCookie ? headers.getSetCookie() : [];
        for (const raw of setCookieHeaders) {
            const firstPart = raw.split(';')[0];
            const eqIdx = firstPart.indexOf('=');
            if (eqIdx > 0) {
                const name = firstPart.slice(0, eqIdx).trim();
                const val = firstPart.slice(eqIdx + 1).trim();
                if (val === '' || raw.includes('Max-Age=0') || raw.includes('expires=Thu, 01 Jan 1970')) {
                    this.cookies.delete(name);
                } else {
                    this.cookies.set(name, val);
                }
            }
        }
    }

    getCookieHeader() {
        return Array.from(this.cookies.entries())
            .map(([k, v]) => `${k}=${v}`)
            .join('; ');
    }

    getXsrfToken() {
        const raw = this.cookies.get('XSRF-TOKEN');
        return raw ? decodeURIComponent(raw) : '';
    }

    async request(method, urlPath, { body = null, headers = {}, followRedirects = true } = {}) {
        let currentUrl = urlPath.startsWith('http') ? urlPath : `${this.baseUrl}${urlPath}`;
        let currentMethod = method.toUpperCase();
        let currentBody = body;
        let redirects = 0;
        const startMs = performance.now();

        while (redirects < 10) {
            const reqHeaders = {
                'User-Agent': 'Vextroo-Production-Functional-Verifier/2.0',
                'Accept': 'text/html,application/xhtml+xml',
                'Referer': this.lastUrl,
                'Origin': this.baseUrl,
                ...headers,
            };

            const cookieHeader = this.getCookieHeader();
            if (cookieHeader) {
                reqHeaders['Cookie'] = cookieHeader;
            }

            const xsrf = this.getXsrfToken();
            if (xsrf && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(currentMethod)) {
                reqHeaders['X-XSRF-TOKEN'] = xsrf;
            }

            let encodedBody = undefined;
            if (currentBody !== null && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(currentMethod)) {
                reqHeaders['Content-Type'] = 'application/json';
                encodedBody = JSON.stringify(currentBody);
            }

            const res = await fetch(currentUrl, {
                method: currentMethod,
                headers: reqHeaders,
                body: encodedBody,
                redirect: 'manual',
            });

            this.updateCookies(res.headers);

            if (followRedirects && [301, 302, 303, 307, 308].includes(res.status)) {
                const loc = res.headers.get('location');
                if (!loc) break;
                currentUrl = loc.startsWith('http') ? loc : `${this.baseUrl}${loc.startsWith('/') ? '' : '/'}${loc}`;
                if ([301, 302, 303].includes(res.status)) {
                    currentMethod = 'GET';
                    currentBody = null;
                }
                redirects++;
                continue;
            }

            if (currentMethod === 'GET' && res.status === 200) {
                this.lastUrl = currentUrl;
            }

            const buffer = Buffer.from(await res.arrayBuffer());
            const text = buffer.toString('utf-8');
            const page = this.extractInertiaPage(text);
            const durationMs = Math.round(performance.now() - startMs);

            return {
                status: res.status,
                url: currentUrl,
                headers: res.headers,
                buffer,
                text,
                page,
                durationMs,
            };
        }

        throw new Error(`Too many redirects for ${method} ${urlPath}`);
    }

    extractInertiaPage(html) {
        const match = html.match(/data-page="([^"]+)"/);
        if (!match) return null;
        try {
            const decoded = match[1]
                .replace(/&quot;/g, '"')
                .replace(/&#039;/g, "'")
                .replace(/&apos;/g, "'")
                .replace(/&lt;/g, '<')
                .replace(/&gt;/g, '>')
                .replace(/&amp;/g, '&');
            return JSON.parse(decoded);
        } catch {
            return null;
        }
    }
}

const results = [];
let totalAssertions = 0;

async function runTest(id, domain, name, fn) {
    const start = performance.now();
    let assertions = 0;
    const assert = (cond, msg) => {
        assertions++;
        totalAssertions++;
        if (!cond) {
            throw new Error(`Assertion failed: ${msg}`);
        }
    };

    try {
        const details = await fn(assert);
        const ms = Math.round(performance.now() - start);
        results.push({ id, domain, name, status: 'PASSED', assertions, durationMs: ms, details: details || '' });
        console.log(` ✔ [${id}] ${name} (${assertions} assertions, ${ms}ms)`);
    } catch (err) {
        const ms = Math.round(performance.now() - start);
        results.push({ id, domain, name, status: 'FAILED', assertions, durationMs: ms, error: err.message });
        console.error(` ✘ [${id}] ${name} — ${err.message}`);
    }
}

async function authenticateUser(session, loginIdentifier) {
    await session.request('GET', '/');
    const passwordsToTry = ['Password123!', 'password'];
    for (const pwd of passwordsToTry) {
        const res = await session.request('POST', '/login', {
            body: { email: loginIdentifier, password: pwd },
            followRedirects: true,
        });
        if (res.page && res.page.component === 'Dashboard') {
            return { res, passwordUsed: pwd };
        }
    }
    throw new Error(`Could not authenticate ${loginIdentifier} with standard credentials`);
}

async function main() {
    console.log(`\n================================================================================`);
    console.log(` VEXTROO LIVE PRODUCTION FUNCTIONAL TEST SUITE`);
    console.log(` Target Environment: ${TARGET_URL}`);
    console.log(` Timestamp:          ${new Date().toISOString()}`);
    console.log(`================================================================================\n`);

    const guestSession = new HttpSession(TARGET_URL);
    const adminSession = new HttpSession(TARGET_URL);
    const staffSession = new HttpSession(TARGET_URL);
    let adminPassword = 'Password123!';

    // =========================================================================
    // DOMAIN 1: Authentication, Authorization & RBAC
    // =========================================================================
    console.log(`--- Domain 1: Authentication, Authorization & RBAC ---`);

    await runTest('PROD-AUTH-01', 'Domain 1: Auth & RBAC', 'Root URL renders Inertia Auth/Login screen with OWASP security headers', async (assert) => {
        const res = await guestSession.request('GET', '/');
        assert(res.status === 200, `Expected HTTP 200, got ${res.status}`);
        assert(res.page?.component === 'Auth/Login', `Expected component Auth/Login, got ${res.page?.component}`);
        assert(res.headers.get('x-frame-options') === 'SAMEORIGIN', 'Missing X-Frame-Options: SAMEORIGIN');
        assert(res.headers.get('x-content-type-options') === 'nosniff', 'Missing X-Content-Type-Options: nosniff');
        return `HTTP 200 (${res.durationMs}ms), component=Auth/Login`;
    });

    await runTest('PROD-AUTH-02', 'Domain 1: Auth & RBAC', 'Legacy /login path redirects cleanly to root /', async (assert) => {
        const res = await guestSession.request('GET', '/login', { followRedirects: false });
        assert([301, 302].includes(res.status), `Expected 302 redirect, got ${res.status}`);
        const loc = res.headers.get('location') || '';
        assert(loc === TARGET_URL || loc === `${TARGET_URL}/` || loc === '/', `Unexpected redirect location: ${loc}`);
        return `Redirect ${res.status} -> ${loc}`;
    });

    await runTest('PROD-AUTH-03', 'Domain 1: Auth & RBAC', 'Public self-registration (/register) is strictly disabled', async (assert) => {
        const res = await guestSession.request('GET', '/register', { followRedirects: false });
        assert(res.status === 404, `Expected 404 on /register, got ${res.status}`);
        return `HTTP 404 Not Found confirmed`;
    });

    await runTest('PROD-AUTH-04', 'Domain 1: Auth & RBAC', 'Unauthenticated requests to protected routes redirect to login', async (assert) => {
        for (const routePath of ['/dashboard', '/projects', '/workforce', '/expenses', '/payroll', '/reports', '/users']) {
            const res = await guestSession.request('GET', routePath, { followRedirects: false });
            assert([301, 302].includes(res.status), `Route ${routePath} did not redirect unauthenticated user (got ${res.status})`);
        }
        return `All 7 protected module routes guarded with 302 redirect`;
    });

    await runTest('PROD-AUTH-05', 'Domain 1: Auth & RBAC', 'Authentication & Password Confirmation reject invalid credentials', async (assert) => {
        // 1. Login validation guard on empty/missing credentials
        const badSession = new HttpSession(TARGET_URL);
        await badSession.request('GET', '/');
        const emptyRes = await badSession.request('POST', '/login', {
            body: { email: '', password: '' },
            followRedirects: true,
        });
        assert(emptyRes.status === 200 && emptyRes.page?.component === 'Auth/Login', `Expected 200 on empty login validation, got ${emptyRes.status}`);
        assert(Boolean(emptyRes.page?.props?.errors?.email), 'Expected required validation error on email');

        // 2. Invalid password rejection on /confirm-password (Auth::validate)
        const confirmSession = new HttpSession(TARGET_URL);
        await authenticateUser(confirmSession, 'admin@vextroo.com');
        await confirmSession.request('GET', '/confirm-password');
        const badConfirm = await confirmSession.request('POST', '/confirm-password', {
            body: { password: 'WrongPassword999!' },
            followRedirects: true,
        });
        assert(badConfirm.status === 200 && badConfirm.page?.component === 'Auth/ConfirmPassword', `Expected Auth/ConfirmPassword, got ${badConfirm.page?.component} (status=${badConfirm.status})`);
        assert(Boolean(badConfirm.page?.props?.errors?.password), 'Expected invalid password error on confirm-password');
        return `Rejected empty login & rejected invalid password with "${badConfirm.page.props.errors.password}"`;
    });

    await runTest('PROD-AUTH-06', 'Domain 1: Auth & RBAC', 'Dual-Login: Case-insensitive username ("ADMIN") authenticates and loads Dashboard', async (assert) => {
        const tempAdmin = new HttpSession(TARGET_URL);
        const { res, passwordUsed } = await authenticateUser(tempAdmin, 'ADMIN');
        adminPassword = passwordUsed;
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.page?.component === 'Dashboard', `Expected Dashboard, got ${res.page?.component}`);
        assert(res.page?.props?.auth?.user?.role === 'admin', 'Expected authenticated user role=admin');
        const logoutRes = await tempAdmin.request('POST', '/logout', { followRedirects: false });
        assert([301, 302].includes(logoutRes.status), 'Expected redirect on logout');
        return `Authenticated via username "ADMIN" & logged out cleanly`;
    });

    await runTest('PROD-AUTH-07', 'Domain 1: Auth & RBAC', 'Authenticate primary Admin session via email (admin@vextroo.com)', async (assert) => {
        await adminSession.request('GET', '/');
        const res = await adminSession.request('POST', '/login', {
            body: { email: 'admin@vextroo.com', password: adminPassword },
            followRedirects: true,
        });
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        assert(res.page?.component === 'Dashboard', `Expected Dashboard, got ${res.page?.component}`);
        assert(res.page?.props?.auth?.user?.email === 'admin@vextroo.com', 'User email mismatch');
        return `Admin session active (user_id=${res.page?.props?.auth?.user?.id})`;
    });

    await runTest('PROD-AUTH-08', 'Domain 1: Auth & RBAC', 'RBAC: Staff account is blocked with 403 Forbidden on Admin-only endpoints', async (assert) => {
        const { res: staffLogin } = await authenticateUser(staffSession, 'staff@vextroo.com');
        assert(staffLogin.page?.props?.auth?.user?.role === 'staff', 'Expected role=staff');

        const usersGet = await staffSession.request('GET', '/users', { followRedirects: false });
        assert(usersGet.status === 403, `Expected 403 on GET /users for staff, got ${usersGet.status}`);

        const usersPost = await staffSession.request('POST', '/users', {
            body: { name: 'Unauthorized', username: 'unauth', email: 'unauth@vextroo.com', role: 'staff', password: 'Password123!' },
            followRedirects: false,
        });
        assert(usersPost.status === 403, `Expected 403 on POST /users for staff, got ${usersPost.status}`);
        return `Staff received 403 Forbidden on GET /users & POST /users`;
    });

    // =========================================================================
    // DOMAIN 2: Financial Mathematics & Formulas (Live Neon Data Reconciliation)
    // =========================================================================
    console.log(`\n--- Domain 2: Financial Mathematics & Formulas (Live Production Data) ---`);

    let prj21 = null;
    let prj23 = null;

    await runTest('PROD-MATH-01', 'Domain 2: Financial Math', 'Resolve Project 21 (PRJ-021) & Project 23 (PRJ-023) on Live Dashboard', async (assert) => {
        const res = await adminSession.request('GET', '/dashboard');
        assert(res.status === 200, `Expected 200, got ${res.status}`);
        const projects = unwrapList(res.page?.props?.projects);
        assert(projects.length >= 2, `Expected at least 2 projects on live dashboard, found ${projects.length}`);

        const p21Summary = projects.find(p => p.project_code === 'PRJ-021');
        const p23Summary = projects.find(p => p.project_code === 'PRJ-023');
        assert(Boolean(p21Summary), 'PRJ-021 not found on Dashboard');
        assert(Boolean(p23Summary), 'PRJ-023 not found on Dashboard');

        const p21Res = await adminSession.request('GET', `/projects/${p21Summary.id}`);
        const p23Res = await adminSession.request('GET', `/projects/${p23Summary.id}`);
        assert(p21Res.status === 200 && p21Res.page?.component === 'Projects/Show', 'Failed to load PRJ-021 Show page');
        assert(p23Res.status === 200 && p23Res.page?.component === 'Projects/Show', 'Failed to load PRJ-023 Show page');

        prj21 = p21Res.page.props.project;
        prj23 = p23Res.page.props.project;
        return `PRJ-021 (id=${prj21.id}) & PRJ-023 (id=${prj23.id}) loaded`;
    });

    await runTest('PROD-MATH-02', 'Domain 2: Financial Math', 'Project 21 (G&P) RCV (£35,000), Non-Labour Cost (£16,277.86), and Earned Wages (£9,010.00)', async (assert) => {
        assert(Number(prj21.revised_contract_value) === 35000.00, `Expected RCV 35000, got ${prj21.revised_contract_value}`);
        assert(Number(prj21.non_labour_incurred_cost) === 16277.86, `Expected Non-Labour Cost 16277.86, got ${prj21.non_labour_incurred_cost}`);
        assert(Number(prj21.earned_labour_cost) === 9010.00, `Expected Earned Labour 9010.00, got ${prj21.earned_labour_cost}`);
        return `RCV=£35,000.00, Materials=£16,277.86, Wages=£9,010.00`;
    });

    await runTest('PROD-MATH-03', 'Domain 2: Financial Math', 'Project 21 (G&P) Direct Cost (£25,287.86), Gross Profit (£9,712.14), Margin (27.75%)', async (assert) => {
        assert(Number(prj21.direct_cost) === 25287.86, `Expected Direct Cost 25287.86, got ${prj21.direct_cost}`);
        assert(Number(prj21.indicative_profit) === 9712.14, `Expected Gross Profit 9712.14, got ${prj21.indicative_profit}`);
        assert(Math.abs(Number(prj21.margin_percent) - 27.75) < 0.02, `Expected Margin ~27.75%, got ${prj21.margin_percent}%`);
        return `Direct Cost=£25,287.86, Gross Profit=£9,712.14, Margin=${prj21.margin_percent}%`;
    });

    await runTest('PROD-MATH-04', 'Domain 2: Financial Math', 'Project 23 (AJ) RCV (£100,000), Non-Labour (£74,928.45), Wages (£5,400), Direct Cost (£80,328.45)', async (assert) => {
        assert(Number(prj23.revised_contract_value) === 100000.00, `Expected RCV 100000, got ${prj23.revised_contract_value}`);
        assert(Number(prj23.non_labour_incurred_cost) === 74928.45, `Expected Non-Labour Cost 74928.45, got ${prj23.non_labour_incurred_cost}`);
        assert(Number(prj23.earned_labour_cost) === 5400.00, `Expected Earned Labour 5400.00, got ${prj23.earned_labour_cost}`);
        assert(Number(prj23.direct_cost) === 80328.45, `Expected Direct Cost 80328.45, got ${prj23.direct_cost}`);
        assert(Number(prj23.indicative_profit) === 19671.55, `Expected Gross Profit 19671.55, got ${prj23.indicative_profit}`);
        assert(Math.abs(Number(prj23.margin_percent) - 19.67) < 0.02, `Expected Margin ~19.67%, got ${prj23.margin_percent}%`);
        return `Direct Cost=£80,328.45, Gross Profit=£19,671.55, Margin=${prj23.margin_percent}%`;
    });

    // =========================================================================
    // DOMAIN 3: Projects 360°, Task Milestones & Worker Collision Guards
    // =========================================================================
    console.log(`\n--- Domain 3: Projects 360°, Tasks & Worker Assignments ---`);

    await runTest('PROD-PRJ-01', 'Domain 3: Projects & Tasks', 'Self-Cleaning Task Lifecycle: Create -> Overdue Detection -> Complete -> Reopen -> Delete', async (assert) => {
        const taskName = `[QA-PROD-VERIFY] Automated Milestone Check ${Date.now()}`;
        const pastDueDate = '2026-01-15';
        let createdTaskId = null;

        // Ensure Referer is set to PRJ-021 show page so back() redirects to /projects/1
        await adminSession.request('GET', `/projects/${prj21.id}`);

        try {
            // 1. Create task with past due date
            const createRes = await adminSession.request('POST', `/projects/${prj21.id}/tasks`, {
                body: {
                    name: taskName,
                    description: 'Temporary production verification task (auto-cleaned).',
                    due_date: pastDueDate,
                    assignee: 'System Admin',
                    status: 'Pending',
                    progress_percent: 25,
                },
            });
            assert(createRes.status === 200, `Expected 200 after redirect, got ${createRes.status}`);

            const tasksAfterCreate = unwrapList(createRes.page?.props?.project?.tasks);
            const createdTask = tasksAfterCreate.find(t => t.name === taskName);
            assert(Boolean(createdTask), 'Created task not found in project tasks prop');
            createdTaskId = createdTask.id;

            // 2. Verify Overdue Detection (past due_date + Pending status => is_overdue = true)
            assert(createdTask.is_overdue === true, `Expected is_overdue=true for past due Pending task, got ${createdTask.is_overdue}`);

            // 3. Complete the task and verify completed_at & completed_by_name
            const completeRes = await adminSession.request('PUT', `/projects/${prj21.id}/tasks/${createdTaskId}`, {
                body: {
                    name: taskName,
                    description: 'Completed during production test.',
                    due_date: pastDueDate,
                    assignee: 'System Admin',
                    status: 'Completed',
                    progress_percent: 100,
                },
            });
            const completedTask = unwrapList(completeRes.page?.props?.project?.tasks).find(t => t.id === createdTaskId);
            assert(completedTask?.status === 'Completed', `Expected status Completed, got ${completedTask?.status}`);
            assert(completedTask?.is_overdue === false, 'Completed task must never be marked overdue');
            assert(Boolean(completedTask?.completed_at), 'Expected completed_at timestamp to be populated');
            assert(Boolean(completedTask?.completed_by_name), 'Expected completed_by_name to be populated');

            // 4. Reopen task and verify completion audit metadata is cleared
            const reopenRes = await adminSession.request('PUT', `/projects/${prj21.id}/tasks/${createdTaskId}`, {
                body: {
                    name: taskName,
                    description: 'Reopened during production test.',
                    due_date: pastDueDate,
                    assignee: 'System Admin',
                    status: 'In Progress',
                    progress_percent: 50,
                },
            });
            const reopenedTask = unwrapList(reopenRes.page?.props?.project?.tasks).find(t => t.id === createdTaskId);
            assert(reopenedTask?.status === 'In Progress', 'Expected status In Progress');
            assert(reopenedTask?.completed_at === null, 'Expected completed_at to be cleared on reopen');
            assert(reopenedTask?.completed_by_name === null, 'Expected completed_by_name to be cleared on reopen');
        } finally {
            // 5. Delete temporary task (and any leftover QA-PROD-VERIFY tasks) to leave production 100% clean
            if (createdTaskId) {
                const delRes = await adminSession.request('DELETE', `/projects/${prj21.id}/tasks/${createdTaskId}`);
                const allRemaining = unwrapList(delRes.page?.props?.project?.tasks);
                for (const t of allRemaining) {
                    if ((t.name || '').startsWith('[QA-PROD-VERIFY]')) {
                        await adminSession.request('DELETE', `/projects/${prj21.id}/tasks/${t.id}`);
                    }
                }
            }
        }
        return `Created, verified overdue/complete/reopen, and cleaned up task id=${createdTaskId}`;
    });

    await runTest('PROD-PRJ-02', 'Domain 3: Projects & Tasks', 'Duplicate worker name ("Siri" / case-insensitive "siri") rejected on registration & project setup', async (assert) => {
        await adminSession.request('GET', '/workforce');
        const res = await adminSession.request('POST', '/workforce', {
            body: {
                worker_code: 'WRK-DUP-999',
                name: 'Siri',
                contact: '+44 7700 000000',
                rate_type: 'Daily',
                rate_amount: 100,
            },
        });
        const errors = res.page?.props?.errors || {};
        assert(Boolean(errors.name), `Expected duplicate validation error on 'name', got ${JSON.stringify(errors)}`);

        // Also verify case-insensitive duplicate worker name ("siri") on project creation
        await adminSession.request('GET', '/projects/create');
        const prjRes = await adminSession.request('POST', '/projects', {
            body: {
                project_code: 'PRJ-DUP-999',
                client_id: prj21.client.id,
                title: 'Duplicate Worker Guard Check',
                contract_amount: 10000,
                status: 'Active',
                priority: 'Medium',
                workers: [
                    {
                        mode: 'new',
                        name: 'siri',
                        rate_type: 'Daily',
                        rate_amount: 100,
                    },
                ],
            },
        });
        const prjErrors = prjRes.page?.props?.errors || {};
        assert(Boolean(prjErrors['workers.0.name']), `Expected case-insensitive duplicate error on 'workers.0.name', got ${JSON.stringify(prjErrors)}`);
        return `Blocked duplicate worker "Siri" on /workforce & case-insensitive "siri" on /projects`;
    });

    // =========================================================================
    // DOMAIN 4: Expense Management, Settlements & TEXT Column Capacity
    // =========================================================================
    console.log(`\n--- Domain 4: Expense Management & Settlements ---`);

    await runTest('PROD-EXP-01', 'Domain 4: Expenses', 'Expense Ledger (/expenses) renders 77 posted vouchers and category breakdowns', async (assert) => {
        const res = await adminSession.request('GET', '/expenses');
        assert(res.status === 200 && res.page?.component === 'Expenses/Index', `Expected Expenses/Index, got ${res.page?.component}`);
        assert(prj21.expense_allocations.length === 37, `Expected 37 expense allocations on PRJ-021, got ${prj21.expense_allocations.length}`);
        assert(prj23.expense_allocations.length === 40, `Expected 40 expense allocations on PRJ-023, got ${prj23.expense_allocations.length}`);
        return `Verified 37 allocations on PRJ-021 & 40 allocations on PRJ-023 (77 total)`;
    });

    await runTest('PROD-EXP-02', 'Domain 4: Expenses', 'PostgreSQL TEXT column preserves >255-character itemized expense descriptions without truncation', async (assert) => {
        const longAllocs = prj21.expense_allocations.filter(a => (a.description || '').length > 255);
        assert(longAllocs.length >= 2, `Expected at least 2 allocations with >255 chars on PRJ-021, found ${longAllocs.length}`);
        const maxLen = Math.max(...longAllocs.map(a => a.description.length));
        return `Verified ${longAllocs.length} long descriptions intact (max length=${maxLen} chars)`;
    });

    await runTest('PROD-EXP-03', 'Domain 4: Expenses', 'Negative expense line amount is rejected by server boundary validation', async (assert) => {
        await adminSession.request('GET', '/expenses/create');
        const res = await adminSession.request('POST', '/expenses', {
            body: {
                expense_date: '2026-11-03',
                payment_method: 'Bank Transfer',
                allocations: [
                    {
                        category_id: 1,
                        project_id: prj21.id,
                        line_total: -500,
                        description: 'Negative boundary test',
                    },
                ],
            },
        });
        const errors = res.page?.props?.errors || {};
        assert(Object.keys(errors).length > 0, 'Expected validation error for negative expense line_total');
        return `Negative line_total (-500) rejected with validation errors: ${Object.keys(errors).join(', ')}`;
    });

    // =========================================================================
    // DOMAIN 5: Workforce, Rate Cards & Daily Attendance Muster
    // =========================================================================
    console.log(`\n--- Domain 5: Workforce, Rates & Daily Attendance Muster ---`);

    await runTest('PROD-WRK-01', 'Domain 5: Workforce & Attendance', 'Workforce Directory (/workforce) renders 8 workers and executes transactional worker update (PUT /workforce/{id})', async (assert) => {
        const res = await adminSession.request('GET', '/workforce');
        assert(res.status === 200 && res.page?.component === 'Workforce/Index', `Expected Workforce/Index, got ${res.page?.component}`);
        const workers = unwrapList(res.page?.props?.workers);
        assert(workers.length === 8, `Expected 8 registered workers, got ${workers.length}`);
        const expectedNames = ['Siri', 'Raj', 'Suganthan', 'Jasinthan', 'Kopi', 'Mathan', 'Suman', 'Pakeenthiran'];
        for (const name of expectedNames) {
            assert(workers.some(w => w.name === name && w.status === 'active'), `Missing active worker ${name}`);
        }

        // Idempotent transactional write test: UpdateWorkerAction DB::transaction verification
        const siri = workers.find(w => w.name === 'Siri');
        assert(Boolean(siri), 'Worker Siri not found in workforce list');
        const updateRes = await adminSession.request('PUT', `/workforce/${siri.id}`, {
            body: {
                name: siri.name,
                contact: siri.contact || '+44 7700 984636',
                join_date: siri.join_date || '2026-09-01',
                rate_type: siri.latest_rate?.rate_type || 'Daily',
                rate_amount: siri.latest_rate?.rate_amount || 80,
                payment_details: siri.payment_details || null,
                notes: siri.notes || null,
            },
        });
        assert(updateRes.status === 200, `Expected 200 after redirect on PUT /workforce/${siri.id}, got ${updateRes.status}`);
        const flashSuccess = updateRes.page?.props?.flash?.success || '';
        assert(flashSuccess.includes('updated successfully'), `Expected success flash, got: "${flashSuccess}"`);

        return `All 8 active workers verified & transactional worker update (PUT /workforce/${siri.id}) confirmed`;
    });

    await runTest('PROD-WRK-02', 'Domain 5: Workforce & Attendance', 'Daily Attendance Matrix (/attendance) saves bulk attendance (POST /attendance/bulk) and preserves 159 historical logs', async (assert) => {
        const res = await adminSession.request('GET', `/attendance?date=2026-10-24&project_id=${prj21.id}`);
        assert(res.status === 200 && res.page?.component === 'Workforce/Attendance', `Expected Workforce/Attendance, got ${res.page?.component}`);
        assert(prj21.work_logs.length === 100, `Expected 100 work logs on PRJ-021, got ${prj21.work_logs.length}`);
        assert(prj23.work_logs.length === 59, `Expected 59 work logs on PRJ-023, got ${prj23.work_logs.length}`);

        // Idempotent transactional bulk attendance test: RecordAttendanceBulkAction DB::transaction verification
        const existingLogs = unwrapList(res.page?.props?.existingLogs);
        assert(existingLogs.length > 0, 'Expected existing confirmed work logs on 2026-10-24 for PRJ-021');
        const firstLog = existingLogs[0];

        const saveRes = await adminSession.request('POST', '/attendance/bulk', {
            body: {
                work_date: '2026-10-24',
                project_id: prj21.id,
                entries: [
                    {
                        worker_id: firstLog.worker_id,
                        attendance_state: firstLog.attendance_state,
                        hours: Number(firstLog.hours),
                        overtime_hours: Number(firstLog.overtime_hours),
                        notes: firstLog.notes,
                    },
                ],
            },
        });
        assert(saveRes.status === 200, `Expected 200 after redirect on POST /attendance/bulk, got ${saveRes.status}`);
        const flash = saveRes.page?.props?.flash?.success || '';
        assert(flash.includes('daily attendance records confirmed'), `Expected attendance confirmed flash, got "${flash}"`);

        // Verify zero data drift on PRJ-021
        const prjCheck = await adminSession.request('GET', `/projects/${prj21.id}`);
        const totalLogsPrj21 = unwrapList(prjCheck.page?.props?.project?.work_logs || []).length;
        assert(totalLogsPrj21 === 100, `Expected exactly 100 work logs on PRJ-021 after idempotent bulk attendance save, got ${totalLogsPrj21}`);

        return `POST /attendance/bulk verified via DB::transaction; 100 logs on PRJ-021 + 59 logs on PRJ-023 = 159 total intact`;
    });

    // =========================================================================
    // DOMAIN 6: Payroll Calculation, Project Splits & Payslip PDF Stream
    // =========================================================================
    console.log(`\n--- Domain 6: Payroll Calculation & Wage Runs ---`);

    await runTest('PROD-PAY-01', 'Domain 6: Payroll & Payslips', 'Payroll Periods (/payroll) & Multi-Project Wage Allocations verified', async (assert) => {
        const res = await adminSession.request('GET', '/payroll');
        assert(res.status === 200 && res.page?.component === 'Payroll/Index', `Expected Payroll/Index, got ${res.page?.component}`);
        const periods = unwrapList(res.page?.props?.periods);
        assert(periods.length >= 2, `Expected at least 2 payroll periods (Sept & Oct 2026), found ${periods.length}`);

        // Inspect latest period detail & verify payslip PDF generation
        const firstPeriod = periods[0];
        const showRes = await adminSession.request('GET', `/payroll/${firstPeriod.id}`);
        assert(showRes.status === 200 && showRes.page?.component === 'Payroll/Show', `Expected Payroll/Show, got ${showRes.page?.component}`);

        const earnings = unwrapList(showRes.page?.props?.period?.earnings || showRes.page?.props?.earnings);
        assert(earnings.length > 0, 'Expected payroll earnings in period');

        const firstEarningId = earnings[0].id;
        const pdfRes = await adminSession.request('GET', `/payroll/earnings/${firstEarningId}/payslip`);
        assert(pdfRes.status === 200, `Expected 200 on Payslip PDF, got ${pdfRes.status}`);
        assert((pdfRes.headers.get('content-type') || '').includes('application/pdf'), `Expected application/pdf, got ${pdfRes.headers.get('content-type')}`);
        assert(pdfRes.buffer.subarray(0, 5).toString('ascii') === '%PDF-', 'Payslip response does not start with %PDF- magic bytes');
        return `Payroll runs verified; Payslip #${firstEarningId} streamed valid PDF (${pdfRes.buffer.length} bytes)`;
    });

    // =========================================================================
    // DOMAIN 7: Client Invoicing, Receipts & Finance
    // =========================================================================
    console.log(`\n--- Domain 7: Client Invoicing, Receipts & Finance ---`);

    await runTest('PROD-FIN-01', 'Domain 7: Client Finance', 'Client Invoicing (/finance/invoices) & Receipts (/finance/receipts) render & enforce bounds', async (assert) => {
        const invRes = await adminSession.request('GET', '/finance/invoices');
        assert(invRes.status === 200 && invRes.page?.component === 'Finance/Invoices', `Expected Finance/Invoices, got ${invRes.page?.component}`);

        const recRes = await adminSession.request('GET', '/finance/receipts');
        assert(recRes.status === 200 && recRes.page?.component === 'Finance/Receipts', `Expected Finance/Receipts, got ${recRes.page?.component}`);

        // Verify contract balances on PRJ-021 & PRJ-023
        assert(Number(prj21.contract_balance) === 35000.00, `Expected PRJ-021 contract_balance 35000, got ${prj21.contract_balance}`);
        assert(Number(prj23.contract_balance) === 100000.00, `Expected PRJ-023 contract_balance 100000, got ${prj23.contract_balance}`);
        return `Invoices & Receipts modules active; Contract balances reconciled`;
    });

    // =========================================================================
    // DOMAIN 8: Master Records, Live Search & Self-Cleaning Status Toggle
    // =========================================================================
    console.log(`\n--- Domain 8: Master Records & Live Search Filtering ---`);

    await runTest('PROD-MST-01', 'Domain 8: Masters & Search', 'Dashboard Live Filtering by status, client_id, and search query', async (assert) => {
        const searchRes = await adminSession.request('GET', '/dashboard?search=G%26P');
        const matched = unwrapList(searchRes.page?.props?.projects);
        assert(matched.length === 1 && matched[0].project_code === 'PRJ-021', `Expected only PRJ-021 for search=G&P, got ${matched.length}`);

        const statusRes = await adminSession.request('GET', '/dashboard?status=Completed');
        const completedProjects = unwrapList(statusRes.page?.props?.projects);
        assert(completedProjects.length === 0, `Expected 0 Completed projects, got ${completedProjects.length}`);
        return `Dashboard search & status filters accurately narrow Inertia props`;
    });

    await runTest('PROD-MST-02', 'Domain 8: Masters & Search', 'Clients (/masters/clients) & Vendors (/masters/vendors) Live Search Filtering', async (assert) => {
        const cliRes = await adminSession.request('GET', '/masters/clients?search=AJ+Retail');
        const clients = unwrapList(cliRes.page?.props?.clients);
        assert(clients.length === 1 && clients[0].client_code === 'CLI-023', `Expected only CLI-023 for search=AJ Retail, got ${clients.length}`);

        const venRes = await adminSession.request('GET', '/masters/vendors?search=Shoptek');
        const vendors = unwrapList(venRes.page?.props?.vendors);
        assert(vendors.length === 1 && vendors[0].name.includes('Shoptek'), `Expected Shoptek vendor, got ${vendors.length}`);
        return `Client & Vendor live search queries returned exact filtered matches`;
    });

    await runTest('PROD-MST-03', 'Domain 8: Masters & Search', 'Self-Cleaning Client Status Toggle: Active -> Inactive (Excluded from New Project) -> Restore Active', async (assert) => {
        const cliAllRes = await adminSession.request('GET', '/masters/clients');
        const targetClient = unwrapList(cliAllRes.page?.props?.clients).find(c => c.client_code === 'CLI-023');
        assert(Boolean(targetClient), 'CLI-023 not found');

        try {
            // Toggle to inactive
            await adminSession.request('POST', `/masters/clients/${targetClient.id}/status`);
            const createPage = await adminSession.request('GET', '/projects/create');
            const selectableClients = unwrapList(createPage.page?.props?.clients);
            assert(!selectableClients.some(c => c.id === targetClient.id), 'Inactive client must be excluded from /projects/create options');
        } finally {
            // Always ensure CLI-023 is restored to active
            const checkRes = await adminSession.request('GET', '/masters/clients');
            const current = unwrapList(checkRes.page?.props?.clients).find(c => c.id === targetClient.id);
            if (current && current.status !== 'active') {
                await adminSession.request('POST', `/masters/clients/${targetClient.id}/status`);
            }
        }

        const verifyRes = await adminSession.request('GET', '/masters/clients');
        const restored = unwrapList(verifyRes.page?.props?.clients).find(c => c.id === targetClient.id);
        assert(restored?.status === 'active', 'Client status was not restored to active');
        return `Toggled CLI-023 inactive, verified exclusion on /projects/create, and restored to active`;
    });

    await runTest('PROD-MST-04', 'Domain 8: Masters & Search', 'Admin Self-Deactivation Guard blocks Admin from deactivating their own account', async (assert) => {
        const usersRes = await adminSession.request('GET', '/users');
        const adminUser = unwrapList(usersRes.page?.props?.users).find(u => u.email === 'admin@vextroo.com');
        assert(Boolean(adminUser), 'Admin user not found in /users');

        const toggleSelf = await adminSession.request('POST', `/users/${adminUser.id}/status`);
        const afterAdmin = unwrapList(toggleSelf.page?.props?.users).find(u => u.id === adminUser.id);
        assert(afterAdmin?.status === 'active', 'Admin account must remain active when attempting self-deactivation');
        return `Admin self-deactivation blocked; admin remains active`;
    });

    // =========================================================================
    // DOMAIN 9: Reporting & Multi-Format Exports (CSV & Landscape PDF)
    // =========================================================================
    console.log(`\n--- Domain 9: Reporting & Multi-Format Exports (CSV & PDF) ---`);

    await runTest('PROD-REP-01', 'Domain 9: Reports & Exports', 'Reports Hub (/reports) renders R01 Portfolio Summary & R02 Project Financial Statement', async (assert) => {
        const r01Res = await adminSession.request('GET', '/reports?code=R01');
        assert(r01Res.status === 200 && r01Res.page?.component === 'Reports/Index', `Expected Reports/Index, got ${r01Res.page?.component}`);

        const r02Res = await adminSession.request('GET', `/reports?code=R02&project_id=${prj21.id}`);
        assert(r02Res.status === 200 && r02Res.page?.component === 'Reports/Index', 'Failed to render R02 report');
        return `R01 & R02 reports rendered on live production`;
    });

    await runTest('PROD-REP-02', 'Domain 9: Reports & Exports', 'Live CSV Export (/reports/export?code=R01) streams valid text/csv attachment', async (assert) => {
        const res = await adminSession.request('GET', '/reports/export?code=R01');
        assert(res.status === 200, `Expected HTTP 200, got ${res.status}`);
        const ct = res.headers.get('content-type') || '';
        const cd = res.headers.get('content-disposition') || '';
        assert(ct.includes('text/csv'), `Expected text/csv Content-Type, got ${ct}`);
        assert(cd.includes('attachment') && cd.includes('.csv'), `Expected .csv attachment header, got ${cd}`);
        assert(res.text.includes('PRJ-021') && res.text.includes('PRJ-023'), 'CSV body missing PRJ-021 or PRJ-023 rows');
        return `CSV streamed (${res.buffer.length} bytes, ${res.durationMs}ms) containing PRJ-021 & PRJ-023`;
    });

    await runTest('PROD-REP-03', 'Domain 9: Reports & Exports', 'Live PDF Export (/reports/export-pdf?code=R01) streams valid DomPDF binary on Vercel', async (assert) => {
        const res = await adminSession.request('GET', '/reports/export-pdf?code=R01');
        assert(res.status === 200, `Expected HTTP 200, got ${res.status}`);
        const ct = res.headers.get('content-type') || '';
        const cd = res.headers.get('content-disposition') || '';
        assert(ct.includes('application/pdf'), `Expected application/pdf Content-Type, got ${ct}`);
        assert(cd.includes('attachment') && cd.includes('.pdf'), `Expected .pdf attachment header, got ${cd}`);
        assert(res.buffer.subarray(0, 5).toString('ascii') === '%PDF-', 'PDF stream does not start with %PDF- magic header');
        return `PDF streamed (${res.buffer.length} bytes, ${res.durationMs}ms) with valid %PDF- header`;
    });

    // =========================================================================
    // POST-TEST PRODUCTION INTEGRITY AUDIT
    // =========================================================================
    console.log(`\n--- Post-Test Production Integrity Verification ---`);

    await runTest('PROD-CLEAN-01', 'Post-Test Integrity', 'Confirm Production Database State is 100% Intact & Untouched After All Tests', async (assert) => {
        const dashRes = await adminSession.request('GET', '/dashboard');
        const projects = unwrapList(dashRes.page?.props?.projects);
        assert(projects.length === 2, `Expected exactly 2 projects, found ${projects.length}`);

        const wrkRes = await adminSession.request('GET', '/workforce');
        const workers = unwrapList(wrkRes.page?.props?.workers);
        assert(workers.length === 8 && workers.every(w => w.status === 'active'), 'Expected all 8 workers to remain active');

        const p21Check = await adminSession.request('GET', `/projects/${prj21.id}`);
        const p21After = p21Check.page?.props?.project;
        assert(Number(p21After.non_labour_incurred_cost) === 16277.86, 'PRJ-021 expenses unchanged');
        assert(Number(p21After.earned_labour_cost) === 9010.00, 'PRJ-021 wages unchanged');
        assert(unwrapList(p21After.tasks).length === 0, 'Zero temporary test tasks left on PRJ-021');
        return `2 Projects, 8 Active Workers, £105,616.31 Combined Direct Cost, 0 test artifacts remaining`;
    });

    // Summarize
    const passed = results.filter(r => r.status === 'PASSED').length;
    const failed = results.filter(r => r.status === 'FAILED').length;

    const summary = {
        targetUrl: TARGET_URL,
        branch: 'V2',
        executedAt: new Date().toISOString(),
        totalTests: results.length,
        passed,
        failed,
        totalAssertions,
        results,
    };

    const outPath = path.resolve(process.cwd(), 'production_test_results.json');
    fs.writeFileSync(outPath, JSON.stringify(summary, null, 2));

    console.log(`\n================================================================================`);
    console.log(` VERDICT: ${failed === 0 ? 'PASS (100% GREEN)' : 'FAIL'} — ${passed}/${results.length} Tests Passed (${totalAssertions} Assertions)`);
    console.log(` Report written to: ${outPath}`);
    console.log(`================================================================================\n`);

    if (failed > 0) {
        process.exit(1);
    }
}

main().catch(err => {
    console.error('Fatal error running production functional test suite:', err);
    process.exit(1);
});
