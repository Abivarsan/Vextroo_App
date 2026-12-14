import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { formatCurrency, getLondonTodayDate } from '@/utils/formatters';

interface Props {
    expense: {
        id: number;
        expense_code: string;
        expense_date: string;
        state: string;
        total_amount: number;
        tax_amount: number;
        invoice_no?: string;
        notes?: string;
        void_reason?: string;
        voided_at?: string;
        vendor?: { id: number; name: string };
        vendor_name_adhoc?: string;
        creator_name?: string;
        voided_by_name?: string;
        settled_amount: number;
        outstanding_balance: number;
        payment_status: string;
        allocations: Array<{
            id: number;
            description?: string;
            quantity: number;
            unit_price: number;
            line_total: number;
            is_overhead: boolean;
            project?: { id: number; project_code: string; title: string };
        }>;
        settlements: Array<{
            id: number;
            payment_date: string;
            amount: number;
            method: string;
            reference?: string;
            notes?: string;
            creator?: { name: string };
        }>;
        documents: Array<{
            id: number;
            file_name: string;
            file_path: string;
            file_type?: string;
            file_size: number;
        }>;
    };
}

export default function Show({ expense }: Props) {
    const [showVoidModal, setShowVoidModal] = useState(false);
    const [showSettleModal, setShowSettleModal] = useState(false);

    const voidForm = useForm({
        void_reason: '',
    });

    const settleForm = useForm({
        payment_date: getLondonTodayDate(),
        amount: expense.outstanding_balance > 0 ? String(expense.outstanding_balance) : '',
        method: 'Cash',
        reference: '',
        notes: '',
    });

    const handlePost = () => {
        if (confirm(`Post expense ${expense.expense_code} to incurred costs?`)) {
            useForm().post(route('expenses.post', expense.id));
        }
    };

    const handleVoid = (e: React.FormEvent) => {
        e.preventDefault();
        voidForm.post(route('expenses.void', expense.id), {
            onSuccess: () => setShowVoidModal(false),
        });
    };

    const handleSettle = (e: React.FormEvent) => {
        e.preventDefault();
        settleForm.post(route('expenses.settle', expense.id), {
            onSuccess: () => setShowSettleModal(false),
        });
    };

    const getStateBadge = (st: string) => {
        if (st === 'Posted') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        if (st === 'Voided') return 'bg-red-50 text-[#DF0A14] border-red-200';
        return 'bg-[#F5F5F5] text-[#555555] border-[#D1D1D1]';
    };

    const getPaymentBadge = (ps: string) => {
        if (ps === 'Paid') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        if (ps === 'Partially Paid') return 'bg-amber-50 text-amber-700 border-amber-200';
        return 'bg-[#F5F5F5] text-[#555555] border-[#D1D1D1]';
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-3 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span className="font-mono text-xs sm:text-sm px-2.5 py-1 rounded-md bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] font-bold shrink-0">
                            {expense.expense_code}
                        </span>
                        <h1 className="text-lg sm:text-xl font-bold text-[#161616] break-words min-w-0">
                            Vendor Bill: {expense.vendor?.name ?? expense.vendor_name_adhoc ?? 'Ad-hoc'}
                        </h1>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border shrink-0 ${getStateBadge(expense.state)}`}>
                            {expense.state}
                        </span>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border shrink-0 ${getPaymentBadge(expense.payment_status)}`}>
                            {expense.payment_status}
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {expense.state === 'Draft' && (
                            <button
                                onClick={handlePost}
                                className="min-h-[40px] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-sm transition"
                            >
                                Post to Costs
                            </button>
                        )}
                        {expense.state === 'Posted' && (
                            <button
                                onClick={() => setShowVoidModal(true)}
                                className="min-h-[40px] bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-sm transition"
                            >
                                Void Expense
                            </button>
                        )}
                        {expense.state === 'Posted' && expense.outstanding_balance > 0 && (
                            <button
                                onClick={() => setShowSettleModal(true)}
                                className="min-h-[40px] bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs font-bold px-3.5 py-2 rounded-xl shadow-md shadow-[#DF0A14]/20 transition"
                            >
                                Record Payment Settlement
                            </button>
                        )}
                        <Link
                            href={route('expenses.index')}
                            className="inline-flex items-center min-h-[40px] px-2 text-xs font-semibold text-[#666666] hover:text-[#161616] transition"
                        >
                            &larr; Back
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Expense ${expense.expense_code}`} />

            {/* Void Notice */}
            {expense.state === 'Voided' && (
                <div className="bg-red-50 border border-red-200 p-4 rounded-2xl mb-6 text-red-800 text-sm shadow-sm">
                    <strong>Transaction Voided:</strong> {expense.void_reason} (Voided on {expense.voided_at} by {expense.voided_by_name ?? 'System'}).
                    Cost impact has been reversed while preserving historical audit trail.
                </div>
            )}

            {/* Top Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#D1D1D1] shadow-sm">
                    <div className="text-xs text-[#666666] font-bold uppercase tracking-wider">Total Incurred</div>
                    <div className="text-xl font-extrabold text-[#161616] mt-1">{formatCurrency(expense.total_amount)}</div>
                    <div className="text-xs text-[#888888] mt-1">Tax: {formatCurrency(expense.tax_amount)}</div>
                </div>
                <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#D1D1D1] shadow-sm">
                    <div className="text-xs text-[#666666] font-bold uppercase tracking-wider">Settled Payments</div>
                    <div className="text-xl font-extrabold text-emerald-700 mt-1">{formatCurrency(expense.settled_amount)}</div>
                    <div className="text-xs text-[#888888] mt-1">{expense.settlements.length} payment records</div>
                </div>
                <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#D1D1D1] shadow-sm">
                    <div className="text-xs text-[#666666] font-bold uppercase tracking-wider">Payable Balance</div>
                    <div className="text-xl font-extrabold text-amber-700 mt-1">{formatCurrency(expense.outstanding_balance)}</div>
                    <div className="text-xs text-[#888888] mt-1">Due to vendor</div>
                </div>
                <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#D1D1D1] shadow-sm">
                    <div className="text-xs text-[#666666] font-bold uppercase tracking-wider">Voucher Metadata</div>
                    <div className="text-xs font-semibold text-[#161616] mt-1">Date: {expense.expense_date}</div>
                    <div className="text-xs text-[#666666]">Invoice #: {expense.invoice_no || '—'}</div>
                </div>
            </div>

            {/* Line Items Table */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 sm:p-6 shadow-sm mb-6">
                <h2 className="text-base font-bold text-[#161616] mb-4">Cost Line Allocations</h2>
                <div
                    tabIndex={0}
                    aria-label="Cost line allocations table"
                    className="overflow-x-auto focus:outline-none focus:ring-2 focus:ring-[#161616]/20 rounded-xl"
                >
                    <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                        <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-semibold tracking-wider">
                            <tr>
                                <th className="py-3 px-4 text-left">Description</th>
                                <th className="py-3 px-4 text-left">Allocated Target</th>
                                <th className="py-3 px-4 text-right">Quantity</th>
                                <th className="py-3 px-4 text-right">Unit Price</th>
                                <th className="py-3 px-4 text-right">Line Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E5]">
                            {expense.allocations.map((a) => (
                                <tr key={a.id} className="hover:bg-[#F9F9F9] transition-colors">
                                    <td className="py-3 px-4 font-medium text-[#161616]">{a.description || '—'}</td>
                                    <td className="py-3 px-4">
                                        {a.is_overhead ? (
                                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                                                Company Overhead
                                            </span>
                                        ) : a.project ? (
                                            <Link href={route('projects.show', a.project.id)} className="text-[#161616] font-semibold hover:underline">
                                                {a.project.project_code} - {a.project.title}
                                            </Link>
                                        ) : (
                                            <span className="text-[#888888]">Unallocated</span>
                                        )}
                                    </td>
                                    <td className="py-3 px-4 text-right text-[#666666]">{a.quantity}</td>
                                    <td className="py-3 px-4 text-right text-[#666666]">{formatCurrency(a.unit_price)}</td>
                                    <td className="py-3 px-4 text-right font-bold text-[#161616]">{formatCurrency(a.line_total)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Supplier Settlements (Payments Made) */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 sm:p-6 shadow-sm mb-6">
                <h2 className="text-base font-bold text-[#161616] mb-4">Supplier Payment Settlements</h2>
                {expense.settlements.length === 0 ? (
                    <div className="py-6 text-center text-sm text-[#888888]">
                        No payment settlements recorded yet.
                    </div>
                ) : (
                    <div
                        tabIndex={0}
                        aria-label="Supplier payment settlements table"
                        className="overflow-x-auto focus:outline-none focus:ring-2 focus:ring-[#161616]/20 rounded-xl"
                    >
                        <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                            <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-semibold tracking-wider">
                                <tr>
                                    <th className="py-3 px-4 text-left">Payment Date</th>
                                    <th className="py-3 px-4 text-left">Method</th>
                                    <th className="py-3 px-4 text-left">Reference</th>
                                    <th className="py-3 px-4 text-left">Recorded By</th>
                                    <th className="py-3 px-4 text-right">Settled Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E5E5]">
                                {expense.settlements.map((s) => (
                                    <tr key={s.id} className="hover:bg-[#F9F9F9] transition-colors">
                                        <td className="py-3 px-4 text-[#161616] font-medium whitespace-nowrap">{s.payment_date}</td>
                                        <td className="py-3 px-4 text-[#666666]">{s.method}</td>
                                        <td className="py-3 px-4 text-[#666666]">{s.reference || '—'}</td>
                                        <td className="py-3 px-4 text-[#888888] text-xs">{s.creator?.name ?? 'System'}</td>
                                        <td className="py-3 px-4 text-right font-bold text-emerald-700 whitespace-nowrap tabular-nums">{formatCurrency(s.amount)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Attached Documents */}
            {expense.documents.length > 0 && (
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm">
                    <h2 className="text-base font-bold text-[#161616] mb-3">Attached Receipt / Bill Proof</h2>
                    <div className="flex flex-wrap gap-4">
                        {expense.documents.map((doc) => (
                            <a
                                key={doc.id}
                                href={`/storage/${doc.file_path}`}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center space-x-2 px-3 py-2 rounded-xl border border-[#D1D1D1] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-sm text-[#161616] font-semibold transition shadow-xs"
                            >
                                <span>📄 {doc.file_name}</span>
                                <span className="text-xs text-[#888888]">({Math.round(doc.file_size / 1024)} KB)</span>
                            </a>
                        ))}
                    </div>
                </div>
            )}

            {/* Void Modal */}
            {showVoidModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center overflow-y-auto z-50 p-3 sm:p-4">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl max-w-md w-full max-h-[calc(100dvh-2rem)] overflow-y-auto my-auto p-5 sm:p-6 shadow-2xl text-[#161616]">
                        <h3 className="text-lg font-bold text-[#161616] mb-2">Void Expense Voucher</h3>
                        <p className="text-xs text-[#666666] mb-4">
                            Voiding reverses the incurred cost effect from project budgets while preserving the audit record.
                        </p>
                        <form onSubmit={handleVoid} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Mandatory Reason for Voiding *</label>
                                <textarea
                                    rows={3}
                                    value={voidForm.data.void_reason}
                                    onChange={(e) => voidForm.setData('void_reason', e.target.value)}
                                    placeholder="State why this expense is being voided..."
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-base sm:text-sm focus:ring-[#161616] focus:border-[#161616]"
                                    required
                                ></textarea>
                            </div>
                            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowVoidModal(false)}
                                    className="min-h-[44px] sm:min-h-0 px-4 py-2 rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] text-sm font-semibold text-[#161616] hover:bg-[#F5F5F5] transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={voidForm.processing}
                                    className="min-h-[44px] sm:min-h-0 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md transition"
                                >
                                    Confirm Void
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Settle Modal */}
            {showSettleModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center overflow-y-auto z-50 p-3 sm:p-4">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl max-w-md w-full max-h-[calc(100dvh-2rem)] overflow-y-auto my-auto p-5 sm:p-6 shadow-2xl text-[#161616]">
                        <h3 className="text-lg font-bold text-[#161616] mb-2">Record Supplier Settlement</h3>
                        <p className="text-xs text-[#666666] mb-4">
                            Disburse payment against this bill. Settling settles liability; it does NOT create a new project cost.
                        </p>
                        <form onSubmit={handleSettle} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Payment Date</label>
                                <input
                                    type="date"
                                    value={settleForm.data.payment_date}
                                    onChange={(e) => settleForm.setData('payment_date', e.target.value)}
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-base sm:text-sm focus:ring-[#161616] focus:border-[#161616]"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Amount (£) *</label>
                                <input
                                    type="number"
                                    inputMode="decimal"
                                    step="0.01"
                                    max={expense.outstanding_balance}
                                    value={settleForm.data.amount}
                                    onChange={(e) => settleForm.setData('amount', e.target.value)}
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-base sm:text-sm font-bold focus:ring-[#161616] focus:border-[#161616]"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Payment Method</label>
                                <select
                                    value={settleForm.data.method}
                                    onChange={(e) => settleForm.setData('method', e.target.value)}
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-base sm:text-sm focus:ring-[#161616] focus:border-[#161616]"
                                >
                                    <option value="Cash">Cash</option>
                                    <option value="Bank Transfer">Bank Transfer</option>
                                    <option value="Cheque">Cheque</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Reference #</label>
                                <input
                                    type="text"
                                    placeholder="Cheque # or transfer ref"
                                    value={settleForm.data.reference}
                                    onChange={(e) => settleForm.setData('reference', e.target.value)}
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-base sm:text-sm focus:ring-[#161616] focus:border-[#161616]"
                                />
                            </div>
                            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowSettleModal(false)}
                                    className="min-h-[44px] sm:min-h-0 px-4 py-2 rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] text-sm font-semibold text-[#161616] hover:bg-[#F5F5F5] transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={settleForm.processing}
                                    className="min-h-[44px] sm:min-h-0 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] px-4 py-2 rounded-xl text-sm font-bold shadow-md shadow-[#DF0A14]/20 transition"
                                >
                                    Record Payment
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
