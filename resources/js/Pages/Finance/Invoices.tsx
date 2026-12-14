import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { formatCurrency, getLondonTodayDate, getLondonOffsetDate } from '@/utils/formatters';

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
        issue_date: getLondonTodayDate(),
        due_date: getLondonOffsetDate(30),
        amount: '',
        notes: '',
    });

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
                        <div className="flex items-center space-x-2 text-xs text-[#666666] mb-1">
                            <span className="font-medium text-[#161616]">Client Finance</span>
                            <span>/</span>
                            <span>Progress Billing Invoices</span>
                        </div>
                        <h1 className="text-xl sm:text-2xl font-black text-[#161616] tracking-tight">Client Invoices Register</h1>
                        <p className="text-xs sm:text-sm text-[#666666] mt-1">Track client billings, payment milestones, and real-time accounts receivable balances.</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Link
                            href={route('finance.receipts')}
                            className="bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl border border-[#D1D1D1] shadow-sm transition-colors"
                        >
                            View Client Receipts &rarr;
                        </Link>
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-[#DF0A14]/20 transition-colors"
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
                <div className="bg-[#FFFFFF] p-5 rounded-2xl border border-[#D1D1D1] shadow-sm">
                    <div className="text-xs font-semibold text-[#666666] uppercase tracking-wider">Total Invoiced (Page)</div>
                    <div className="text-2xl font-black text-[#161616] mt-2">{formatCurrency(totalBilled)}</div>
                    <div className="text-xs text-[#888888] mt-1">{invoices.total} invoices recorded</div>
                </div>
                <div className="bg-[#FFFFFF] p-5 rounded-2xl border border-emerald-200 shadow-sm bg-emerald-50/40">
                    <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Receipts Collected (Page)</div>
                    <div className="text-2xl font-black text-emerald-700 mt-2">{formatCurrency(totalCollected)}</div>
                    <div className="text-xs text-[#888888] mt-1">Confirmed client payments</div>
                </div>
                <div className="bg-[#FFFFFF] p-5 rounded-2xl border border-red-200 shadow-sm bg-red-50/40">
                    <div className="text-xs font-semibold text-[#DF0A14] uppercase tracking-wider">Outstanding Receivables (Page)</div>
                    <div className="text-2xl font-black text-[#DF0A14] mt-2">{formatCurrency(totalReceivable)}</div>
                    <div className="text-xs text-[#888888] mt-1">Unpaid billing balance</div>
                </div>
            </div>

            {/* Invoices List Table */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-[#D1D1D1] bg-[#F5F5F5] flex justify-between items-center">
                    <h2 className="font-bold text-[#161616]">Invoices List</h2>
                    <span className="text-xs text-[#666666]">FRS R08 Billing Statement</span>
                </div>

                {invoices.data.length === 0 ? (
                    <div className="px-4 py-10 text-center text-sm text-[#666666]">
                        No client invoices recorded. Click &quot;+ Raise Progress Invoice&quot; to add one.
                    </div>
                ) : (
                <div
                    tabIndex={0}
                    aria-label="Client invoices table"
                    className="overflow-x-auto focus:outline-none focus:ring-2 focus:ring-[#161616]/20"
                >
                    <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                        <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">Invoice No</th>
                                <th className="px-4 py-3 text-left">Project &amp; Client</th>
                                <th className="px-4 py-3 text-left">Issue Date</th>
                                <th className="px-4 py-3 text-left">Due Date</th>
                                <th className="px-4 py-3 text-right">Invoiced (£)</th>
                                <th className="px-4 py-3 text-right">Paid (£)</th>
                                <th className="px-4 py-3 text-right">Balance Due (£)</th>
                                <th className="px-4 py-3 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E5]">
                            {invoices.data.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-[#F9F9F9] transition-colors">
                                        <td className="px-4 py-3 font-mono font-bold text-[#161616] whitespace-nowrap">
                                            {inv.invoice_number}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-[#161616]">{inv.project_title}</div>
                                            <div className="text-xs text-[#666666]">
                                                <span className="font-mono text-[#161616]">{inv.project_code}</span> &bull; {inv.client_name || 'Direct'}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-[#666666] whitespace-nowrap">{inv.issue_date}</td>
                                        <td className="px-4 py-3 text-[#888888] whitespace-nowrap">{inv.due_date || '—'}</td>
                                        <td className="px-4 py-3 text-right font-bold text-[#161616] whitespace-nowrap">
                                            {formatCurrency(inv.amount)}
                                        </td>
                                        <td className="px-4 py-3 text-right text-emerald-700 font-semibold whitespace-nowrap">
                                            {formatCurrency(inv.paid_amount)}
                                        </td>
                                        <td className="px-4 py-3 text-right font-bold whitespace-nowrap">
                                            <span className={inv.balance_due > 0 ? 'text-[#DF0A14]' : 'text-[#888888]'}>
                                                {formatCurrency(inv.balance_due)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center whitespace-nowrap">
                                            <span
                                                className={`px-2.5 py-0.5 text-xs rounded-full font-bold uppercase tracking-wider border ${
                                                    inv.status === 'Paid'
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                        : inv.status === 'Partially Paid'
                                                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                                                        : inv.status === 'Overdue'
                                                        ? 'bg-red-50 text-[#DF0A14] border-red-200'
                                                        : 'bg-amber-50 text-amber-700 border-amber-200'
                                                }`}
                                            >
                                                {inv.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>
                )}

                {/* Pagination */}
                {invoices.links && invoices.links.length > 3 && (
                    <div className="p-4 border-t border-[#D1D1D1] flex justify-center space-x-1 bg-[#F9F9F9]">
                        {invoices.links.map((link, idx) => (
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

            {/* Modal: Create Client Invoice */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto bg-black/50 backdrop-blur-xs p-3 sm:p-4">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl shadow-2xl w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto my-auto p-5 sm:p-6 text-[#161616]">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#E5E5E5]">
                            <h3 className="text-lg font-bold text-[#161616]">Raise Progress Billing Invoice</h3>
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
                                    onChange={(e) => setData('project_id', e.target.value)}
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                    required
                                >
                                    <option value="" className="text-[#888888]">-- Select project --</option>
                                    {projects.map((p) => (
                                        <option key={p.id} value={p.id} className="text-[#161616]">
                                            {p.title} ({p.project_code})
                                        </option>
                                    ))}
                                </select>
                                {errors.project_id && <p className="text-xs text-[#DF0A14] mt-1">{errors.project_id}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Invoice Number *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.invoice_number}
                                        onChange={(e) => setData('invoice_number', e.target.value)}
                                        placeholder="INV-00001"
                                        className="w-full font-mono bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    />
                                    {errors.invoice_number && <p className="text-xs text-[#DF0A14] mt-1">{errors.invoice_number}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Billing Amount (£) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        placeholder="e.g. 5000.00"
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    />
                                    {errors.amount && <p className="text-xs text-[#DF0A14] mt-1">{errors.amount}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Issue Date *
                                    </label>
                                    <input
                                        type="date"
                                        value={data.issue_date}
                                        onChange={(e) => setData('issue_date', e.target.value)}
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    />
                                    {errors.issue_date && <p className="text-xs text-[#DF0A14] mt-1">{errors.issue_date}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Due Date
                                    </label>
                                    <input
                                        type="date"
                                        value={data.due_date}
                                        onChange={(e) => setData('due_date', e.target.value)}
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                    />
                                    {errors.due_date && <p className="text-xs text-[#DF0A14] mt-1">{errors.due_date}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Notes &amp; Payment Terms
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="e.g. Milestone 2 Foundation completion certified billing."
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
                                    className="px-5 py-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] rounded-xl text-sm font-bold shadow-md shadow-[#DF0A14]/20 transition-colors disabled:opacity-50"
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
