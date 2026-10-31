import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { formatCurrency, getLondonTodayDate } from '@/utils/formatters';

interface AdvanceItem {
    id: number;
    worker_code: string;
    worker_name: string;
    trade: string | null;
    advance_date: string;
    amount: number;
    applied_amount: number;
    remaining_balance: number;
    state: string;
    notes: string | null;
    creator_name: string | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    advances: {
        data: AdvanceItem[];
        links: PaginationLink[];
        total: number;
        current_page: number;
    };
    workers: Array<{
        id: number;
        name: string;
        worker_code: string;
    }>;
}

export default function Advances({ advances, workers }: Props) {
    const [showModal, setShowModal] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        worker_id: workers[0]?.id ? String(workers[0].id) : '',
        advance_date: getLondonTodayDate(),
        amount: '',
        notes: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('advances.store'), {
            onSuccess: () => {
                reset();
                setShowModal(false);
            },
        });
    };

    const totalIssued = advances.data.reduce((acc, a) => acc + a.amount, 0);
    const totalRemaining = advances.data.reduce((acc, a) => acc + a.remaining_balance, 0);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <div className="flex items-center space-x-2 text-xs text-[#666666] mb-1">
                            <Link href={route('payroll.index')} className="hover:text-[#161616] transition-colors">Payroll</Link>
                            <span>/</span>
                            <span className="text-[#161616] font-medium">Advances Ledger</span>
                        </div>
                        <h1 className="text-xl font-bold text-[#161616] tracking-tight">Workforce Wage Advances</h1>
                        <p className="text-sm text-[#666666]">Track and automatically deduct mid-month cash advances during monthly wage settlement.</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Link
                            href={route('payroll.index')}
                            className="bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] text-sm font-semibold px-4 py-2 rounded-lg border border-[#D1D1D1] transition-colors shadow-sm"
                        >
                            &larr; Back to Payroll Runs
                        </Link>
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-sm font-bold px-4 py-2 rounded-lg shadow-sm transition-colors"
                        >
                            + Issue Salary Advance
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Wage Advances" />

            {/* Quick KPI Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-[#FFFFFF] p-5 rounded-xl border border-[#D1D1D1] shadow-sm">
                    <div className="text-xs font-semibold text-[#666666] uppercase tracking-wider">Total Advances Recorded (Page)</div>
                    <div className="text-2xl font-bold text-[#161616] mt-2">{formatCurrency(totalIssued)}</div>
                    <div className="text-xs text-[#666666] mt-1">{advances.total} total advance vouchers on record</div>
                </div>
                <div className="bg-amber-50/60 p-5 rounded-xl border border-amber-200 shadow-sm">
                    <div className="text-xs font-semibold text-amber-800 uppercase tracking-wider">Pending Deductions (Page)</div>
                    <div className="text-2xl font-bold text-amber-700 mt-2">{formatCurrency(totalRemaining)}</div>
                    <div className="text-xs text-amber-600 mt-1">Will be recovered in upcoming wage run</div>
                </div>
                <div className="bg-[#FFFFFF] p-5 rounded-xl border border-[#D1D1D1] shadow-sm">
                    <div className="text-xs font-semibold text-[#666666] uppercase tracking-wider">Active Workers Eligible</div>
                    <div className="text-2xl font-bold text-[#161616] mt-2">{workers.length} Workers</div>
                    <div className="text-xs text-[#666666] mt-1">Available on current company roster</div>
                </div>
            </div>

            {/* Advances Table */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-[#D1D1D1] bg-[#FAFAFA] flex justify-between items-center">
                    <h2 className="font-bold text-[#161616]">Advances Transaction Log</h2>
                    <span className="text-xs text-[#666666]">Auto-deducted at monthly wage calculation</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#EBEBEB] text-sm">
                        <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">Date</th>
                                <th className="px-4 py-3 text-left">Worker</th>
                                <th className="px-4 py-3 text-left">Trade</th>
                                <th className="px-4 py-3 text-right">Advance Amount</th>
                                <th className="px-4 py-3 text-right">Applied to Wages</th>
                                <th className="px-4 py-3 text-right">Remaining Balance</th>
                                <th className="px-4 py-3 text-center">State</th>
                                <th className="px-4 py-3 text-left">Notes / Recorded By</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EBEBEB]">
                            {advances.data.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-8 text-center text-[#888888]">
                                        No wage advances recorded yet. Click "+ Issue Salary Advance" to record one.
                                    </td>
                                </tr>
                            ) : (
                                advances.data.map((a) => (
                                    <tr key={a.id} className="hover:bg-[#F9F9F9] transition-colors">
                                        <td className="px-4 py-3 font-semibold text-[#161616] whitespace-nowrap">
                                            {a.advance_date}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="font-semibold text-[#161616]">{a.worker_name}</div>
                                            <div className="text-xs text-[#161616] font-mono font-medium">{a.worker_code}</div>
                                        </td>
                                        <td className="px-4 py-3 text-[#666666] whitespace-nowrap">
                                            {a.trade || '—'}
                                        </td>
                                        <td className="px-4 py-3 text-right font-bold text-[#161616] whitespace-nowrap">
                                            {formatCurrency(a.amount)}
                                        </td>
                                        <td className="px-4 py-3 text-right text-emerald-700 font-semibold whitespace-nowrap">
                                            {formatCurrency(a.applied_amount)}
                                        </td>
                                        <td className="px-4 py-3 text-right font-bold text-amber-700 whitespace-nowrap">
                                            {formatCurrency(a.remaining_balance)}
                                        </td>
                                        <td className="px-4 py-3 text-center whitespace-nowrap">
                                            <span
                                                className={`px-2.5 py-0.5 text-xs rounded-full font-bold uppercase tracking-wider border ${
                                                    a.state === 'fully_applied'
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                        : a.state === 'partially_applied'
                                                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                                                        : 'bg-amber-50 text-amber-700 border-amber-200'
                                                }`}
                                            >
                                                {a.state.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-[#666666]">
                                            <div className="text-[#161616]">{a.notes || '—'}</div>
                                            <div className="text-[#888888] font-light mt-0.5">By: {a.creator_name || 'System'}</div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {advances.links && advances.links.length > 3 && (
                    <div className="p-4 border-t border-[#D1D1D1] flex justify-center space-x-1">
                        {advances.links.map((link, idx) => (
                            <Link
                                key={idx}
                                href={link.url || '#'}
                                className={`px-3 py-1 text-sm rounded ${
                                    link.active
                                        ? 'bg-[#161616] text-[#FFFFFF] font-bold'
                                        : link.url
                                        ? 'bg-[#FFFFFF] text-[#161616] hover:bg-[#F5F5F5] border border-[#D1D1D1]'
                                        : 'text-[#888888] pointer-events-none'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Modal: Issue Salary Advance */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl shadow-2xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#D1D1D1]">
                            <h3 className="text-lg font-bold text-[#161616]">Record Salary Advance</h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-[#888888] hover:text-[#161616] text-xl font-bold transition-colors"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Select Worker *
                                </label>
                                <select
                                    value={data.worker_id}
                                    onChange={(e) => setData('worker_id', e.target.value)}
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                    required
                                >
                                    <option value="" className="text-[#888888]">-- Choose active worker --</option>
                                    {workers.map((w) => (
                                        <option key={w.id} value={w.id} className="text-[#161616]">
                                            {w.name} ({w.worker_code})
                                        </option>
                                    ))}
                                </select>
                                {errors.worker_id && <p className="text-xs text-[#DF0A14] mt-1">{errors.worker_id}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Advance Date *
                                    </label>
                                    <input
                                        type="date"
                                        value={data.advance_date}
                                        onChange={(e) => setData('advance_date', e.target.value)}
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    />
                                    {errors.advance_date && <p className="text-xs text-[#DF0A14] mt-1">{errors.advance_date}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Amount (£) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="1"
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        placeholder="e.g. 150.00"
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    />
                                    {errors.amount && <p className="text-xs text-[#DF0A14] mt-1">{errors.amount}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Notes / Reason
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="e.g. Emergency family medical advance, cash handed on site."
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                />
                                {errors.notes && <p className="text-xs text-[#DF0A14] mt-1">{errors.notes}</p>}
                            </div>

                            <div className="bg-[#F8F8F8] border border-[#D1D1D1] rounded-lg p-3 text-xs text-[#666666]">
                                <span className="font-bold text-[#161616]">FRS Rule (D06):</span> Wage advances do not incur duplicate project cost recognition. This advance will be recovered automatically when generating the worker's monthly payslip.
                            </div>

                            <div className="flex justify-end space-x-3 pt-3 border-t border-[#D1D1D1]">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border border-[#D1D1D1] text-[#161616] rounded-lg text-sm font-semibold hover:bg-[#F5F5F5] transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-5 py-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] rounded-lg text-sm font-bold shadow-sm transition-colors disabled:opacity-50"
                                >
                                    {processing ? 'Saving...' : 'Confirm & Issue Advance'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
