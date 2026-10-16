import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

interface InvoiceItem {
    id: number;
    invoice_number: string;
    project_code: string;
    project_title: string;
    client_name: string | null;
    issue_date: string;
    due_date: string | null;
    amount: number;
    paid_amount: number;
    balance_due: number;
    status: string;
    notes: string | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    invoices: {
        data: InvoiceItem[];
        links: PaginationLink[];
        total: number;
    };
    projects: Array<{
        id: number;
        title: string;
        project_code: string;
    }>;
    suggestedNumber: string;
}

export default function Invoices({ invoices, projects, suggestedNumber }: Props) {
    const [showModal, setShowModal] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        project_id: projects[0]?.id ? String(projects[0].id) : '',
        invoice_number: suggestedNumber || '',
        issue_date: new Date().toISOString().split('T')[0],
        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        amount: '',
        notes: '',
    });

    const formatCurrency = (val: number) => {
        return 'LKR ' + Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('finance.invoices.store'), {
            onSuccess: () => {
                reset();
                setShowModal(false);
            },
        });
    };

    const totalBilled = invoices.data.reduce((sum, inv) => sum + inv.amount, 0);
    const totalCollected = invoices.data.reduce((sum, inv) => sum + inv.paid_amount, 0);
    const totalReceivable = invoices.data.reduce((sum, inv) => sum + inv.balance_due, 0);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <div className="flex items-center space-x-2 text-xs text-[#8A8A8A] mb-1">
                            <span className="font-medium text-[#E0E0E0]">Client Finance</span>
                            <span>/</span>
                            <span>Progress Billing Invoices</span>
                        </div>
                        <h1 className="text-xl font-bold text-[#FFFFFF] tracking-tight">Client Invoices Register</h1>
                        <p className="text-sm text-[#E0E0E0]">Track client billings, payment milestones, and real-time accounts receivable balances.</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Link
                            href={route('finance.receipts')}
                            className="bg-[#242424] hover:bg-[#2E2E2E] text-[#FFFFFF] text-sm font-semibold px-4 py-2 rounded-lg border border-[#383838] transition-colors"
                        >
                            View Client Receipts &rarr;
                        </Link>
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-sm font-bold px-4 py-2 rounded-lg shadow-sm transition-colors"
                        >
                            + Raise Progress Invoice
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Client Invoices" />

            {/* Financial Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-[#1E1E1E] p-5 rounded-xl border border-[#2E2E2E] shadow-sm">
                    <div className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Total Invoiced (Page)</div>
                    <div className="text-2xl font-bold text-[#FFFFFF] mt-2">{formatCurrency(totalBilled)}</div>
                    <div className="text-xs text-[#8A8A8A] mt-1">{invoices.total} invoices recorded</div>
                </div>
                <div className="bg-[#1E1E1E] p-5 rounded-xl border border-emerald-900/60 shadow-sm">
                    <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Receipts Collected (Page)</div>
                    <div className="text-2xl font-bold text-emerald-400 mt-2">{formatCurrency(totalCollected)}</div>
                    <div className="text-xs text-[#8A8A8A] mt-1">Confirmed client payments</div>
                </div>
                <div className="bg-[#1E1E1E] p-5 rounded-xl border border-red-900/60 shadow-sm">
                    <div className="text-xs font-semibold text-[#FF4D4D] uppercase tracking-wider">Outstanding Receivables (Page)</div>
                    <div className="text-2xl font-bold text-[#FF4D4D] mt-2">{formatCurrency(totalReceivable)}</div>
                    <div className="text-xs text-[#8A8A8A] mt-1">Unpaid billing balance</div>
                </div>
            </div>

            {/* Invoices List Table */}
            <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-[#2E2E2E] bg-[#242424] flex justify-between items-center">
                    <h2 className="font-bold text-[#FFFFFF]">Invoices List</h2>
                    <span className="text-xs text-[#8A8A8A]">FRS R08 Billing Statement</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#282828] text-sm">
                        <thead className="bg-[#242424] text-[#E0E0E0] uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">Invoice No</th>
                                <th className="px-4 py-3 text-left">Project & Client</th>
                                <th className="px-4 py-3 text-left">Issue Date</th>
                                <th className="px-4 py-3 text-left">Due Date</th>
                                <th className="px-4 py-3 text-right">Invoiced (LKR)</th>
                                <th className="px-4 py-3 text-right">Paid (LKR)</th>
                                <th className="px-4 py-3 text-right">Balance Due (LKR)</th>
                                <th className="px-4 py-3 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#282828]">
                            {invoices.data.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-8 text-center text-[#8A8A8A]">
                                        No client invoices recorded. Click "+ Raise Progress Invoice" to add one.
                                    </td>
                                </tr>
                            ) : (
                                invoices.data.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-[#242424]/60 transition-colors">
                                        <td className="px-4 py-3 font-mono font-bold text-[#DF0A14] whitespace-nowrap">
                                            {inv.invoice_number}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-[#FFFFFF]">{inv.project_title}</div>
                                            <div className="text-xs text-[#8A8A8A]">
                                                <span className="font-mono text-[#E0E0E0]">{inv.project_code}</span> &bull; {inv.client_name || 'Direct'}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-[#E0E0E0] whitespace-nowrap">{inv.issue_date}</td>
                                        <td className="px-4 py-3 text-[#8A8A8A] whitespace-nowrap">{inv.due_date || '—'}</td>
                                        <td className="px-4 py-3 text-right font-bold text-[#FFFFFF] whitespace-nowrap">
                                            {formatCurrency(inv.amount)}
                                        </td>
                                        <td className="px-4 py-3 text-right text-emerald-400 font-semibold whitespace-nowrap">
                                            {formatCurrency(inv.paid_amount)}
                                        </td>
                                        <td className="px-4 py-3 text-right font-bold whitespace-nowrap">
                                            <span className={inv.balance_due > 0 ? 'text-[#FF4D4D]' : 'text-[#8A8A8A]'}>
                                                {formatCurrency(inv.balance_due)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center whitespace-nowrap">
                                            <span
                                                className={`px-2.5 py-0.5 text-xs rounded-full font-bold uppercase tracking-wider border ${
                                                    inv.status === 'Paid'
                                                        ? 'bg-emerald-950/70 text-emerald-400 border-emerald-700/60'
                                                        : inv.status === 'Partially Paid'
                                                        ? 'bg-blue-950/70 text-blue-400 border-blue-700/60'
                                                        : inv.status === 'Overdue'
                                                        ? 'bg-red-950/70 text-[#FF4D4D] border border-red-800'
                                                        : 'bg-amber-950/70 text-amber-400 border border-amber-700/60'
                                                }`}
                                            >
                                                {inv.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {invoices.links && invoices.links.length > 3 && (
                    <div className="p-4 border-t border-[#2E2E2E] flex justify-center space-x-1">
                        {invoices.links.map((link, idx) => (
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

            {/* Modal: Create Client Invoice */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
                    <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl shadow-2xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2E2E2E]">
                            <h3 className="text-lg font-bold text-[#FFFFFF]">Raise Progress Billing Invoice</h3>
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
                                    onChange={(e) => setData('project_id', e.target.value)}
                                    className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    required
                                >
                                    <option value="" className="bg-[#1E1E1E] text-[#8A8A8A]">-- Select project --</option>
                                    {projects.map((p) => (
                                        <option key={p.id} value={p.id} className="bg-[#1E1E1E] text-[#FFFFFF]">
                                            {p.title} ({p.project_code})
                                        </option>
                                    ))}
                                </select>
                                {errors.project_id && <p className="text-xs text-[#FF4D4D] mt-1">{errors.project_id}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                        Invoice Number *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.invoice_number}
                                        onChange={(e) => setData('invoice_number', e.target.value)}
                                        placeholder="INV-00001"
                                        className="w-full font-mono bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] placeholder:text-neutral-500 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                        required
                                    />
                                    {errors.invoice_number && <p className="text-xs text-[#FF4D4D] mt-1">{errors.invoice_number}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                        Billing Amount (LKR) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        placeholder="e.g. 500000.00"
                                        className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] placeholder:text-neutral-500 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                        required
                                    />
                                    {errors.amount && <p className="text-xs text-[#FF4D4D] mt-1">{errors.amount}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                        Issue Date *
                                    </label>
                                    <input
                                        type="date"
                                        value={data.issue_date}
                                        onChange={(e) => setData('issue_date', e.target.value)}
                                        className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                        required
                                    />
                                    {errors.issue_date && <p className="text-xs text-[#FF4D4D] mt-1">{errors.issue_date}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                        Due Date
                                    </label>
                                    <input
                                        type="date"
                                        value={data.due_date}
                                        onChange={(e) => setData('due_date', e.target.value)}
                                        className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    />
                                    {errors.due_date && <p className="text-xs text-[#FF4D4D] mt-1">{errors.due_date}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                    Notes & Payment Terms
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="e.g. Milestone 2 Foundation completion certified billing."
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
                                    className="px-5 py-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] rounded-lg text-sm font-bold shadow-sm transition-colors disabled:opacity-50"
                                >
                                    {processing ? 'Saving...' : 'Issue Invoice'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
