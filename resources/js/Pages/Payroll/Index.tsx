import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

interface PeriodItem {
    id: number;
    period_name: string;
    month: number;
    year: number;
    status: string;
    calculated_at?: string;
    locked_at?: string;
    worker_count: number;
    total_gross: number;
    total_advances: number;
    total_net: number;
    total_paid: number;
}

interface Props {
    periods: PeriodItem[];
    defaultMonth: number;
    defaultYear: number;
}

export default function Index({ periods, defaultMonth, defaultYear }: Props) {
    const [showRunModal, setShowRunModal] = useState(false);

    const calcForm = useForm({
        month: defaultMonth,
        year: defaultYear,
    });

    const formatCurrency = (val: number) => {
        return 'LKR ' + Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const handleCalculate = (e: React.FormEvent) => {
        e.preventDefault();
        calcForm.post(route('payroll.calculate'), {
            onSuccess: () => setShowRunModal(false),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Monthly Payroll & Wages</h1>
                        <p className="text-sm text-slate-500">Calculate earnings from confirmed site work logs, manage advances, and lock periods.</p>
                    </div>
                    <div className="flex space-x-2">
                        <Link
                            href={route('advances.index')}
                            className="bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm"
                        >
                            Salary Advances Ledger &rarr;
                        </Link>
                        <button
                            onClick={() => setShowRunModal(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm"
                        >
                            + Run Monthly Payroll
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Payroll Runs" />

            {/* Periods Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">Period</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-center">Workers</th>
                                <th className="px-4 py-3 text-right">Gross Earnings</th>
                                <th className="px-4 py-3 text-right">Advances Applied</th>
                                <th className="px-4 py-3 text-right">Net Payable</th>
                                <th className="px-4 py-3 text-right">Payouts Settled</th>
                                <th className="px-4 py-3 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {periods.map((p) => (
                                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-4 py-3 font-bold text-slate-900">
                                        <Link href={route('payroll.show', p.id)} className="text-blue-600 hover:underline">
                                            {p.period_name}
                                        </Link>
                                        <div className="text-xs text-slate-400 font-normal">
                                            {p.calculated_at ? `Calculated: ${p.calculated_at}` : 'Not yet calculated'}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`px-2.5 py-0.5 text-xs rounded-full font-bold border ${
                                            p.status === 'Locked' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                                            p.status === 'Reviewed' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                            'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        }`}>
                                            {p.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-center font-semibold text-slate-700">{p.worker_count}</td>
                                    <td className="px-4 py-3 text-right font-bold text-slate-900">{formatCurrency(p.total_gross)}</td>
                                    <td className="px-4 py-3 text-right font-medium text-red-600">- {formatCurrency(p.total_advances)}</td>
                                    <td className="px-4 py-3 text-right font-extrabold text-blue-700">{formatCurrency(p.total_net)}</td>
                                    <td className="px-4 py-3 text-right font-semibold text-emerald-600">{formatCurrency(p.total_paid)}</td>
                                    <td className="px-4 py-3 text-center">
                                        <Link
                                            href={route('payroll.show', p.id)}
                                            className="text-xs font-bold text-blue-600 hover:text-blue-800"
                                        >
                                            View Register &rarr;
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {periods.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="py-8 text-center text-slate-400">
                                        No monthly wage runs generated yet. Click "+ Run Monthly Payroll" to calculate.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Run Payroll Modal */}
            {showRunModal && (
                <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
                        <h3 className="text-lg font-bold text-slate-900 mb-2">Run Monthly Wage Calculation</h3>
                        <p className="text-xs text-slate-500 mb-4">
                            Aggregates all confirmed daily site work logs, applies rate cards (with multi-site splits), deducts outstanding advances, and allocates labour costs to projects.
                        </p>
                        <form onSubmit={handleCalculate} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Month</label>
                                    <select
                                        value={calcForm.data.month}
                                        onChange={(e) => calcForm.setData('month', parseInt(e.target.value))}
                                        className="w-full rounded-lg border-slate-300 text-sm font-bold"
                                    >
                                        {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => (
                                            <option key={m} value={m}>{new Date(2026, m - 1).toLocaleString('default', { month: 'long' })}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Year</label>
                                    <input
                                        type="number"
                                        value={calcForm.data.year}
                                        onChange={(e) => calcForm.setData('year', parseInt(e.target.value))}
                                        className="w-full rounded-lg border-slate-300 text-sm font-bold"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end space-x-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowRunModal(false)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-600"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={calcForm.processing}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-sm"
                                >
                                    {calcForm.processing ? 'Calculating...' : 'Run Calculation'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
