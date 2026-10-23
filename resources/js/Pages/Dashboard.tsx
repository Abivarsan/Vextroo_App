import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import StatCard from '@/Components/StatCard';
import { Head, Link } from '@inertiajs/react';
import { formatCurrency } from '@/utils/formatters';
import {
    FolderKanban,
    TrendingUp,
    Receipt,
    Wallet,
    CalendarCheck,
    AlertCircle,
    ArrowUpRight,
    Plus,
    HardHat,
    FileSpreadsheet,
} from 'lucide-react';

interface Props {
    metrics: {
        active_projects: number;
        total_projects: number;
        total_rcv: number;
        total_direct_cost: number;
        total_receipts: number;
        indicative_profit: number;
        overdue_tasks: number;
        payroll_period_status: string;
    };
    recentProjects: Array<{
        id: number;
        project_code: string;
        title: string;
        client_name?: string;
        status: string;
        progress_percent: number;
        revised_contract_value: number;
        direct_cost: number;
        indicative_profit: number;
        margin_percent: number | null;
    }>;
    recentExpenses: Array<{
        id: number;
        expense_code: string;
        expense_date: string;
        vendor_name: string;
        state: string;
        total_amount: number;
        payment_status: string;
    }>;
}

export default function Dashboard({ metrics, recentProjects, recentExpenses }: Props) {

    const getProjectStatusBadge = (st: string) => {
        const styles: Record<string, string> = {
            Active: 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm',
            Approved: 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm',
            Quoted: 'bg-amber-50 text-amber-700 border border-amber-200 shadow-sm',
            Draft: 'bg-[#F5F5F5] text-[#555555] border border-[#D1D1D1]',
            Completed: 'bg-purple-50 text-purple-700 border border-purple-200 shadow-sm',
            Closed: 'bg-[#F5F5F5] text-[#888888] border border-[#D1D1D1]',
            Cancelled: 'bg-red-50 text-[#DF0A14] border border-red-200',
            'On Hold': 'bg-amber-50 text-amber-800 border border-amber-200',
        };
        return styles[st] || 'bg-[#F5F5F5] text-[#555555] border border-[#D1D1D1]';
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-xl sm:text-2xl font-black text-[#161616] tracking-tight">
                                Executive Operations Dashboard
                            </h1>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                                Live Sync
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#666666] mt-1">
                            Live project telemetry, contractual revisions, site costs, and labour tracking.
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                        <Link
                            href={route('projects.create')}
                            className="inline-flex items-center gap-1.5 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-[#DF0A14]/20 transition-all transform active:scale-95"
                        >
                            <Plus className="w-4 h-4" />
                            New Project
                        </Link>
                        <Link
                            href={route('expenses.create')}
                            className="inline-flex items-center gap-1.5 bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all transform active:scale-95"
                        >
                            <Receipt className="w-4 h-4 text-[#666666]" />
                            Log Expense
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Executive Dashboard" />

            <div className="space-y-6 sm:space-y-8 animate-fade-in">
                {/* Modern Financial & Operational KPI Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                    <StatCard
                        title="Active Projects"
                        value={metrics.active_projects}
                        subtitle={`out of ${metrics.total_projects} registered sites`}
                        icon={FolderKanban}
                        variant="accent"
                    />

                    <StatCard
                        title="Revised Contract (RCV)"
                        value={formatCurrency(metrics.total_rcv)}
                        subtitle="Base contract + variations"
                        icon={TrendingUp}
                        variant="default"
                    />

                    <StatCard
                        title="Incurred Direct Cost"
                        value={formatCurrency(metrics.total_direct_cost)}
                        subtitle="Materials, wages & expenses"
                        icon={Receipt}
                        variant="amber"
                    />

                    <StatCard
                        title="Indicative Gross Profit"
                        value={formatCurrency(metrics.indicative_profit)}
                        subtitle="Net contract margin"
                        icon={Wallet}
                        variant="success"
                    />
                </div>

                {/* Quick Action Navigation Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                    <Link
                        href={route('projects.create')}
                        className="group flex flex-col p-4 rounded-xl bg-[#FFFFFF] border border-[#D1D1D1] hover:border-[#DF0A14]/50 shadow-sm hover:shadow-md transition-all duration-200 card-interactive"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="p-2.5 rounded-lg bg-[#DF0A14]/10 text-[#DF0A14] group-hover:scale-110 transition-transform">
                                <Plus className="w-4 h-4" />
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-[#888888] group-hover:text-[#DF0A14] transition-colors" />
                        </div>
                        <div className="text-sm font-bold text-[#161616]">New Project</div>
                        <div className="text-xs text-[#666666] mt-0.5">Scope & initialize site</div>
                    </Link>

                    <Link
                        href={route('expenses.create')}
                        className="group flex flex-col p-4 rounded-xl bg-[#FFFFFF] border border-[#D1D1D1] hover:border-[#DF0A14]/50 shadow-sm hover:shadow-md transition-all duration-200 card-interactive"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="p-2.5 rounded-lg bg-[#F5F5F5] text-[#161616] group-hover:scale-110 transition-transform border border-[#E5E5E5]">
                                <Receipt className="w-4 h-4" />
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-[#888888] group-hover:text-[#DF0A14] transition-colors" />
                        </div>
                        <div className="text-sm font-bold text-[#161616]">Log Expense</div>
                        <div className="text-xs text-[#666666] mt-0.5">Voucher & allocations</div>
                    </Link>

                    <Link
                        href={route('attendance.index')}
                        className="group flex flex-col p-4 rounded-xl bg-[#FFFFFF] border border-[#D1D1D1] hover:border-[#DF0A14]/50 shadow-sm hover:shadow-md transition-all duration-200 card-interactive"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="p-2.5 rounded-lg bg-[#F5F5F5] text-[#161616] group-hover:scale-110 transition-transform border border-[#E5E5E5]">
                                <HardHat className="w-4 h-4" />
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-[#888888] group-hover:text-[#DF0A14] transition-colors" />
                        </div>
                        <div className="text-sm font-bold text-[#161616]">Site Muster</div>
                        <div className="text-xs text-[#666666] mt-0.5">Daily attendance log</div>
                    </Link>

                    <Link
                        href={route('payroll.index')}
                        className="group flex flex-col p-4 rounded-xl bg-[#FFFFFF] border border-[#D1D1D1] hover:border-[#DF0A14]/50 shadow-sm hover:shadow-md transition-all duration-200 card-interactive"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="p-2.5 rounded-lg bg-[#F5F5F5] text-[#161616] group-hover:scale-110 transition-transform border border-[#E5E5E5]">
                                <FileSpreadsheet className="w-4 h-4" />
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-[#888888] group-hover:text-[#DF0A14] transition-colors" />
                        </div>
                        <div className="text-sm font-bold text-[#161616]">Wage Engine</div>
                        <div className="text-xs text-[#666666] mt-0.5">Execute payroll runs</div>
                    </Link>
                </div>

                {/* Operational Status Alerts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                    <div className="relative overflow-hidden rounded-2xl bg-[#FFFFFF] border border-[#D1D1D1] p-5 shadow-sm hover:shadow-md flex items-center justify-between card-interactive">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700">
                                <CalendarCheck className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="text-xs font-bold uppercase tracking-wider text-[#666666]">
                                    Monthly Payroll Status
                                </div>
                                <div className="text-base sm:text-lg font-bold text-[#161616] mt-0.5">
                                    Current Month:{' '}
                                    <span className="text-[#DF0A14] font-black">
                                        {metrics.payroll_period_status}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <Link
                            href={route('payroll.index')}
                            className="bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs font-bold px-4 py-2 rounded-lg shadow-sm transition active:scale-95"
                        >
                            Payroll Center
                        </Link>
                    </div>

                    <div className="relative overflow-hidden rounded-2xl bg-[#FFFFFF] border border-[#D1D1D1] p-5 shadow-sm hover:shadow-md flex items-center justify-between card-interactive">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[#DF0A14]">
                                <AlertCircle className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="text-xs font-bold uppercase tracking-wider text-[#666666]">
                                    Critical Overdue Milestones
                                </div>
                                <div className="text-base sm:text-lg font-bold text-[#161616] mt-0.5">
                                    <span className="text-[#DF0A14] font-black">{metrics.overdue_tasks}</span> site tasks overdue
                                </div>
                            </div>
                        </div>
                        <Link
                            href={route('projects.index')}
                            className="bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs font-bold px-4 py-2 rounded-lg shadow-sm transition active:scale-95"
                        >
                            Inspect Tasks
                        </Link>
                    </div>
                </div>

                {/* Recent Active Projects & Expenses Tables */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Active Projects Table */}
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-5 shadow-sm">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#D1D1D1]">
                            <h2 className="text-base font-bold text-[#161616]">Recent Projects</h2>
                            <Link href={route('projects.index')} className="text-xs font-semibold text-[#DF0A14] hover:underline">
                                View All &rarr;
                            </Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                                <thead>
                                    <tr className="text-left text-xs font-semibold text-[#666666] uppercase">
                                        <th className="pb-3">Code / Title</th>
                                        <th className="pb-3">Client</th>
                                        <th className="pb-3 text-right">RCV</th>
                                        <th className="pb-3 text-right">Direct Cost</th>
                                        <th className="pb-3 text-center">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E5E5E5]">
                                    {recentProjects.map((p) => (
                                        <tr key={p.id} className="hover:bg-[#F9F9F9] transition-colors">
                                            <td className="py-3 font-medium text-[#161616]">
                                                <Link href={route('projects.show', p.id)} className="text-[#DF0A14] font-bold hover:underline">
                                                    {p.project_code}
                                                </Link>
                                                <div className="text-xs text-[#666666] truncate max-w-xs">{p.title}</div>
                                            </td>
                                            <td className="py-3 text-[#161616]">{p.client_name ?? '—'}</td>
                                            <td className="py-3 text-right font-semibold text-[#161616]">{formatCurrency(p.revised_contract_value)}</td>
                                            <td className="py-3 text-right text-[#555555]">{formatCurrency(p.direct_cost)}</td>
                                            <td className="py-3 text-center">
                                                <span className={`px-2 py-0.5 text-xs rounded-full font-semibold ${getProjectStatusBadge(p.status)}`}>
                                                    {p.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {recentProjects.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="py-6 text-center text-[#888888]">No projects recorded yet.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Recent Expenses Table */}
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-5 shadow-sm">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#D1D1D1]">
                            <h2 className="text-base font-bold text-[#161616]">Recent Incurred Expenses</h2>
                            <Link href={route('expenses.index')} className="text-xs font-semibold text-[#DF0A14] hover:underline">
                                View Register &rarr;
                            </Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                                <thead>
                                    <tr className="text-left text-xs font-semibold text-[#666666] uppercase">
                                        <th className="pb-3">Code / Date</th>
                                        <th className="pb-3">Vendor</th>
                                        <th className="pb-3 text-right">Total</th>
                                        <th className="pb-3 text-center">State</th>
                                        <th className="pb-3 text-center">Payment</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E5E5E5]">
                                    {recentExpenses.map((e) => (
                                        <tr key={e.id} className="hover:bg-[#F9F9F9] transition-colors">
                                            <td className="py-3 font-medium text-[#161616]">
                                                <Link href={route('expenses.show', e.id)} className="text-[#DF0A14] font-bold hover:underline">
                                                    {e.expense_code}
                                                </Link>
                                                <div className="text-xs text-[#666666]">{e.expense_date}</div>
                                            </td>
                                            <td className="py-3 text-[#161616] truncate max-w-xs">{e.vendor_name}</td>
                                            <td className="py-3 text-right font-semibold text-[#161616]">{formatCurrency(e.total_amount)}</td>
                                            <td className="py-3 text-center">
                                                <span className={`px-2 py-0.5 text-xs rounded-full font-semibold ${
                                                    e.state === 'Posted' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                                    e.state === 'Voided' ? 'bg-red-50 text-[#DF0A14] border border-red-200' :
                                                    'bg-[#F5F5F5] text-[#555555] border border-[#D1D1D1]'
                                                }`}>
                                                    {e.state}
                                                </span>
                                            </td>
                                            <td className="py-3 text-center">
                                                <span className={`px-2 py-0.5 text-xs rounded-full font-semibold ${
                                                    e.payment_status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                                    e.payment_status === 'Partially Paid' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                                                    'bg-[#F5F5F5] text-[#555555] border border-[#D1D1D1]'
                                                }`}>
                                                    {e.payment_status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {recentExpenses.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="py-6 text-center text-[#888888]">No expenses recorded yet.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
