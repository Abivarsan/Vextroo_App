import Dropdown from '@/Components/Dropdown';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { ChevronDown, Download, FileSpreadsheet, FileText } from 'lucide-react';
import { useState } from 'react';

interface Column {
    key: string;
    label: string;
}

interface ReportData {
    title: string;
    description?: string;
    columns: Column[];
    rows: Record<string, any>[];
}

interface ProjectOption {
    id: number;
    title: string;
    project_code: string;
}

interface Props {
    reportCode: string;
    reportData: ReportData;
    projects: ProjectOption[];
    filters: {
        code: string;
        project_id: number | null;
        start_date: string;
        end_date: string;
    };
}

const REPORT_CATALOGUE = [
    { code: 'R01', name: 'Executive Overview', desc: 'Company-wide active projects, contract values, direct costs & margins' },
    { code: 'R02', name: 'Project Financial Statement', desc: 'Single-project comprehensive 360° financial audit summary' },
    { code: 'R03', name: 'All-Project Profitability', desc: 'Direct cost breakdown, gross profits, and profit margins' },
    { code: 'R04', name: 'Company Expenses Register', desc: 'Direct vs indirect overhead expenditure audit breakdown' },
    { code: 'R05', name: 'Worker Monthly Payroll', desc: 'Monthly wage runs, gross earnings, advances deducted & payouts' },
    { code: 'R06', name: 'Project Wage Allocation', desc: 'Direct labor cost allocated to project sites from timesheets' },
    { code: 'R07', name: 'Worker Attendance Timesheet', desc: 'Standard work hours, confirmed site logs & overtime analysis' },
    { code: 'R08', name: 'Client Invoicing & Receivables', desc: 'Progress billing, collections received & outstanding client balance' },
    { code: 'R09', name: 'Supplier & Vendor Payables', desc: 'Material/subcontractor procurement, settlements & unpaid dues' },
    { code: 'R10', name: 'Project Audit Trail Log', desc: 'Chronological timeline of system changes and user actions' },
    { code: 'R11', name: 'Budget vs Actual Variance', desc: 'Approved baseline budget compared against actual direct costs' },
    { code: 'R12', name: 'Cash Movement Register', desc: 'Direct cash inflows and disbursements across operations' },
];

export default function Index({ reportCode, reportData, projects, filters }: Props) {
    const [selectedCode, setSelectedCode] = useState(reportCode);
    const [selectedProject, setSelectedProject] = useState(filters.project_id ? String(filters.project_id) : '');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    const handleApplyFilters = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            route('reports.index'),
            {
                code: selectedCode,
                project_id: selectedProject || undefined,
                start_date: startDate,
                end_date: endDate,
            },
            { preserveState: true }
        );
    };

    const handleReportSelect = (code: string) => {
        setSelectedCode(code);
        router.get(
            route('reports.index'),
            {
                code,
                project_id: selectedProject || undefined,
                start_date: startDate,
                end_date: endDate,
            },
            { preserveState: true }
        );
    };

    const csvExportUrl = route('reports.export', {
        code: selectedCode,
        project_id: selectedProject || undefined,
        start_date: startDate,
        end_date: endDate,
    });

    const pdfExportUrl = route('reports.export-pdf', {
        code: selectedCode,
        project_id: selectedProject || undefined,
        start_date: startDate,
        end_date: endDate,
    });

    const activeReportMeta = REPORT_CATALOGUE.find((r) => r.code === reportCode) || REPORT_CATALOGUE[0];

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <div className="flex items-center space-x-2 text-xs text-[#666666] mb-1">
                            <span className="font-medium text-[#161616]">Financial Intelligence</span>
                            <span>/</span>
                            <span>Standard Operational Reports</span>
                        </div>
                        <h1 className="text-xl font-bold text-[#161616] tracking-tight">{reportData.title || activeReportMeta.name}</h1>
                        <p className="text-sm text-[#666666]">{activeReportMeta.desc}</p>
                    </div>
                    <div className="flex items-center space-x-2 relative z-30">
                        <Dropdown>
                            <Dropdown.Trigger>
                                <button
                                    type="button"
                                    className="inline-flex items-center gap-2 rounded-lg bg-[#161616] hover:bg-[#2A2A2A] text-[#FFFFFF] px-4 py-2.5 text-sm font-bold shadow-sm transition-all active:scale-[0.98]"
                                >
                                    <Download className="w-4 h-4 text-[#FFFFFF]" />
                                    <span>Download Report</span>
                                    <ChevronDown className="w-4 h-4 text-[#A0A0A0]" />
                                </button>
                            </Dropdown.Trigger>
                            <Dropdown.Content align="right" width="52">
                                <a
                                    href={csvExportUrl}
                                    download
                                    className="flex items-center space-x-2.5 px-4 py-2.5 text-sm font-semibold text-[#161616] hover:bg-[#F5F5F5] transition-colors"
                                >
                                    <FileSpreadsheet className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                                    <span>Download as CSV</span>
                                </a>
                                <a
                                    href={pdfExportUrl}
                                    download
                                    className="flex items-center space-x-2.5 px-4 py-2.5 text-sm font-semibold text-[#161616] hover:bg-[#F5F5F5] transition-colors"
                                >
                                    <FileText className="w-4.5 h-4.5 text-[#DF0A14] shrink-0" />
                                    <span>Download as PDF</span>
                                </a>
                            </Dropdown.Content>
                        </Dropdown>
                    </div>
                </div>
            }
        >
            <Head title={`Reports - ${reportCode}`} />

            <div className="space-y-6 animate-fade-in">
                {/* Reports Navigation Bar / Dropdown */}
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 sm:p-5 shadow-sm">
                    <div className="text-xs font-bold text-[#666666] uppercase tracking-wider mb-3">
                        Select Standard Operational Report (R01 – R12)
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                        {REPORT_CATALOGUE.map((rep) => (
                            <button
                                key={rep.code}
                                onClick={() => handleReportSelect(rep.code)}
                                className={`p-2.5 rounded-lg border text-left transition-all ${
                                    rep.code === reportCode
                                        ? 'bg-[#161616] border-[#161616] text-[#FFFFFF] shadow-sm'
                                        : 'bg-[#FFFFFF] border-[#D1D1D1] text-[#161616] hover:bg-[#F5F5F5]'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className={`text-xs font-bold font-mono ${rep.code === reportCode ? 'text-[#FFFFFF]' : 'text-[#666666]'}`}>
                                        {rep.code}
                                    </span>
                                </div>
                                <div className={`font-semibold text-xs mt-1 truncate ${rep.code === reportCode ? 'text-[#FFFFFF]' : 'text-[#161616]'}`}>{rep.name}</div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Filter Controls Bar */}
                <form onSubmit={handleApplyFilters} className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl p-4 shadow-sm flex flex-wrap gap-4 items-end">
                    <div className="min-w-[200px] flex-1">
                        <label className="block text-xs font-semibold text-[#161616] mb-1">
                            Filter by Project (If applicable)
                        </label>
                        <select
                            value={selectedProject}
                            onChange={(e) => setSelectedProject(e.target.value)}
                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                        >
                            <option value="" className="text-[#888888]">-- All Projects --</option>
                            {projects.map((p) => (
                                <option key={p.id} value={p.id} className="text-[#161616]">
                                    {p.title} ({p.project_code})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-[#161616] mb-1">
                            Start Date
                        </label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-[#161616] mb-1">
                            End Date
                        </label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                        />
                    </div>

                    <div className="flex space-x-2">
                        <button
                            type="submit"
                            className="px-4 py-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] rounded-lg text-sm font-bold shadow-sm transition-colors"
                        >
                            Apply Filters
                        </button>
                    </div>
                </form>

                {/* Report Data Table */}
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-[#D1D1D1] flex justify-between items-center bg-[#FAFAFA]">
                        <div className="flex items-center space-x-2">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1]">
                                {reportCode}
                            </span>
                            <h2 className="font-bold text-[#161616]">{reportData.title}</h2>
                        </div>
                        <span className="text-xs text-[#666666] font-medium">
                            {reportData.rows?.length || 0} Records generated
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        {(!reportData.columns || reportData.columns.length === 0 || !reportData.rows || reportData.rows.length === 0) ? (
                            <div className="p-12 text-center text-[#888888]">
                                No records found for the selected filter parameters.
                            </div>
                        ) : (
                            <table className="min-w-full divide-y divide-[#EBEBEB] text-sm">
                                <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-semibold">
                                    <tr>
                                        {reportData.columns.map((col) => (
                                            <th
                                                key={col.key}
                                                className={`px-4 py-3 ${
                                                    col.key.includes('cost') ||
                                                    col.key.includes('amount') ||
                                                    col.key.includes('rcv') ||
                                                    col.key.includes('margin') ||
                                                    col.key.includes('profit') ||
                                                    col.key.includes('gross') ||
                                                    col.key.includes('net') ||
                                                    col.key.includes('total') ||
                                                    col.key.includes('variance') ||
                                                    col.key.includes('receipts') ||
                                                    col.key.includes('paid') ||
                                                    col.key.includes('balance') ||
                                                    col.key.includes('value')
                                                        ? 'text-right'
                                                        : 'text-left'
                                                }`}
                                            >
                                                {col.label}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#EBEBEB]">
                                    {reportData.rows.map((row, idx) => (
                                        <tr key={idx} className="hover:bg-[#F9F9F9] transition-colors">
                                            {reportData.columns.map((col) => {
                                                const val = row[col.key];
                                                const isNumeric =
                                                    col.key.includes('cost') ||
                                                    col.key.includes('amount') ||
                                                    col.key.includes('rcv') ||
                                                    col.key.includes('profit') ||
                                                    col.key.includes('gross') ||
                                                    col.key.includes('net') ||
                                                    col.key.includes('total') ||
                                                    col.key.includes('variance') ||
                                                    col.key.includes('receipts') ||
                                                    col.key.includes('paid') ||
                                                    col.key.includes('balance') ||
                                                    col.key.includes('value');

                                                return (
                                                    <td
                                                        key={col.key}
                                                        className={`px-4 py-3 whitespace-nowrap ${
                                                            isNumeric
                                                                ? 'text-right font-medium text-[#161616]'
                                                                : 'text-left text-[#161616]'
                                                        }`}
                                                    >
                                                        {val !== null && val !== undefined ? String(val) : '—'}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
