import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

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

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Executive Operations Dashboard</h1>
                        <p className="text-sm text-slate-500">Live project metrics, financial margins, and site activity.</p>
                    </div>
                    <div className="flex space-x-3">
                        <Link
                            href={route('projects.create')}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm"
                        >
                            + New Project
                        </Link>
                        <Link
                            href={route('expenses.create')}
                            className="bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm"
                        >
                            + Log Expense
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Executive Dashboard" />

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {/* Active Projects */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Active Projects</div>
                    <div className="mt-2 flex items-baseline justify-between">
                        <span className="text-3xl font-extrabold text-slate-900">{metrics.active_projects}</span>
                        <span className="text-xs text-slate-500">of {metrics.total_projects} total</span>
                    </div>
                    <div className="mt-3 text-xs text-blue-600 font-medium">
                        <Link href={route('projects.index')}>View active project roster &rarr;</Link>
                    </div>
                </div>

                {/* Revised Contract Value (RCV) */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Revised Contract (RCV)</div>
                    <div className="mt-2 text-2xl font-extrabold text-blue-700 truncate">
                        {formatCurrency(metrics.total_rcv)}
                    </div>
                    <div className="mt-3 text-xs text-slate-500">Base contract + approved variations</div>
                </div>

                {/* Direct Costs Incurred */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Incurred Direct Cost</div>
                    <div className="mt-2 text-2xl font-extrabold text-slate-800 truncate">
                        {formatCurrency(metrics.total_direct_cost)}
                    </div>
                    <div className="mt-3 text-xs text-slate-500">Posted materials + earned wages</div>
                </div>

                {/* Indicative Gross Profit */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Indicative Gross Profit</div>
                    <div className="mt-2 text-2xl font-extrabold text-emerald-600 truncate">
                        {formatCurrency(metrics.indicative_profit)}
                    </div>
                    <div className="mt-3 text-xs text-slate-500">RCV minus direct costs</div>
                </div>
            </div>

            {/* Operational Status Badges */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl flex items-center justify-between">
                    <div>
                        <div className="text-xs font-bold text-blue-800 uppercase">Monthly Payroll Status</div>
                        <div className="text-lg font-semibold text-blue-900 mt-1">
                            Current Month: <span className="underline">{metrics.payroll_period_status}</span>
                        </div>
                    </div>
                    <Link
                        href={route('payroll.index')}
                        className="bg-white text-blue-700 border border-blue-300 text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm hover:bg-blue-100"
                    >
                        Payroll Center
                    </Link>
                </div>

                <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-center justify-between">
                    <div>
                        <div className="text-xs font-bold text-amber-800 uppercase">Overdue Milestones & Tasks</div>
                        <div className="text-lg font-semibold text-amber-900 mt-1">
                            {metrics.overdue_tasks} site tasks overdue
                        </div>
                    </div>
                    <Link
                        href={route('projects.index')}
                        className="bg-white text-amber-700 border border-amber-300 text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm hover:bg-amber-100"
                    >
                        Inspect Tasks
                    </Link>
                </div>
            </div>

            {/* Recent Active Projects & Expenses Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Active Projects Table */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-base font-bold text-slate-800">Recent Projects</h2>
                        <Link href={route('projects.index')} className="text-xs text-blue-600 hover:underline">
                            View All
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead>
                                <tr className="text-left text-xs font-semibold text-slate-400 uppercase">
                                    <th className="pb-3">Code / Title</th>
                                    <th className="pb-3">Client</th>
                                    <th className="pb-3 text-right">RCV</th>
                                    <th className="pb-3 text-right">Direct Cost</th>
                                    <th className="pb-3 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {recentProjects.map((p) => (
                                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="py-3 font-medium text-slate-900">
                                            <Link href={route('projects.show', p.id)} className="text-blue-600 hover:underline">
                                                {p.project_code}
                                            </Link>
                                            <div className="text-xs text-slate-500 truncate max-w-xs">{p.title}</div>
                                        </td>
                                        <td className="py-3 text-slate-600">{p.client_name ?? '—'}</td>
                                        <td className="py-3 text-right font-medium text-slate-900">{formatCurrency(p.revised_contract_value)}</td>
                                        <td className="py-3 text-right text-slate-700">{formatCurrency(p.direct_cost)}</td>
                                        <td className="py-3 text-center">
                                            <span className="px-2 py-0.5 text-xs rounded font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                                                {p.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {recentProjects.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="py-6 text-center text-slate-400">No projects recorded yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent Expenses Table */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-base font-bold text-slate-800">Recent Incurred Expenses</h2>
                        <Link href={route('expenses.index')} className="text-xs text-blue-600 hover:underline">
                            View Register
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead>
                                <tr className="text-left text-xs font-semibold text-slate-400 uppercase">
                                    <th className="pb-3">Code / Date</th>
                                    <th className="pb-3">Vendor</th>
                                    <th className="pb-3 text-right">Total</th>
                                    <th className="pb-3 text-center">State</th>
                                    <th className="pb-3 text-center">Payment</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {recentExpenses.map((e) => (
                                    <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="py-3 font-medium text-slate-900">
                                            <Link href={route('expenses.show', e.id)} className="text-blue-600 hover:underline">
                                                {e.expense_code}
                                            </Link>
                                            <div className="text-xs text-slate-500">{e.expense_date}</div>
                                        </td>
                                        <td className="py-3 text-slate-600 truncate max-w-xs">{e.vendor_name}</td>
                                        <td className="py-3 text-right font-medium text-slate-900">{formatCurrency(e.total_amount)}</td>
                                        <td className="py-3 text-center">
                                            <span className={`px-2 py-0.5 text-xs rounded font-semibold ${
                                                e.state === 'Posted' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                                e.state === 'Voided' ? 'bg-red-50 text-red-700 border border-red-200' :
                                                'bg-slate-100 text-slate-600 border border-slate-200'
                                            }`}>
                                                {e.state}
                                            </span>
                                        </td>
                                        <td className="py-3 text-center">
                                            <span className={`px-2 py-0.5 text-xs rounded font-semibold ${
                                                e.payment_status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                                e.payment_status === 'Partially Paid' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                                                'bg-slate-100 text-slate-700 border border-slate-200'
                                            }`}>
                                                {e.payment_status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {recentExpenses.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="py-6 text-center text-slate-400">No expenses recorded yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
