import type { LucideIcon } from 'lucide-react';
import {
    Activity,
    ArrowLeftRight,
    BarChart3,
    Building2,
    CalendarClock,
    FileSpreadsheet,
    FileText,
    HardHat,
    Landmark,
    LayoutDashboard,
    Receipt,
    Scale,
    TrendingUp,
    Wallet,
} from 'lucide-react';

export type ReportCode =
    | 'R01'
    | 'R02'
    | 'R03'
    | 'R04'
    | 'R05'
    | 'R06'
    | 'R07'
    | 'R08'
    | 'R09'
    | 'R10'
    | 'R11'
    | 'R12';

export type ReportCategoryId =
    | 'all'
    | 'overview'
    | 'projects'
    | 'workforce'
    | 'finance';

export interface ReportCategoryMeta {
    id: ReportCategoryId;
    label: string;
}

export const REPORT_CATEGORIES: readonly ReportCategoryMeta[] = [
    { id: 'all', label: 'All Reports' },
    { id: 'overview', label: 'Executive Overview' },
    { id: 'projects', label: 'Project Reports' },
    { id: 'workforce', label: 'Workforce Reports' },
    { id: 'finance', label: 'Financial Reports' },
] as const;

export interface ReportDefinition {
    code: ReportCode;
    name: string;
    category: Exclude<ReportCategoryId, 'all'>;
    categoryLabel: string;
    description: string;
    icon: LucideIcon;
    projectFilter: 'none' | 'optional' | 'required';
    supportsDateRange: boolean;
    supportsCsv: boolean;
    supportsPdf: boolean;
}

export const REPORT_CATALOGUE: readonly ReportDefinition[] = [
    {
        code: 'R01',
        name: 'Executive Overview',
        category: 'overview',
        categoryLabel: 'Executive Overview',
        description:
            'Company-wide summary of all projects, revised contract values, direct costs, client receipts, and indicative gross margins.',
        icon: LayoutDashboard,
        projectFilter: 'none',
        supportsDateRange: false,
        supportsCsv: true,
        supportsPdf: true,
    },
    {
        code: 'R03',
        name: 'All-Project Profitability',
        category: 'overview',
        categoryLabel: 'Executive Overview',
        description:
            'Side-by-side project profitability comparing revised contracts against non-labour costs, labour costs, and gross margin %.',
        icon: TrendingUp,
        projectFilter: 'none',
        supportsDateRange: false,
        supportsCsv: true,
        supportsPdf: true,
    },
    {
        code: 'R02',
        name: 'Project Financial Statement',
        category: 'projects',
        categoryLabel: 'Project Reports',
        description:
            'Single-project 10-line financial audit covering original contract, approved variations, direct costs, receipts, and balance due.',
        icon: FileText,
        projectFilter: 'required',
        supportsDateRange: false,
        supportsCsv: true,
        supportsPdf: true,
    },
    {
        code: 'R06',
        name: 'Project Wage Allocation',
        category: 'projects',
        categoryLabel: 'Project Reports',
        description:
            'Labour wage costs allocated from monthly payroll runs to individual project sites or overhead.',
        icon: HardHat,
        projectFilter: 'optional',
        supportsDateRange: false,
        supportsCsv: true,
        supportsPdf: true,
    },
    {
        code: 'R10',
        name: 'Project Audit Trail Log',
        category: 'projects',
        categoryLabel: 'Project Reports',
        description:
            'Latest 50 chronological operational audit events showing timestamps, actors, actions, target records, and IP addresses.',
        icon: Activity,
        projectFilter: 'none',
        supportsDateRange: false,
        supportsCsv: true,
        supportsPdf: true,
    },
    {
        code: 'R11',
        name: 'Budget vs Actual Variance',
        category: 'projects',
        categoryLabel: 'Project Reports',
        description:
            'Single-project variance analysis comparing revised contract revenue cap against posted material costs, labour costs, and margin.',
        icon: Scale,
        projectFilter: 'required',
        supportsDateRange: false,
        supportsCsv: true,
        supportsPdf: true,
    },
    {
        code: 'R05',
        name: 'Worker Monthly Payroll',
        category: 'workforce',
        categoryLabel: 'Workforce Reports',
        description:
            'Worker payroll register detailing base pay, overtime, gross earnings, salary advances applied, net payable, payouts, and balance due.',
        icon: Wallet,
        projectFilter: 'none',
        supportsDateRange: false,
        supportsCsv: true,
        supportsPdf: true,
    },
    {
        code: 'R07',
        name: 'Worker Attendance Timesheet',
        category: 'workforce',
        categoryLabel: 'Workforce Reports',
        description:
            'Site attendance logs filtered by inclusive date range and optional project, showing attendance states, regular hours, and overtime.',
        icon: CalendarClock,
        projectFilter: 'optional',
        supportsDateRange: true,
        supportsCsv: true,
        supportsPdf: true,
    },
    {
        code: 'R04',
        name: 'Company Expenses Register',
        category: 'finance',
        categoryLabel: 'Financial Reports',
        description:
            'Posted expense allocations across project sites and company overhead within an inclusive purchase date range.',
        icon: Receipt,
        projectFilter: 'none',
        supportsDateRange: true,
        supportsCsv: true,
        supportsPdf: true,
    },
    {
        code: 'R08',
        name: 'Client Invoicing & Receivables',
        category: 'finance',
        categoryLabel: 'Financial Reports',
        description:
            'Client invoices with billed amounts, cash received, remaining balance due, and status — optionally filtered by project.',
        icon: FileSpreadsheet,
        projectFilter: 'optional',
        supportsDateRange: false,
        supportsCsv: true,
        supportsPdf: true,
    },
    {
        code: 'R09',
        name: 'Supplier & Vendor Payables',
        category: 'finance',
        categoryLabel: 'Financial Reports',
        description:
            'Company-wide supplier and subcontractor expense obligations showing total incurred, cash settled, payable balance, and status.',
        icon: Building2,
        projectFilter: 'none',
        supportsDateRange: false,
        supportsCsv: true,
        supportsPdf: true,
    },
    {
        code: 'R12',
        name: 'Cash Movement Register',
        category: 'finance',
        categoryLabel: 'Financial Reports',
        description:
            'Register of confirmed client cash receipts showing receipt dates, transaction types, references, and cash inflows.',
        icon: ArrowLeftRight,
        projectFilter: 'none',
        supportsDateRange: false,
        supportsCsv: true,
        supportsPdf: true,
    },
] as const;

const VALID_CODES = new Set<string>(REPORT_CATALOGUE.map((r) => r.code));

export function isValidReportCode(code: string | null | undefined): code is ReportCode {
    return Boolean(code && VALID_CODES.has(code.toUpperCase()));
}

export function getReportDefinition(code: string | null | undefined): ReportDefinition {
    const normalized = (code || '').toUpperCase();
    return (
        REPORT_CATALOGUE.find((r) => r.code === normalized) ??
        REPORT_CATALOGUE[0]
    );
}

export const REPORT_CATEGORY_ICONS: Record<Exclude<ReportCategoryId, 'all'>, LucideIcon> = {
    overview: BarChart3,
    projects: FileText,
    workforce: HardHat,
    finance: Landmark,
};
