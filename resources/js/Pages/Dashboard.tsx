import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import StatCard from '@/Components/StatCard';
import { Head, Link } from '@inertiajs/react';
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
    Activity,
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
    const formatCurrency = (val: number) => {
        return 'LKR ' + Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const getProjectStatusBadge = (st: string) => {
        const styles: Record<string, string> = {
            Active: 'bg-emerald-950/70 text-emerald-400 border border-emerald-700/60 shadow-sm shadow-emerald-950/40',
            Approved: 'bg-blue-950/70 text-blue-400 border border-blue-700/60 shadow-sm shadow-blue-950/40',
            Quoted: 'bg-amber-950/70 text-amber-400 border border-amber-700/60 shadow-sm shadow-amber-950/40',
            Draft: 'bg-[#282828] text-[#E0E0E0] border border-[#3E3E3E]',
            Completed: 'bg-purple-950/70 text-purple-400 border border-purple-700/60 shadow-sm shadow-purple-950/40',
            Closed: 'bg-[#282828] text-[#8A8A8A] border border-[#3E3E3E]',
            Cancelled: 'bg-red-950/70 text-[#FF4D4D] border border-red-800',
            'On Hold': 'bg-amber-950/70 text-amber-300 border border-amber-800/50',
        };
        return styles[st] || 'bg-[#282828] text-[#E0E0E0] border border-[#3E3E3E]';
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-xl sm:text-2xl font-black text-[#FFFFFF] tracking-tight">
                                Executive Operations Dashboard
                            </h1>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-700/50 shadow-sm">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                Live Sync
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#8A8A8A] mt-1">
                            Live project telemetry, contractual revisions, site costs, and labour tracking.
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                        <Link
                            href={route('projects.create')}
                            className="inline-flex items-center gap-1.5 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-[#DF0A14]/20 transition-all transform active:scale-95"
                        >
                            <Plus className="w-4 h-4" />
                            New Project
                        </Link>
                        <Link
                            href={route('expenses.create')}
                            className="inline-flex items-center gap-1.5 bg-[#202020] hover:bg-[#2A2A2A] text-[#FFFFFF] border border-[#383838] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all transform active:scale-95"
                        >
                            <Receipt className="w-4 h-4 text-[#8A8A8A]" />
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
                        className="group flex flex-col p-4 rounded-xl bg-gradient-to-br from-[#202020] to-[#181818] border border-[#2E2E2E] hover:border-[#DF0A14]/50 transition-all duration-200 card-interactive"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="p-2.5 rounded-lg bg-[#DF0A14]/10 text-[#DF0A14] group-hover:scale-110 transition-transform">
                                <Plus className="w-4 h-4" />
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-[#8A8A8A] group-hover:text-[#FFFFFF] transition-colors" />
                        </div>
                        <div className="text-sm font-bold text-[#FFFFFF]">New Project</div>
                        <div className="text-xs text-[#8A8A8A] mt-0.5">Scope & initialize site</div>
                    </Link>

                    <Link
                        href={route('expenses.create')}
                        className="group flex flex-col p-4 rounded-xl bg-gradient-to-br from-[#202020] to-[#181818] border border-[#2E2E2E] hover:border-[#3E3E3E] transition-all duration-200 card-interactive"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="p-2.5 rounded-lg bg-[#2A2A2A] text-[#E0E0E0] group-hover:scale-110 transition-transform">
                                <Receipt className="w-4 h-4" />
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-[#8A8A8A] group-hover:text-[#FFFFFF] transition-colors" />
                        </div>
                        <div className="text-sm font-bold text-[#FFFFFF]">Log Expense</div>
                        <div className="text-xs text-[#8A8A8A] mt-0.5">Voucher & allocations</div>
                    </Link>

                    <Link
                        href={route('attendance.index')}
                        className="group flex flex-col p-4 rounded-xl bg-gradient-to-br from-[#202020] to-[#181818] border border-[#2E2E2E] hover:border-[#3E3E3E] transition-all duration-200 card-interactive"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="p-2.5 rounded-lg bg-[#2A2A2A] text-[#E0E0E0] group-hover:scale-110 transition-transform">
                                <HardHat className="w-4 h-4" />
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-[#8A8A8A] group-hover:text-[#FFFFFF] transition-colors" />
                        </div>
                        <div className="text-sm font-bold text-[#FFFFFF]">Site Muster</div>
                        <div className="text-xs text-[#8A8A8A] mt-0.5">Daily attendance log</div>
                    </Link>

                    <Link
                        href={route('payroll.index')}
                        className="group flex flex-col p-4 rounded-xl bg-gradient-to-br from-[#202020] to-[#181818] border border-[#2E2E2E] hover:border-[#3E3E3E] transition-all duration-200 card-interactive"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="p-2.5 rounded-lg bg-[#2A2A2A] text-[#E0E0E0] group-hover:scale-110 transition-transform">
                                <FileSpreadsheet className="w-4 h-4" />
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-[#8A8A8A] group-hover:text-[#FFFFFF] transition-colors" />
                        </div>
                        <div className="text-sm font-bold text-[#FFFFFF]">Wage Engine</div>
                        <div className="text-xs text-[#8A8A8A] mt-0.5">Execute payroll runs</div>
                    </Link>
                </div>

                {/* Operational Status Alerts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#202020] to-[#161616] border border-[#2E2E2E] p-5 shadow-lg flex items-center justify-between card-interactive">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800/40 text-emerald-400">
                                <CalendarCheck className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="text-xs font-bold uppercase tracking-wider text-[#8A8A8A]">
                                    Monthly Payroll Status
                                </div>
                                <div className="text-base sm:text-lg font-bold text-[#FFFFFF] mt-0.5">
                                    Current Month:{' '}
                                    <span className="text-[#DF0A14] font-black">
                                        {metrics.payroll_period_status}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <Link
                            href={route('payroll.index')}
                            className="bg-[#242424] hover:bg-[#2E2E2E] text-[#FFFFFF] border border-[#3E3E3E] text-xs font-bold px-4 py-2 rounded-lg shadow-sm transition active:scale-95"
                        >
                            Payroll Center
                        </Link>
                    </div>

                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#202020] to-[#161616] border border-[#2E2E2E] p-5 shadow-lg flex items-center justify-between card-interactive">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-red-950/60 border border-red-800/40 text-[#FF4D4D]">
                                <AlertCircle className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="text-xs font-bold uppercase tracking-wider text-[#8A8A8A]">
                                    Critical Overdue Milestones
                                </div>
                                <div className="text-base sm:text-lg font-bold text-[#FFFFFF] mt-0.5">
                                    <span className="text-[#DF0A14] font-black">{metrics.overdue_tasks}</span> site tasks overdue
                                </div>
                            </div>
                        </div>
                        <Link
                            href={route('projects.index')}
                            className="bg-[#242424] hover:bg-[#2E2E2E] text-[#FFFFFF] border border-[#3E3E3E] text-xs font-bold px-4 py-2 rounded-lg shadow-sm transition active:scale-95"
                        >
                            Inspect Tasks
                        </Link>
                    </div>
                </div>

            {/* Recent Active Projects & Expenses Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Active Projects Table */}
                <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-2xl p-5 shadow-lg">
                    <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2E2E2E]">
                        <h2 className="text-base font-bold text-[#FFFFFF]">Recent Projects</h2>
                        <Link href={route('projects.index')} className="text-xs font-semibold text-[#DF0A14] hover:underline">
                            View All &rarr;
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#2E2E2E] text-sm">
                            <thead>
                                <tr className="text-left text-xs font-semibold text-[#E0E0E0] uppercase">
                                    <th className="pb-3">Code / Title</th>
                                    <th className="pb-3">Client</th>
                                    <th className="pb-3 text-right">RCV</th>
                                    <th className="pb-3 text-right">Direct Cost</th>
                                    <th className="pb-3 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#282828]">
                                {recentProjects.map((p) => (
                                    <tr key={p.id} className="hover:bg-[#242424] transition-colors">
                                        <td className="py-3 font-medium text-[#FFFFFF]">
                                            <Link href={route('projects.show', p.id)} className="text-[#DF0A14] font-bold hover:underline">
                                                {p.project_code}
                                            </Link>
                                            <div className="text-xs text-[#E0E0E0]/80 truncate max-w-xs">{p.title}</div>
                                        </td>
                                        <td className="py-3 text-[#E0E0E0]">{p.client_name ?? '—'}</td>
                                        <td className="py-3 text-right font-semibold text-[#FFFFFF]">{formatCurrency(p.revised_contract_value)}</td>
                                        <td className="py-3 text-right text-[#E0E0E0]">{formatCurrency(p.direct_cost)}</td>
                                        <td className="py-3 text-center">
                                            <span className={`px-2 py-0.5 text-xs rounded-full font-semibold ${getProjectStatusBadge(p.status)}`}>
                                                {p.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {recentProjects.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="py-6 text-center text-[#E0E0E0]/60">No projects recorded yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent Expenses Table */}
                <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-2xl p-5 shadow-lg">
                    <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2E2E2E]">
                        <h2 className="text-base font-bold text-[#FFFFFF]">Recent Incurred Expenses</h2>
                        <Link href={route('expenses.index')} className="text-xs font-semibold text-[#DF0A14] hover:underline">
                            View Register &rarr;
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#2E2E2E] text-sm">
                            <thead>
                                <tr className="text-left text-xs font-semibold text-[#E0E0E0] uppercase">
                                    <th className="pb-3">Code / Date</th>
                                    <th className="pb-3">Vendor</th>
                                    <th className="pb-3 text-right">Total</th>
                                    <th className="pb-3 text-center">State</th>
                                    <th className="pb-3 text-center">Payment</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#282828]">
                                {recentExpenses.map((e) => (
                                    <tr key={e.id} className="hover:bg-[#242424] transition-colors">
                                        <td className="py-3 font-medium text-[#FFFFFF]">
                                            <Link href={route('expenses.show', e.id)} className="text-[#DF0A14] font-bold hover:underline">
                                                {e.expense_code}
                                            </Link>
                                            <div className="text-xs text-[#E0E0E0]/80">{e.expense_date}</div>
                                        </td>
                                        <td className="py-3 text-[#E0E0E0] truncate max-w-xs">{e.vendor_name}</td>
                                        <td className="py-3 text-right font-semibold text-[#FFFFFF]">{formatCurrency(e.total_amount)}</td>
                                        <td className="py-3 text-center">
                                            <span className={`px-2 py-0.5 text-xs rounded-full font-semibold ${
                                                e.state === 'Posted' ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-700/60' :
                                                e.state === 'Voided' ? 'bg-red-950/70 text-[#FF4D4D] border border-red-800' :
                                                'bg-[#282828] text-[#E0E0E0] border border-[#3E3E3E]'
                                            }`}>
                                                {e.state}
                                            </span>
                                        </td>
                                        <td className="py-3 text-center">
                                            <span className={`px-2 py-0.5 text-xs rounded-full font-semibold ${
                                                e.payment_status === 'Paid' ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-700/60' :
                                                e.payment_status === 'Partially Paid' ? 'bg-amber-950/70 text-amber-400 border border-amber-700/60' :
                                                'bg-[#282828] text-[#E0E0E0] border border-[#3E3E3E]'
                                            }`}>
                                                {e.payment_status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {recentExpenses.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="py-6 text-center text-[#E0E0E0]/60">No expenses recorded yet.</td>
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
