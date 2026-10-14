import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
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

    const exportUrl = route('reports.export', {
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
                        <div className="flex items-center space-x-2 text-xs text-slate-500 mb-1">
                            <span className="font-medium text-slate-700">Financial Intelligence</span>
                            <span>/</span>
                            <span>Standard Operational Reports</span>
                        </div>
                        <h1 className="text-xl font-bold text-slate-900">{reportData.title || activeReportMeta.name}</h1>
                        <p className="text-sm text-slate-500">{activeReportMeta.desc}</p>
                    </div>
                    <div className="flex space-x-2">
                        <button
                            onClick={() => window.print()}
                            className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-sm font-semibold px-4 py-2 rounded-lg shadow-sm"
                        >
                            Print Report
                        </button>
                        <a
                            href={exportUrl}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm flex items-center space-x-1.5"
                            download
                        >
                            <span>Download CSV</span>
                            <span className="text-xs">&darr;</span>
                        </a>
                    </div>
                </div>
            }
        >
            <Head title={`Reports - ${reportCode}`} />

            {/* Reports Navigation Bar / Dropdown */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                    Select Standard Operational Report (R01 – R12)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                    {REPORT_CATALOGUE.map((rep) => (
                        <button
                            key={rep.code}
                            onClick={() => handleReportSelect(rep.code)}
                            className={`p-2.5 rounded-lg border text-left transition-all ${
                                rep.code === reportCode
                                    ? 'bg-blue-50 border-blue-500 text-blue-900 ring-2 ring-blue-500/20'
                                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <span className={`text-xs font-bold font-mono ${rep.code === reportCode ? 'text-blue-600' : 'text-slate-500'}`}>
                                    {rep.code}
                                </span>
                            </div>
                            <div className="font-semibold text-xs mt-1 truncate">{rep.name}</div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Filter Controls Bar */}
            <form onSubmit={handleApplyFilters} className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-sm flex flex-wrap gap-4 items-end">
                <div className="min-w-[200px] flex-1">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Filter by Project (If applicable)
                    </label>
                    <select
                        value={selectedProject}
                        onChange={(e) => setSelectedProject(e.target.value)}
                        className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">-- All Projects --</option>
                        {projects.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.title} ({p.project_code})
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Start Date
                    </label>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                        End Date
                    </label>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <div className="flex space-x-2">
                    <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow-sm"
                    >
                        Apply Filters
                    </button>
                </div>
            </form>

            {/* Report Data Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                    <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                            {reportCode}
                        </span>
                        <h2 className="font-bold text-slate-900">{reportData.title}</h2>
                    </div>
                    <span className="text-xs text-slate-500 font-medium">
                        {reportData.rows?.length || 0} Records generated
                    </span>
                </div>

                <div className="overflow-x-auto">
                    {(!reportData.columns || reportData.columns.length === 0 || !reportData.rows || reportData.rows.length === 0) ? (
                        <div className="p-12 text-center text-slate-400">
                            No records found for the selected filter parameters.
                        </div>
                    ) : (
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold">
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
                            <tbody className="divide-y divide-slate-100">
                                {reportData.rows.map((row, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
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
                                                            ? 'text-right font-medium text-slate-800'
                                                            : 'text-left text-slate-700'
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
        </AuthenticatedLayout>
    );
}
