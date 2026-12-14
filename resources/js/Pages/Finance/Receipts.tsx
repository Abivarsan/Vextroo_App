import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { formatCurrency, getLondonTodayDate } from '@/utils/formatters';

interface ReceiptItem {
    id: number;
    receipt_date: string;
    project_code: string;
    project_title: string;
    client_name: string | null;
    invoice_number: string | null;
    amount: number;
    method: string;
    reference: string | null;
    state: string;
    notes: string | null;
    creator_name: string | null;
}

interface InvoiceOption {
    id: number;
    invoice_number: string;
    amount: string | number;
    status: string;
}

interface ProjectOption {
    id: number;
    title: string;
    project_code: string;
    invoices?: InvoiceOption[];
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    receipts: {
        data: ReceiptItem[];
        links: PaginationLink[];
        total: number;
    };
    projects: ProjectOption[];
}

export default function Receipts({ receipts, projects }: Props) {
    const [showModal, setShowModal] = useState(false);
    const [voidingReceiptId, setVoidingReceiptId] = useState<number | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        project_id: projects[0]?.id ? String(projects[0].id) : '',
        invoice_id: '',
        receipt_date: getLondonTodayDate(),
        amount: '',
        method: 'Bank Transfer',
        reference: '',
        notes: '',
    });

    const voidForm = useForm({
        void_reason: '',
    });

    const selectedProject = projects.find((p) => String(p.id) === String(data.project_id));
    const availableInvoices = selectedProject?.invoices || [];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('finance.receipts.store'), {
            onSuccess: () => {
                reset();
                setShowModal(false);
            },
        });
    };

    const handleVoid = (e: React.FormEvent) => {
        e.preventDefault();
        if (!voidingReceiptId) return;
        voidForm.post(route('finance.receipts.void', voidingReceiptId), {
            onSuccess: () => {
                setVoidingReceiptId(null);
                voidForm.reset();
            },
        });
    };

    const totalCollected = receipts.data
        .filter((r) => r.state === 'posted')
        .reduce((sum, r) => sum + r.amount, 0);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <div className="flex items-center space-x-2 text-xs text-[#666666] mb-1">
                            <Link href={route('finance.invoices')} className="hover:text-[#161616] transition-colors">Client Finance</Link>
                            <span>/</span>
                            <span className="text-[#161616]">Client Receipts</span>
                        </div>
                        <h1 className="text-xl sm:text-2xl font-black text-[#161616] tracking-tight">Client Cash &amp; Bank Receipts</h1>
                        <p className="text-xs sm:text-sm text-[#666666] mt-1">Record customer settlements against invoices or unallocated project advances.</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Link
                            href={route('finance.invoices')}
                            className="bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl border border-[#D1D1D1] shadow-sm transition-colors"
                        >
                            &larr; View Invoices
                        </Link>
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-[#DF0A14]/20 transition-colors"
                        >
                            + Record Client Payment
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Client Receipts" />

            {/* Quick KPI Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-[#FFFFFF] p-5 rounded-2xl border border-emerald-200 shadow-sm bg-emerald-50/40">
                    <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Posted Collections (Page)</div>
                    <div className="text-2xl font-black text-emerald-700 mt-2">{formatCurrency(totalCollected)}</div>
                    <div className="text-xs text-[#888888] mt-1">Confirmed bank &amp; cash inflows</div>
                </div>
                <div className="bg-[#FFFFFF] p-5 rounded-2xl border border-[#D1D1D1] shadow-sm">
                    <div className="text-xs font-semibold text-[#666666] uppercase tracking-wider">Total Receipts (Page)</div>
                    <div className="text-2xl font-black text-[#161616] mt-2">{receipts.data.length} Transactions</div>
                    <div className="text-xs text-[#888888] mt-1">{receipts.total} historical vouchers</div>
                </div>
                <div className="bg-[#FFFFFF] p-5 rounded-2xl border border-[#D1D1D1] shadow-sm">
                    <div className="text-xs font-semibold text-[#666666] uppercase tracking-wider">Projects Receiving Funds</div>
                    <div className="text-2xl font-black text-[#161616] mt-2">{projects.length} Active Projects</div>
                    <div className="text-xs text-[#888888] mt-1">Ready for payment allocation</div>
                </div>
            </div>

            {/* Receipts Table */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-[#D1D1D1] bg-[#F5F5F5] flex justify-between items-center">
                    <h2 className="font-bold text-[#161616]">Client Payments Journal</h2>
                    <span className="text-xs text-[#666666]">Immutable ledger (Reversible only via Void)</span>
                </div>

                {receipts.data.length === 0 ? (
                    <div className="px-4 py-10 text-center text-sm text-[#666666]">
                        No client receipts recorded yet. Click &quot;+ Record Client Payment&quot; to add one.
                    </div>
                ) : (
                <div
                    tabIndex={0}
                    aria-label="Client payments journal table"
                    className="overflow-x-auto focus:outline-none focus:ring-2 focus:ring-[#161616]/20"
                >
                    <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                        <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">Date</th>
                                <th className="px-4 py-3 text-left">Project</th>
                                <th className="px-4 py-3 text-left">Client</th>
                                <th className="px-4 py-3 text-left">Invoice Ref</th>
                                <th className="px-4 py-3 text-right">Amount Received</th>
                                <th className="px-4 py-3 text-left">Payment Channel</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E5]">
                            {receipts.data.map((r) => (
                                    <tr key={r.id} className="hover:bg-[#F9F9F9] transition-colors">
                                        <td className="px-4 py-3 font-semibold text-[#161616] whitespace-nowrap">
                                            {r.receipt_date}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-[#161616]">{r.project_title}</div>
                                            <div className="text-xs font-mono text-[#666666]">{r.project_code}</div>
                                        </td>
                                        <td className="px-4 py-3 text-[#161616] whitespace-nowrap">{r.client_name || '—'}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            {r.invoice_number ? (
                                                <span className="font-mono text-xs px-2 py-1 bg-[#F5F5F5] rounded text-[#161616] font-bold border border-[#D1D1D1]">
                                                    {r.invoice_number}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-[#888888] italic">Unallocated Advance</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right font-bold text-emerald-700 whitespace-nowrap">
                                            {formatCurrency(r.amount)}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="capitalize text-[#161616] font-medium">
                                                {r.method.replace('_', ' ')}
                                            </div>
                                            {r.reference && (
                                                <div className="text-xs text-[#666666] font-mono">Ref: {r.reference}</div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center whitespace-nowrap">
                                            <span
                                                className={`px-2.5 py-0.5 text-xs rounded-full font-bold uppercase tracking-wider border ${
                                                    r.state === 'posted'
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                        : 'bg-red-50 text-[#DF0A14] border-red-200 line-through'
                                                }`}
                                            >
                                                {r.state}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center whitespace-nowrap">
                                            {r.state === 'posted' ? (
                                                <button
                                                    onClick={() => setVoidingReceiptId(r.id)}
                                                    className="text-xs text-[#DF0A14] hover:text-[#B80810] font-semibold transition-colors"
                                                >
                                                    Void Receipt
                                                </button>
                                            ) : (
                                                <span className="text-xs text-[#888888]">Voided</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>
                )}

                {/* Pagination */}
                {receipts.links && receipts.links.length > 3 && (
                    <div className="p-4 border-t border-[#D1D1D1] flex justify-center space-x-1 bg-[#F9F9F9]">
                        {receipts.links.map((link, idx) => (
                            <Link
                                key={idx}
                                href={link.url || '#'}
                                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                                    link.active
                                        ? 'bg-[#161616] text-[#FFFFFF] shadow-sm'
                                        : link.url
                                        ? 'bg-[#FFFFFF] text-[#161616] hover:bg-[#E5E5E5] border border-[#D1D1D1]'
                                        : 'text-[#888888] pointer-events-none'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Modal: Record Client Receipt */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl shadow-2xl w-full max-w-lg p-6 text-[#161616]">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#E5E5E5]">
                            <h3 className="text-lg font-bold text-[#161616]">Record Client Payment Receipt</h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-[#666666] hover:text-[#161616] text-xl font-bold transition-colors"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Project *
                                </label>
                                <select
                                    value={data.project_id}
                                    onChange={(e) => {
                                        setData('project_id', e.target.value);
                                        setData('invoice_id', '');
                                    }}
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                    required
                                >
                                    <option value="" className="text-[#888888]">-- Choose Project --</option>
                                    {projects.map((p) => (
                                        <option key={p.id} value={p.id} className="text-[#161616]">
                                            {p.title} ({p.project_code})
                                        </option>
                                    ))}
                                </select>
                                {errors.project_id && <p className="text-xs text-[#DF0A14] mt-1">{errors.project_id}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Apply to Client Invoice (Optional)
                                </label>
                                <select
                                    value={data.invoice_id}
                                    onChange={(e) => setData('invoice_id', e.target.value)}
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                >
                                    <option value="" className="text-[#888888]">-- None (Direct / Unallocated Project Advance) --</option>
                                    {availableInvoices.map((inv) => (
                                         <option key={inv.id} value={inv.id} className="text-[#161616]">
                                             {inv.invoice_number} — {formatCurrency(Number(inv.amount))} ({inv.status})
                                         </option>
                                    ))}
                                </select>
                                {errors.invoice_id && <p className="text-xs text-[#DF0A14] mt-1">{errors.invoice_id}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Receipt Date *
                                    </label>
                                    <input
                                        type="date"
                                        value={data.receipt_date}
                                        onChange={(e) => setData('receipt_date', e.target.value)}
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    />
                                    {errors.receipt_date && <p className="text-xs text-[#DF0A14] mt-1">{errors.receipt_date}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Amount Received (£) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        placeholder="e.g. 2500.00"
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    />
                                    {errors.amount && <p className="text-xs text-[#DF0A14] mt-1">{errors.amount}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Payment Method *
                                    </label>
                                    <select
                                        value={data.method}
                                        onChange={(e) => setData('method', e.target.value)}
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    >
                                        <option value="Bank Transfer">Bank Transfer (SLIPS/CEFT)</option>
                                        <option value="Cheque">Cheque</option>
                                        <option value="Cash">Cash</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Tx / Cheque Reference
                                    </label>
                                    <input
                                        type="text"
                                        value={data.reference}
                                        onChange={(e) => setData('reference', e.target.value)}
                                        placeholder="e.g. TRF-99210 or CHQ-00123"
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                    />
                                    {errors.reference && <p className="text-xs text-[#DF0A14] mt-1">{errors.reference}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Notes
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="e.g. Settled in full against milestone certificate #1."
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                />
                                {errors.notes && <p className="text-xs text-[#DF0A14] mt-1">{errors.notes}</p>}
                            </div>

                            <div className="flex justify-end space-x-3 pt-3 border-t border-[#E5E5E5]">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-semibold hover:bg-[#F5F5F5] transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-md shadow-emerald-600/20 transition-colors disabled:opacity-50"
                                >
                                    {processing ? 'Recording...' : 'Record Payment Receipt'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Void Receipt */}
            {voidingReceiptId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl shadow-2xl w-full max-w-md p-6 text-[#161616]">
                        <h3 className="text-lg font-bold text-[#161616] mb-2">Void Client Receipt</h3>
                        <p className="text-xs text-[#666666] mb-4">
                            Per FRS audit regulations, posted receipts cannot be deleted. Voiding will reverse invoice payment credits and log an immutable audit event.
                        </p>

                        <form onSubmit={handleVoid} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Reason for Voiding *
                                </label>
                                <textarea
                                    rows={3}
                                    value={voidForm.data.void_reason}
                                    onChange={(e) => voidForm.setData('void_reason', e.target.value)}
                                    placeholder="e.g. Cheque bounced / Payment credited to wrong client."
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                    required
                                />
                                {voidForm.errors.void_reason && (
                                    <p className="text-xs text-[#DF0A14] mt-1">{voidForm.errors.void_reason}</p>
                                )}
                            </div>

                            <div className="flex justify-end space-x-3 pt-3 border-t border-[#E5E5E5]">
                                <button
                                    type="button"
                                    onClick={() => setVoidingReceiptId(null)}
                                    className="px-4 py-2 border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-semibold hover:bg-[#F5F5F5] transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={voidForm.processing}
                                    className="px-5 py-2 bg-[#DF0A14] hover:bg-[#B80810] text-white rounded-xl text-sm font-bold shadow-md shadow-[#DF0A14]/20 transition-colors disabled:opacity-50"
                                >
                                    {voidForm.processing ? 'Voiding...' : 'Confirm Void'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
