import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { FileSpreadsheet, Play, ArrowRight, Lock, Wallet, X, Calendar } from 'lucide-react';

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
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-xl sm:text-2xl font-black text-[#FFFFFF] tracking-tight">Monthly Payroll & Wages</h1>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#242424] text-[#E0E0E0] border border-[#383838]">
                                {periods.length} Cycles
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#8A8A8A] mt-1">Calculate earnings from confirmed site work logs, manage advances, and lock periods.</p>
                    </div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                        <Link
                            href={route('advances.index')}
                            className="inline-flex items-center gap-1.5 bg-[#202020] hover:bg-[#2A2A2A] text-[#FFFFFF] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl border border-[#383838] transition active:scale-95"
                        >
                            <Wallet className="w-4 h-4 text-[#8A8A8A]" />
                            Salary Advances Ledger &rarr;
                        </Link>
                        <button
                            onClick={() => setShowRunModal(true)}
                            className="inline-flex items-center gap-1.5 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-[#DF0A14]/20 transition active:scale-95"
                        >
                            <Play className="w-4 h-4 fill-current" />
                            Run Monthly Payroll
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Payroll Runs" />

            <div className="space-y-6 animate-fade-in">
                {/* Mobile View: High-density cards for screens < 768px */}
                <div className="md:hidden space-y-4">
                    {periods.map((p) => (
                        <div
                            key={p.id}
                            className="rounded-2xl bg-gradient-to-b from-[#202020] to-[#181818] p-4 border border-[#2E2E2E] shadow-lg card-interactive space-y-3"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <h3 className="font-bold text-base text-[#FFFFFF]">
                                        {p.period_name}
                                    </h3>
                                    <div className="text-xs text-[#8A8A8A] mt-0.5">
                                        {p.worker_count} workers included • {p.calculated_at ? `Calculated: ${p.calculated_at}` : 'Uncalculated'}
                                    </div>
                                </div>
                                <span className={`px-2.5 py-0.5 text-xs rounded-full font-bold border ${
                                    p.status === 'Locked' ? 'bg-purple-950/70 text-purple-400 border-purple-700/60' :
                                    p.status === 'Reviewed' ? 'bg-amber-950/70 text-amber-400 border-amber-700/60' :
                                    'bg-emerald-950/70 text-emerald-400 border border-emerald-700/60'
                                }`}>
                                    {p.status}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#2A2A2A] text-xs">
                                <div>
                                    <span className="text-[#8A8A8A] uppercase font-bold text-[10px]">Net Payable</span>
                                    <div className="font-extrabold text-[#FFFFFF] text-sm mt-0.5 truncate">
                                        {formatCurrency(p.total_net)}
                                    </div>
                                </div>
                                <div>
                                    <span className="text-[#8A8A8A] uppercase font-bold text-[10px]">Payouts Settled</span>
                                    <div className="font-extrabold text-emerald-400 text-sm mt-0.5 truncate">
                                        {formatCurrency(p.total_paid)}
                                    </div>
                                </div>
                            </div>

                            <Link
                                href={route('payroll.show', p.id)}
                                className="w-full inline-flex items-center justify-center gap-2 bg-[#262626] hover:bg-[#303030] text-[#FFFFFF] border border-[#3E3E3E] text-xs font-bold py-2.5 rounded-xl transition active:scale-98"
                            >
                                <span>Inspect Wage Register</span>
                                <ArrowRight className="w-3.5 h-3.5 text-[#DF0A14]" />
                            </Link>
                        </div>
                    ))}

                    {periods.length === 0 && (
                        <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-2xl p-8 text-center text-[#8A8A8A]">
                            No monthly wage runs generated yet. Click "+ Run Monthly Payroll" to calculate.
                        </div>
                    )}
                </div>

                {/* Desktop & Tablet Table (>= 768px) */}
                <div className="hidden md:block bg-[#1E1E1E] border border-[#2E2E2E] rounded-2xl shadow-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#282828] text-sm">
                            <thead className="bg-[#242424] text-[#8A8A8A] uppercase text-xs font-bold tracking-wider">
                                <tr>
                                    <th className="px-5 py-3.5 text-left">Period</th>
                                    <th className="px-5 py-3.5 text-center">Status</th>
                                    <th className="px-5 py-3.5 text-center">Workers</th>
                                    <th className="px-5 py-3.5 text-right">Gross Earnings</th>
                                    <th className="px-5 py-3.5 text-right">Advances Applied</th>
                                    <th className="px-5 py-3.5 text-right">Net Payable</th>
                                    <th className="px-5 py-3.5 text-right">Payouts Settled</th>
                                    <th className="px-5 py-3.5 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#242424]">
                                {periods.map((p) => (
                                    <tr key={p.id} className="hover:bg-[#242424]/70 transition-colors group">
                                        <td className="px-5 py-3.5 font-bold text-[#FFFFFF]">
                                            <Link href={route('payroll.show', p.id)} className="text-[#FFFFFF] hover:text-[#DF0A14] transition-colors font-bold">
                                                {p.period_name}
                                            </Link>
                                            <div className="text-xs text-[#8A8A8A] font-normal mt-0.5">
                                                {p.calculated_at ? `Calculated: ${p.calculated_at}` : 'Not yet calculated'}
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <span className={`px-2.5 py-0.5 text-xs rounded-full font-bold border ${
                                                p.status === 'Locked' ? 'bg-purple-950/70 text-purple-400 border-purple-700/60' :
                                                p.status === 'Reviewed' ? 'bg-amber-950/70 text-amber-400 border-amber-700/60' :
                                                'bg-emerald-950/70 text-emerald-400 border border-emerald-700/60'
                                            }`}>
                                                {p.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-center font-bold text-[#E0E0E0]">{p.worker_count}</td>
                                        <td className="px-5 py-3.5 text-right font-bold text-[#FFFFFF] tabular-nums">{formatCurrency(p.total_gross)}</td>
                                        <td className="px-5 py-3.5 text-right font-medium text-[#FF4D4D] tabular-nums">- {formatCurrency(p.total_advances)}</td>
                                        <td className="px-5 py-3.5 text-right font-extrabold text-[#FFFFFF] tabular-nums">{formatCurrency(p.total_net)}</td>
                                        <td className="px-5 py-3.5 text-right font-bold text-emerald-400 tabular-nums">{formatCurrency(p.total_paid)}</td>
                                        <td className="px-5 py-3.5 text-center">
                                            <Link
                                                href={route('payroll.show', p.id)}
                                                className="inline-flex items-center gap-1 text-xs font-bold text-[#DF0A14] hover:text-[#FFFFFF] transition-colors px-2.5 py-1 rounded-lg hover:bg-[#DF0A14]/20"
                                            >
                                                <span>Register</span>
                                                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {periods.length === 0 && (
                                    <tr>
                                        <td colSpan={8} className="py-12 text-center text-[#8A8A8A]">
                                            No monthly wage runs generated yet. Click "+ Run Monthly Payroll" to calculate.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Run Payroll Modal */}
            {showRunModal && (
                <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
                    <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-2xl max-w-md w-full p-6 shadow-2xl animate-scale-in">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-lg font-black text-[#FFFFFF]">Run Monthly Wage Calculation</h3>
                            <button
                                onClick={() => setShowRunModal(false)}
                                className="p-1 rounded-lg text-[#8A8A8A] hover:text-[#FFFFFF] hover:bg-[#282828] transition"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <p className="text-xs text-[#8A8A8A] mb-5">
                            Aggregates all confirmed daily site work logs, applies rate cards (with multi-site splits), deducts outstanding advances, and allocates labour costs to projects.
                        </p>
                        <form onSubmit={handleCalculate} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-[#8A8A8A] mb-1 tracking-wider">Month</label>
                                    <select
                                        value={calcForm.data.month}
                                        onChange={(e) => calcForm.setData('month', parseInt(e.target.value))}
                                        className="w-full bg-[#161616] border border-[#383838] rounded-xl text-sm font-bold text-[#FFFFFF] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] py-2.5 px-3"
                                    >
                                        {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => (
                                            <option key={m} value={m} className="bg-[#1E1E1E] text-[#FFFFFF]">
                                                {new Date(2026, m - 1).toLocaleString('default', { month: 'long' })}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-[#8A8A8A] mb-1 tracking-wider">Year</label>
                                    <input
                                        type="number"
                                        value={calcForm.data.year}
                                        onChange={(e) => calcForm.setData('year', parseInt(e.target.value))}
                                        className="w-full bg-[#161616] border border-[#383838] rounded-xl text-sm font-bold text-[#FFFFFF] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] py-2.5 px-3"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end space-x-2 pt-3 border-t border-[#2A2A2A]">
                                <button
                                    type="button"
                                    onClick={() => setShowRunModal(false)}
                                    className="px-4 py-2.5 rounded-xl border border-[#383838] text-sm font-semibold text-[#E0E0E0] hover:bg-[#282828] transition active:scale-95"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={calcForm.processing}
                                    className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] px-5 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-[#DF0A14]/25 transition active:scale-95 disabled:opacity-50"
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
