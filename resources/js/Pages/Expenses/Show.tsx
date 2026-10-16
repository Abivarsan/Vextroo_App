import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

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
            category: { id: number; name: string };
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
        payment_date: new Date().toISOString().split('T')[0],
        amount: expense.outstanding_balance > 0 ? String(expense.outstanding_balance) : '',
        method: 'Cash',
        reference: '',
        notes: '',
    });

    const formatCurrency = (val: number) => {
        return 'LKR ' + Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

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

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <span className="font-mono text-sm px-2.5 py-1 rounded bg-[#DF0A14]/15 text-[#DF0A14] border border-[#DF0A14]/30 font-bold">
                            {expense.expense_code}
                        </span>
                        <h1 className="text-xl font-bold text-[#FFFFFF]">
                            Vendor Bill: {expense.vendor?.name ?? expense.vendor_name_adhoc ?? 'Ad-hoc'}
                        </h1>
                        <span className={`text-xs px-2.5 py-0.5 rounded font-bold border ${
                            expense.state === 'Posted' ? 'bg-emerald-950/70 text-emerald-400 border-emerald-700/60' :
                            expense.state === 'Voided' ? 'bg-red-950/70 text-[#FF4D4D] border-red-800' :
                            'bg-[#282828] text-[#E0E0E0] border-[#3E3E3E]'
                        }`}>
                            {expense.state}
                        </span>
                        <span className={`text-xs px-2.5 py-0.5 rounded font-bold border ${
                            expense.payment_status === 'Paid' ? 'bg-emerald-950/70 text-emerald-400 border-emerald-700/60' :
                            expense.payment_status === 'Partially Paid' ? 'bg-amber-950/70 text-amber-400 border-amber-700/60' :
                            'bg-[#282828] text-[#E0E0E0] border-[#3E3E3E]'
                        }`}>
                            {expense.payment_status}
                        </span>
                    </div>

                    <div className="flex items-center space-x-2">
                        {expense.state === 'Draft' && (
                            <button
                                onClick={handlePost}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2 rounded-lg shadow-sm transition"
                            >
                                Post to Costs
                            </button>
                        )}
                        {expense.state === 'Posted' && (
                            <button
                                onClick={() => setShowVoidModal(true)}
                                className="bg-red-700 hover:bg-red-800 text-white text-xs font-bold px-3 py-2 rounded-lg shadow-sm transition"
                            >
                                Void Expense
                            </button>
                        )}
                        {expense.state === 'Posted' && expense.outstanding_balance > 0 && (
                            <button
                                onClick={() => setShowSettleModal(true)}
                                className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs font-bold px-3 py-2 rounded-lg shadow-md transition"
                            >
                                Record Payment Settlement
                            </button>
                        )}
                        <Link
                            href={route('expenses.index')}
                            className="text-xs font-semibold text-[#E0E0E0] hover:text-[#FFFFFF] ml-2 transition"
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
                <div className="bg-red-950/40 border border-red-800 p-4 rounded-xl mb-6 text-red-300 text-sm">
                    <strong>Transaction Voided:</strong> {expense.void_reason} (Voided on {expense.voided_at} by {expense.voided_by_name ?? 'System'}).
                    Cost impact has been reversed while preserving historical audit trail.
                </div>
            )}

            {/* Top Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-[#1E1E1E] p-4 rounded-xl border border-[#2E2E2E] shadow-sm">
                    <div className="text-xs text-[#E0E0E0] font-bold uppercase tracking-wider">Total Incurred</div>
                    <div className="text-xl font-extrabold text-[#FFFFFF] mt-1">{formatCurrency(expense.total_amount)}</div>
                    <div className="text-xs text-[#8A8A8A] mt-1">Tax: {formatCurrency(expense.tax_amount)}</div>
                </div>
                <div className="bg-[#1E1E1E] p-4 rounded-xl border border-[#2E2E2E] shadow-sm">
                    <div className="text-xs text-[#E0E0E0] font-bold uppercase tracking-wider">Settled Payments</div>
                    <div className="text-xl font-extrabold text-emerald-400 mt-1">{formatCurrency(expense.settled_amount)}</div>
                    <div className="text-xs text-[#8A8A8A] mt-1">{expense.settlements.length} payment records</div>
                </div>
                <div className="bg-[#1E1E1E] p-4 rounded-xl border border-[#2E2E2E] shadow-sm">
                    <div className="text-xs text-[#E0E0E0] font-bold uppercase tracking-wider">Payable Balance</div>
                    <div className="text-xl font-extrabold text-amber-400 mt-1">{formatCurrency(expense.outstanding_balance)}</div>
                    <div className="text-xs text-[#8A8A8A] mt-1">Due to vendor</div>
                </div>
                <div className="bg-[#1E1E1E] p-4 rounded-xl border border-[#2E2E2E] shadow-sm">
                    <div className="text-xs text-[#E0E0E0] font-bold uppercase tracking-wider">Voucher Metadata</div>
                    <div className="text-xs text-[#FFFFFF] mt-1">Date: {expense.expense_date}</div>
                    <div className="text-xs text-[#E0E0E0]">Invoice #: {expense.invoice_no || '—'}</div>
                </div>
            </div>

            {/* Line Items Table */}
            <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl p-6 shadow-sm mb-6">
                <h2 className="text-base font-bold text-[#FFFFFF] mb-4">Cost Line Allocations</h2>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#2E2E2E] text-sm">
                        <thead className="bg-[#242424] text-[#E0E0E0] uppercase text-xs font-semibold tracking-wider">
                            <tr>
                                <th className="py-3 px-4 text-left">Description</th>
                                <th className="py-3 px-4 text-left">Category</th>
                                <th className="py-3 px-4 text-left">Allocated Target</th>
                                <th className="py-3 px-4 text-right">Quantity</th>
                                <th className="py-3 px-4 text-right">Unit Price</th>
                                <th className="py-3 px-4 text-right">Line Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#282828]">
                            {expense.allocations.map((a) => (
                                <tr key={a.id} className="hover:bg-[#242424]/60 transition-colors">
                                    <td className="py-3 px-4 font-medium text-[#FFFFFF]">{a.description || '—'}</td>
                                    <td className="py-3 px-4 text-[#E0E0E0]">{a.category.name}</td>
                                    <td className="py-3 px-4">
                                        {a.is_overhead ? (
                                            <span className="text-xs font-bold px-2 py-0.5 rounded bg-purple-950/70 text-purple-400 border border-purple-700/60">
                                                Company Overhead
                                            </span>
                                        ) : a.project ? (
                                            <Link href={route('projects.show', a.project.id)} className="text-[#DF0A14] font-semibold hover:underline">
                                                {a.project.project_code} - {a.project.title}
                                            </Link>
                                        ) : (
                                            <span className="text-[#8A8A8A]">Unallocated</span>
                                        )}
                                    </td>
                                    <td className="py-3 px-4 text-right text-[#E0E0E0]">{a.quantity}</td>
                                    <td className="py-3 px-4 text-right text-[#E0E0E0]">{formatCurrency(a.unit_price)}</td>
                                    <td className="py-3 px-4 text-right font-bold text-[#FFFFFF]">{formatCurrency(a.line_total)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Supplier Settlements (Payments Made) */}
            <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl p-6 shadow-sm mb-6">
                <h2 className="text-base font-bold text-[#FFFFFF] mb-4">Supplier Payment Settlements</h2>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#2E2E2E] text-sm">
                        <thead className="bg-[#242424] text-[#E0E0E0] uppercase text-xs font-semibold tracking-wider">
                            <tr>
                                <th className="py-3 px-4 text-left">Payment Date</th>
                                <th className="py-3 px-4 text-left">Method</th>
                                <th className="py-3 px-4 text-left">Reference</th>
                                <th className="py-3 px-4 text-left">Recorded By</th>
                                <th className="py-3 px-4 text-right">Settled Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#282828]">
                            {expense.settlements.map((s) => (
                                <tr key={s.id} className="hover:bg-[#242424]/60 transition-colors">
                                    <td className="py-3 px-4 text-[#FFFFFF] font-medium">{s.payment_date}</td>
                                    <td className="py-3 px-4 text-[#E0E0E0]">{s.method}</td>
                                    <td className="py-3 px-4 text-[#E0E0E0]">{s.reference || '—'}</td>
                                    <td className="py-3 px-4 text-[#8A8A8A] text-xs">{s.creator?.name ?? 'System'}</td>
                                    <td className="py-3 px-4 text-right font-bold text-emerald-400">{formatCurrency(s.amount)}</td>
                                </tr>
                            ))}
                            {expense.settlements.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="py-4 text-center text-[#8A8A8A]">No payment settlements recorded yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Attached Documents */}
            {expense.documents.length > 0 && (
                <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl p-6 shadow-sm">
                    <h2 className="text-base font-bold text-[#FFFFFF] mb-3">Attached Receipt / Bill Proof</h2>
                    <div className="flex flex-wrap gap-4">
                        {expense.documents.map((doc) => (
                            <a
                                key={doc.id}
                                href={`/storage/${doc.file_path}`}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center space-x-2 px-3 py-2 rounded-lg border border-[#3E3E3E] bg-[#242424] hover:bg-[#2E2E2E] text-sm text-[#DF0A14] font-semibold transition"
                            >
                                <span>📄 {doc.file_name}</span>
                                <span className="text-xs text-[#8A8A8A]">({Math.round(doc.file_size / 1024)} KB)</span>
                            </a>
                        ))}
                    </div>
                </div>
            )}

            {/* Void Modal */}
            {showVoidModal && (
                <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-2xl max-w-md w-full p-6 shadow-2xl text-[#FFFFFF]">
                        <h3 className="text-lg font-bold text-[#FFFFFF] mb-2">Void Expense Voucher</h3>
                        <p className="text-xs text-[#E0E0E0] mb-4">
                            Voiding reverses the incurred cost effect from project budgets while preserving the audit record.
                        </p>
                        <form onSubmit={handleVoid} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#E0E0E0] mb-1 tracking-wider">Mandatory Reason for Voiding *</label>
                                <textarea
                                    rows={3}
                                    value={voidForm.data.void_reason}
                                    onChange={(e) => voidForm.setData('void_reason', e.target.value)}
                                    placeholder="State why this expense is being voided..."
                                    className="w-full bg-[#1F1F1F] border border-[#383838] text-[#FFFFFF] placeholder:text-neutral-500 rounded-lg text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    required
                                ></textarea>
                            </div>
                            <div className="flex justify-end space-x-2">
                                <button
                                    type="button"
                                    onClick={() => setShowVoidModal(false)}
                                    className="px-4 py-2 rounded-lg border border-[#3E3E3E] bg-[#242424] text-sm font-semibold text-[#E0E0E0] hover:bg-[#2E2E2E] hover:text-[#FFFFFF] transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={voidForm.processing}
                                    className="bg-red-700 hover:bg-red-800 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-md transition"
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
                <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-2xl max-w-md w-full p-6 shadow-2xl text-[#FFFFFF]">
                        <h3 className="text-lg font-bold text-[#FFFFFF] mb-2">Record Supplier Settlement</h3>
                        <p className="text-xs text-[#E0E0E0] mb-4">
                            Disburse payment against this bill. Settling settles liability; it does NOT create a new project cost.
                        </p>
                        <form onSubmit={handleSettle} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#E0E0E0] mb-1 tracking-wider">Payment Date</label>
                                <input
                                    type="date"
                                    value={settleForm.data.payment_date}
                                    onChange={(e) => settleForm.setData('payment_date', e.target.value)}
                                    className="w-full bg-[#1F1F1F] border border-[#383838] text-[#FFFFFF] rounded-lg text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#E0E0E0] mb-1 tracking-wider">Amount (LKR) *</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    max={expense.outstanding_balance}
                                    value={settleForm.data.amount}
                                    onChange={(e) => settleForm.setData('amount', e.target.value)}
                                    className="w-full bg-[#1F1F1F] border border-[#383838] text-[#FFFFFF] rounded-lg text-sm font-bold focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#E0E0E0] mb-1 tracking-wider">Payment Method</label>
                                <select
                                    value={settleForm.data.method}
                                    onChange={(e) => settleForm.setData('method', e.target.value)}
                                    className="w-full bg-[#1F1F1F] border border-[#383838] text-[#FFFFFF] rounded-lg text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                >
                                    <option value="Cash">Cash</option>
                                    <option value="Bank Transfer">Bank Transfer</option>
                                    <option value="Cheque">Cheque</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#E0E0E0] mb-1 tracking-wider">Reference #</label>
                                <input
                                    type="text"
                                    placeholder="Cheque # or transfer ref"
                                    value={settleForm.data.reference}
                                    onChange={(e) => settleForm.setData('reference', e.target.value)}
                                    className="w-full bg-[#1F1F1F] border border-[#383838] text-[#FFFFFF] placeholder:text-neutral-500 rounded-lg text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                />
                            </div>
                            <div className="flex justify-end space-x-2">
                                <button
                                    type="button"
                                    onClick={() => setShowSettleModal(false)}
                                    className="px-4 py-2 rounded-lg border border-[#3E3E3E] bg-[#242424] text-sm font-semibold text-[#E0E0E0] hover:bg-[#2E2E2E] hover:text-[#FFFFFF] transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={settleForm.processing}
                                    className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] px-4 py-2 rounded-lg text-sm font-bold shadow-md transition"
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
