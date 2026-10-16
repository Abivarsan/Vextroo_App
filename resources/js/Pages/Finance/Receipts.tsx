import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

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
        receipt_date: new Date().toISOString().split('T')[0],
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

    const formatCurrency = (val: number) => {
        return 'LKR ' + Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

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
                        <div className="flex items-center space-x-2 text-xs text-[#8A8A8A] mb-1">
                            <Link href={route('finance.invoices')} className="hover:text-[#FFFFFF] transition-colors">Client Finance</Link>
                            <span>/</span>
                            <span className="text-[#E0E0E0]">Client Receipts</span>
                        </div>
                        <h1 className="text-xl font-bold text-[#FFFFFF] tracking-tight">Client Cash & Bank Receipts</h1>
                        <p className="text-sm text-[#E0E0E0]">Record customer settlements against invoices or unallocated project advances.</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Link
                            href={route('finance.invoices')}
                            className="bg-[#242424] hover:bg-[#2E2E2E] text-[#FFFFFF] text-sm font-semibold px-4 py-2 rounded-lg border border-[#383838] transition-colors"
                        >
                            &larr; View Invoices
                        </Link>
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-sm font-bold px-4 py-2 rounded-lg shadow-sm transition-colors"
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
                <div className="bg-[#1E1E1E] p-5 rounded-xl border border-[#2E2E2E] shadow-sm">
                    <div className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Posted Collections (Page)</div>
                    <div className="text-2xl font-bold text-emerald-400 mt-2">{formatCurrency(totalCollected)}</div>
                    <div className="text-xs text-[#8A8A8A] mt-1">Confirmed bank & cash inflows</div>
                </div>
                <div className="bg-[#1E1E1E] p-5 rounded-xl border border-[#2E2E2E] shadow-sm">
                    <div className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Total Receipts (Page)</div>
                    <div className="text-2xl font-bold text-[#FFFFFF] mt-2">{receipts.data.length} Transactions</div>
                    <div className="text-xs text-[#8A8A8A] mt-1">{receipts.total} historical vouchers</div>
                </div>
                <div className="bg-[#1E1E1E] p-5 rounded-xl border border-[#2E2E2E] shadow-sm">
                    <div className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Projects Receiving Funds</div>
                    <div className="text-2xl font-bold text-[#FFFFFF] mt-2">{projects.length} Active Projects</div>
                    <div className="text-xs text-[#8A8A8A] mt-1">Ready for payment allocation</div>
                </div>
            </div>

            {/* Receipts Table */}
            <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-[#2E2E2E] bg-[#242424] flex justify-between items-center">
                    <h2 className="font-bold text-[#FFFFFF]">Client Payments Journal</h2>
                    <span className="text-xs text-[#8A8A8A]">Immutable ledger (Reversible only via Void)</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#282828] text-sm">
                        <thead className="bg-[#242424] text-[#E0E0E0] uppercase text-xs font-semibold">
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
                        <tbody className="divide-y divide-[#282828]">
                            {receipts.data.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-8 text-center text-[#8A8A8A]">
                                        No client receipts recorded yet. Click "+ Record Client Payment" to add one.
                                    </td>
                                </tr>
                            ) : (
                                receipts.data.map((r) => (
                                    <tr key={r.id} className="hover:bg-[#242424]/60 transition-colors">
                                        <td className="px-4 py-3 font-semibold text-[#FFFFFF] whitespace-nowrap">
                                            {r.receipt_date}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-[#FFFFFF]">{r.project_title}</div>
                                            <div className="text-xs font-mono text-[#8A8A8A]">{r.project_code}</div>
                                        </td>
                                        <td className="px-4 py-3 text-[#E0E0E0] whitespace-nowrap">{r.client_name || '—'}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            {r.invoice_number ? (
                                                <span className="font-mono text-xs px-2 py-1 bg-[#242424] rounded text-[#FFFFFF] font-bold border border-[#383838]">
                                                    {r.invoice_number}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-[#8A8A8A] italic">Unallocated Advance</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right font-bold text-emerald-400 whitespace-nowrap">
                                            {formatCurrency(r.amount)}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="capitalize text-[#FFFFFF] font-medium">
                                                {r.method.replace('_', ' ')}
                                            </div>
                                            {r.reference && (
                                                <div className="text-xs text-[#8A8A8A] font-mono">Ref: {r.reference}</div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center whitespace-nowrap">
                                            <span
                                                className={`px-2.5 py-0.5 text-xs rounded-full font-bold uppercase tracking-wider border ${
                                                    r.state === 'posted'
                                                        ? 'bg-emerald-950/70 text-emerald-400 border-emerald-700/60'
                                                        : 'bg-red-950/70 text-[#FF4D4D] border border-red-800 line-through'
                                                }`}
                                            >
                                                {r.state}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center whitespace-nowrap">
                                            {r.state === 'posted' ? (
                                                <button
                                                    onClick={() => setVoidingReceiptId(r.id)}
                                                    className="text-xs text-[#FF4D4D] hover:text-red-400 font-semibold transition-colors"
                                                >
                                                    Void Receipt
                                                </button>
                                            ) : (
                                                <span className="text-xs text-[#8A8A8A]">Voided</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {receipts.links && receipts.links.length > 3 && (
                    <div className="p-4 border-t border-[#2E2E2E] flex justify-center space-x-1">
                        {receipts.links.map((link, idx) => (
                            <Link
                                key={idx}
                                href={link.url || '#'}
                                className={`px-3 py-1 text-sm rounded ${
                                    link.active
                                        ? 'bg-[#DF0A14] text-[#FFFFFF] font-bold'
                                        : link.url
                                        ? 'bg-[#242424] text-[#E0E0E0] hover:bg-[#2E2E2E] border border-[#383838]'
                                        : 'text-[#8A8A8A] pointer-events-none'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Modal: Record Client Receipt */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
                    <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl shadow-2xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2E2E2E]">
                            <h3 className="text-lg font-bold text-[#FFFFFF]">Record Client Payment Receipt</h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-[#8A8A8A] hover:text-[#FFFFFF] text-xl font-bold transition-colors"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                    Project *
                                </label>
                                <select
                                    value={data.project_id}
                                    onChange={(e) => {
                                        setData('project_id', e.target.value);
                                        setData('invoice_id', '');
                                    }}
                                    className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    required
                                >
                                    <option value="" className="bg-[#1E1E1E] text-[#8A8A8A]">-- Choose Project --</option>
                                    {projects.map((p) => (
                                        <option key={p.id} value={p.id} className="bg-[#1E1E1E] text-[#FFFFFF]">
                                            {p.title} ({p.project_code})
                                        </option>
                                    ))}
                                </select>
                                {errors.project_id && <p className="text-xs text-[#FF4D4D] mt-1">{errors.project_id}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                    Apply to Client Invoice (Optional)
                                </label>
                                <select
                                    value={data.invoice_id}
                                    onChange={(e) => setData('invoice_id', e.target.value)}
                                    className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                >
                                    <option value="" className="bg-[#1E1E1E] text-[#8A8A8A]">-- None (Direct / Unallocated Project Advance) --</option>
                                    {availableInvoices.map((inv) => (
                                         <option key={inv.id} value={inv.id} className="bg-[#1E1E1E] text-[#FFFFFF]">
                                             {inv.invoice_number} — {formatCurrency(Number(inv.amount))} ({inv.status})
                                         </option>
                                    ))}
                                </select>
                                {errors.invoice_id && <p className="text-xs text-[#FF4D4D] mt-1">{errors.invoice_id}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                        Receipt Date *
                                    </label>
                                    <input
                                        type="date"
                                        value={data.receipt_date}
                                        onChange={(e) => setData('receipt_date', e.target.value)}
                                        className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                        required
                                    />
                                    {errors.receipt_date && <p className="text-xs text-[#FF4D4D] mt-1">{errors.receipt_date}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                        Amount Received (LKR) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        placeholder="e.g. 250000.00"
                                        className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] placeholder:text-neutral-500 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                        required
                                    />
                                    {errors.amount && <p className="text-xs text-[#FF4D4D] mt-1">{errors.amount}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                        Payment Method *
                                    </label>
                                    <select
                                        value={data.method}
                                        onChange={(e) => setData('method', e.target.value)}
                                        className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                        required
                                    >
                                        <option value="Bank Transfer" className="bg-[#1E1E1E] text-[#FFFFFF]">Bank Transfer (SLIPS/CEFT)</option>
                                        <option value="Cheque" className="bg-[#1E1E1E] text-[#FFFFFF]">Cheque</option>
                                        <option value="Cash" className="bg-[#1E1E1E] text-[#FFFFFF]">Cash</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                        Tx / Cheque Reference
                                    </label>
                                    <input
                                        type="text"
                                        value={data.reference}
                                        onChange={(e) => setData('reference', e.target.value)}
                                        placeholder="e.g. TRF-99210 or CHQ-00123"
                                        className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] placeholder:text-neutral-500 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    />
                                    {errors.reference && <p className="text-xs text-[#FF4D4D] mt-1">{errors.reference}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                    Notes
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="e.g. Settled in full against milestone certificate #1."
                                    className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] placeholder:text-neutral-500 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                />
                                {errors.notes && <p className="text-xs text-[#FF4D4D] mt-1">{errors.notes}</p>}
                            </div>

                            <div className="flex justify-end space-x-3 pt-3 border-t border-[#2E2E2E]">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border border-[#383838] text-[#E0E0E0] rounded-lg text-sm font-semibold hover:bg-[#242424] transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-sm font-bold shadow-sm transition-colors disabled:opacity-50"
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
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
                    <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl shadow-2xl w-full max-w-md p-6">
                        <h3 className="text-lg font-bold text-[#FFFFFF] mb-2">Void Client Receipt</h3>
                        <p className="text-xs text-[#E0E0E0] mb-4">
                            Per FRS audit regulations, posted receipts cannot be deleted. Voiding will reverse invoice payment credits and log an immutable audit event.
                        </p>

                        <form onSubmit={handleVoid} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                    Reason for Voiding *
                                </label>
                                <textarea
                                    rows={3}
                                    value={voidForm.data.void_reason}
                                    onChange={(e) => voidForm.setData('void_reason', e.target.value)}
                                    placeholder="e.g. Cheque bounced / Payment credited to wrong client."
                                    className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] placeholder:text-neutral-500 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    required
                                />
                                {voidForm.errors.void_reason && (
                                    <p className="text-xs text-[#FF4D4D] mt-1">{voidForm.errors.void_reason}</p>
                                )}
                            </div>

                            <div className="flex justify-end space-x-3 pt-3 border-t border-[#2E2E2E]">
                                <button
                                    type="button"
                                    onClick={() => setVoidingReceiptId(null)}
                                    className="px-4 py-2 border border-[#383838] text-[#E0E0E0] rounded-lg text-sm font-semibold hover:bg-[#242424] transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={voidForm.processing}
                                    className="px-5 py-2 bg-[#DF0A14] hover:bg-[#B80810] text-white rounded-lg text-sm font-bold shadow-sm transition-colors disabled:opacity-50"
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
