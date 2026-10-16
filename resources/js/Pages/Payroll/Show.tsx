import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

interface EarningItem {
    id: number;
    worker_id: number;
    worker_code: string;
    worker_name: string;
    trade?: string;
    rate_type: string;
    rate_applied: number;
    payable_days: number;
    payable_hours: number;
    base_pay: number;
    overtime_pay: number;
    gross_earning: number;
    applied_advances: number;
    net_payable: number;
    payouts_settled: number;
    outstanding_due: number;
    allocations: Array<{
        project_code: string;
        project_title: string;
        allocated_amount: number;
    }>;
}

interface SettlementItem {
    id: number;
    worker?: { name: string; worker_code: string };
    payment_date: string;
    amount: number;
    method: string;
    reference?: string;
}

interface Props {
    period: {
        id: number;
        period_name: string;
        month: number;
        year: number;
        status: string;
        calculated_at?: string;
        locked_at?: string;
        locked_by?: string;
        total_gross: number;
        total_advances: number;
        total_net: number;
        total_paid: number;
    };
    earnings: EarningItem[];
    settlements: SettlementItem[];
}

export default function Show({ period, earnings, settlements }: Props) {
    const [selectedWorker, setSelectedWorker] = useState<EarningItem | null>(null);
    const [showPayoutModal, setShowPayoutModal] = useState(false);

    const payoutForm = useForm({
        worker_id: '',
        payment_date: new Date().toISOString().split('T')[0],
        amount: '',
        method: 'Cash',
        reference: '',
        notes: '',
    });

    const formatCurrency = (val: number) => {
        return 'LKR ' + Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const handleLock = () => {
        if (confirm(`Lock payroll period ${period.period_name}? Once locked, past records cannot be recalculated.`)) {
            useForm().post(route('payroll.lock', period.id));
        }
    };

    const openPayout = (earning: EarningItem) => {
        setSelectedWorker(earning);
        payoutForm.setData({
            worker_id: String(earning.worker_id),
            payment_date: new Date().toISOString().split('T')[0],
            amount: earning.outstanding_due > 0 ? String(earning.outstanding_due) : '',
            method: 'Cash',
            reference: '',
            notes: '',
        });
        setShowPayoutModal(true);
    };

    const handlePayoutSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        payoutForm.post(route('payroll.settle', period.id), {
            onSuccess: () => setShowPayoutModal(false),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="text-xl font-bold text-[#FFFFFF] tracking-tight">Payroll Register: {period.period_name}</h1>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                            period.status === 'Locked' ? 'bg-purple-950/70 text-purple-400 border-purple-700/60' :
                            'bg-emerald-950/70 text-emerald-400 border border-emerald-700/60'
                        }`}>
                            {period.status}
                        </span>
                        {period.locked_at && (
                            <span className="text-xs text-[#8A8A8A]">Locked on {period.locked_at} by {period.locked_by}</span>
                        )}
                    </div>

                    <div className="flex items-center space-x-2">
                        {period.status !== 'Locked' && (
                            <button
                                onClick={handleLock}
                                className="bg-purple-900/60 hover:bg-purple-800 text-purple-200 border border-purple-700 text-xs font-bold px-3 py-2 rounded-lg shadow-sm transition-colors"
                            >
                                🔒 Lock Payroll Period
                            </button>
                        )}
                        <Link
                            href={route('payroll.index')}
                            className="text-xs font-semibold text-[#E0E0E0] hover:text-[#FFFFFF] ml-2 transition-colors"
                        >
                            &larr; Back to Runs
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Payroll Statement - ${period.period_name}`} />

            {/* Financial Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-[#1E1E1E] p-4 rounded-xl border border-[#2E2E2E] shadow-sm">
                    <div className="text-xs text-[#8A8A8A] font-bold uppercase tracking-wider">Gross Wages Incurred</div>
                    <div className="text-xl font-extrabold text-[#FFFFFF] mt-1">{formatCurrency(period.total_gross)}</div>
                    <div className="text-xs text-[#8A8A8A] mt-1">{earnings.length} workers recognized</div>
                </div>
                <div className="bg-[#1E1E1E] p-4 rounded-xl border border-[#2E2E2E] shadow-sm">
                    <div className="text-xs text-[#8A8A8A] font-bold uppercase tracking-wider">Advances Deducted</div>
                    <div className="text-xl font-extrabold text-[#FF4D4D] mt-1">- {formatCurrency(period.total_advances)}</div>
                    <div className="text-xs text-[#8A8A8A] mt-1">Deducted from payable balance</div>
                </div>
                <div className="bg-[#1E1E1E] p-4 rounded-xl border border-[#2E2E2E] shadow-sm">
                    <div className="text-xs text-[#8A8A8A] font-bold uppercase tracking-wider">Net Payable Cash</div>
                    <div className="text-xl font-extrabold text-[#FFFFFF] mt-1">{formatCurrency(period.total_net)}</div>
                    <div className="text-xs text-[#8A8A8A] mt-1">Total approved payout</div>
                </div>
                <div className="bg-[#1E1E1E] p-4 rounded-xl border border-[#2E2E2E] shadow-sm">
                    <div className="text-xs text-[#8A8A8A] font-bold uppercase tracking-wider">Payouts Settled</div>
                    <div className="text-xl font-extrabold text-emerald-400 mt-1">{formatCurrency(period.total_paid)}</div>
                    <div className="text-xs text-[#8A8A8A] mt-1">Remaining due: {formatCurrency(period.total_net - period.total_paid)}</div>
                </div>
            </div>

            {/* Workers Earnings Table */}
            <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl shadow-sm overflow-hidden mb-8">
                <div className="px-6 py-4 bg-[#242424] border-b border-[#2E2E2E]">
                    <h2 className="text-sm font-bold text-[#FFFFFF] uppercase tracking-wide">
                        Worker Earnings & Project Allocation Breakdown
                    </h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#282828] text-sm">
                        <thead className="bg-[#242424] text-[#E0E0E0] uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">Worker</th>
                                <th className="px-4 py-3 text-left">Rate Card</th>
                                <th className="px-4 py-3 text-center">Days/Hours</th>
                                <th className="px-4 py-3 text-right">Base Pay</th>
                                <th className="px-4 py-3 text-right">Overtime</th>
                                <th className="px-4 py-3 text-right">Gross Earned</th>
                                <th className="px-4 py-3 text-right">Advance Applied</th>
                                <th className="px-4 py-3 text-right">Net Payable</th>
                                <th className="px-4 py-3 text-right">Balance Due</th>
                                <th className="px-4 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#282828]">
                            {earnings.map((e) => (
                                <tr key={e.id} className="hover:bg-[#242424]/60 transition-colors">
                                    <td className="px-4 py-3">
                                        <div className="font-bold text-[#FFFFFF]">{e.worker_name}</div>
                                        <div className="text-xs font-mono text-[#DF0A14]">{e.worker_code} • {e.trade}</div>
                                        {/* Project Allocations Tags */}
                                        <div className="mt-1 flex flex-wrap gap-1">
                                            {e.allocations.map((a, i) => (
                                                <span key={i} className="text-[10px] bg-[#242424] text-[#E0E0E0] px-1.5 py-0.5 rounded border border-[#383838]">
                                                    {a.project_code}: {formatCurrency(a.allocated_amount)}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-[#E0E0E0]">
                                        {formatCurrency(e.rate_applied)} / {e.rate_type}
                                    </td>
                                    <td className="px-4 py-3 text-center text-xs text-[#E0E0E0]">
                                        {e.payable_days}d ({e.payable_hours}h)
                                    </td>
                                    <td className="px-4 py-3 text-right text-[#E0E0E0]">{formatCurrency(e.base_pay)}</td>
                                    <td className="px-4 py-3 text-right text-[#E0E0E0]">{formatCurrency(e.overtime_pay)}</td>
                                    <td className="px-4 py-3 text-right font-bold text-[#FFFFFF]">{formatCurrency(e.gross_earning)}</td>
                                    <td className="px-4 py-3 text-right text-[#FF4D4D] font-medium">
                                        {e.applied_advances > 0 ? `- ${formatCurrency(e.applied_advances)}` : '—'}
                                    </td>
                                    <td className="px-4 py-3 text-right font-extrabold text-[#FFFFFF]">{formatCurrency(e.net_payable)}</td>
                                    <td className="px-4 py-3 text-right font-bold text-amber-400">
                                        {formatCurrency(e.outstanding_due)}
                                    </td>
                                    <td className="px-4 py-3 text-center space-x-2 whitespace-nowrap">
                                        {e.outstanding_due > 0 && (
                                            <button
                                                onClick={() => openPayout(e)}
                                                className="text-xs bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-2.5 py-1 rounded shadow-sm transition-colors"
                                            >
                                                Pay Cash
                                            </button>
                                        )}
                                        <a
                                            href={route('payroll.payslip', e.id)}
                                            className="text-xs bg-[#242424] hover:bg-[#2E2E2E] text-[#E0E0E0] hover:text-[#FFFFFF] font-semibold px-2 py-1 rounded border border-[#383838] transition-colors inline-block"
                                            title="Download PDF Payslip"
                                        >
                                            📄 Payslip
                                        </a>
                                    </td>
                                </tr>
                            ))}
                            {earnings.length === 0 && (
                                <tr>
                                    <td colSpan={10} className="py-8 text-center text-[#8A8A8A]">
                                        No earnings recognized for this month.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Payout Disbursements Table */}
            {settlements.length > 0 && (
                <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl p-6 shadow-sm">
                    <h2 className="text-base font-bold text-[#FFFFFF] mb-4">Wage Payout Disbursements</h2>
                    <table className="min-w-full divide-y divide-[#282828] text-sm">
                        <thead className="bg-[#242424] text-[#E0E0E0] uppercase text-xs">
                            <tr>
                                <th className="py-2.5 px-3 text-left">Date</th>
                                <th className="py-2.5 px-3 text-left">Worker</th>
                                <th className="py-2.5 px-3 text-left">Method</th>
                                <th className="py-2.5 px-3 text-left">Reference</th>
                                <th className="py-2.5 px-3 text-right">Disbursed (LKR)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#282828]">
                            {settlements.map((s) => (
                                <tr key={s.id} className="hover:bg-[#242424]/60 transition-colors">
                                    <td className="py-2.5 px-3 text-[#E0E0E0]">{s.payment_date}</td>
                                    <td className="py-2.5 px-3 font-bold text-[#FFFFFF]">{s.worker?.name ?? '—'}</td>
                                    <td className="py-2.5 px-3 text-[#E0E0E0]">{s.method}</td>
                                    <td className="py-2.5 px-3 text-[#8A8A8A]">{s.reference || '—'}</td>
                                    <td className="py-2.5 px-3 text-right font-bold text-emerald-400">{formatCurrency(s.amount)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Payout Modal */}
            {showPayoutModal && selectedWorker && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl max-w-md w-full p-6 shadow-2xl">
                        <h3 className="text-lg font-bold text-[#FFFFFF] mb-1">Disburse Wage Payout</h3>
                        <p className="text-xs text-[#E0E0E0] mb-4">
                            Paying {selectedWorker.worker_name} ({selectedWorker.worker_code}). Outstanding Due: {formatCurrency(selectedWorker.outstanding_due)}.
                        </p>
                        <form onSubmit={handlePayoutSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#E0E0E0] mb-1">Payout Date</label>
                                <input
                                    type="date"
                                    value={payoutForm.data.payment_date}
                                    onChange={(e) => payoutForm.setData('payment_date', e.target.value)}
                                    className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#E0E0E0] mb-1">Disbursed Amount (LKR) *</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    max={selectedWorker.outstanding_due}
                                    value={payoutForm.data.amount}
                                    onChange={(e) => payoutForm.setData('amount', e.target.value)}
                                    className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm font-bold text-[#FFFFFF] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#E0E0E0] mb-1">Disbursement Method</label>
                                <select
                                    value={payoutForm.data.method}
                                    onChange={(e) => payoutForm.setData('method', e.target.value)}
                                    className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm font-bold text-[#FFFFFF] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                >
                                    <option value="Cash" className="bg-[#1E1E1E] text-[#FFFFFF]">Cash Handout</option>
                                    <option value="Bank Transfer" className="bg-[#1E1E1E] text-[#FFFFFF]">Bank Transfer</option>
                                    <option value="Cheque" className="bg-[#1E1E1E] text-[#FFFFFF]">Cheque</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#E0E0E0] mb-1">Acknowledgment / Voucher Ref</label>
                                <input
                                    type="text"
                                    placeholder="Voucher # or transfer ref"
                                    value={payoutForm.data.reference}
                                    onChange={(e) => payoutForm.setData('reference', e.target.value)}
                                    className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] placeholder:text-neutral-500 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                />
                            </div>
                            <div className="flex justify-end space-x-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowPayoutModal(false)}
                                    className="px-4 py-2 rounded-lg border border-[#383838] text-sm font-semibold text-[#E0E0E0] hover:bg-[#242424] transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={payoutForm.processing}
                                    className="bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors disabled:opacity-50"
                                >
                                    Confirm Payout
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
