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
                        <div className="flex items-center space-x-2 text-xs text-slate-500 mb-1">
                            <span className="font-medium text-slate-700">Client Finance</span>
                            <span>/</span>
                            <span>Progress Billing Invoices</span>
                        </div>
                        <h1 className="text-xl font-bold text-slate-900">Client Invoices Register</h1>
                        <p className="text-sm text-slate-500">Track client billings, payment milestones, and real-time accounts receivable balances.</p>
                    </div>
                    <div className="flex space-x-2">
                        <Link
                            href={route('finance.receipts')}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold px-4 py-2 rounded-lg"
                        >
                            View Client Receipts &rarr;
                        </Link>
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm"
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
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Invoiced (Page)</div>
                    <div className="text-2xl font-bold text-slate-900 mt-2">{formatCurrency(totalBilled)}</div>
                    <div className="text-xs text-slate-400 mt-1">{invoices.total} invoices recorded</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-emerald-200 bg-emerald-50/20 shadow-sm">
                    <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Receipts Collected (Page)</div>
                    <div className="text-2xl font-bold text-emerald-600 mt-2">{formatCurrency(totalCollected)}</div>
                    <div className="text-xs text-emerald-700/70 mt-1">Confirmed client payments</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-rose-200 bg-rose-50/20 shadow-sm">
                    <div className="text-xs font-semibold text-rose-700 uppercase tracking-wider">Outstanding Receivables (Page)</div>
                    <div className="text-2xl font-bold text-rose-600 mt-2">{formatCurrency(totalReceivable)}</div>
                    <div className="text-xs text-rose-700/70 mt-1">Unpaid billing balance</div>
                </div>
            </div>

            {/* Invoices List Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                    <h2 className="font-bold text-slate-900">Invoices List</h2>
                    <span className="text-xs text-slate-500">FRS R08 Billing Statement</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold">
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
                        <tbody className="divide-y divide-slate-100">
                            {invoices.data.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                                        No client invoices recorded. Click "+ Raise Progress Invoice" to add one.
                                    </td>
                                </tr>
                            ) : (
                                invoices.data.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-4 py-3 font-mono font-bold text-blue-600 whitespace-nowrap">
                                            {inv.invoice_number}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-slate-900">{inv.project_title}</div>
                                            <div className="text-xs text-slate-500">
                                                <span className="font-mono text-slate-400">{inv.project_code}</span> &bull; {inv.client_name || 'Direct'}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{inv.issue_date}</td>
                                        <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{inv.due_date || '—'}</td>
                                        <td className="px-4 py-3 text-right font-bold text-slate-900 whitespace-nowrap">
                                            {formatCurrency(inv.amount)}
                                        </td>
                                        <td className="px-4 py-3 text-right text-emerald-600 font-semibold whitespace-nowrap">
                                            {formatCurrency(inv.paid_amount)}
                                        </td>
                                        <td className="px-4 py-3 text-right font-bold whitespace-nowrap">
                                            <span className={inv.balance_due > 0 ? 'text-rose-600' : 'text-slate-400'}>
                                                {formatCurrency(inv.balance_due)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center whitespace-nowrap">
                                            <span
                                                className={`px-2.5 py-0.5 text-xs rounded-full font-bold uppercase tracking-wider ${
                                                    inv.status === 'Paid'
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        : inv.status === 'Partially Paid'
                                                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                                        : inv.status === 'Overdue'
                                                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                                        : 'bg-amber-50 text-amber-700 border border-amber-200'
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
                    <div className="p-4 border-t border-slate-200 flex justify-center space-x-1">
                        {invoices.links.map((link, idx) => (
                            <Link
                                key={idx}
                                href={link.url || '#'}
                                className={`px-3 py-1 text-sm rounded ${
                                    link.active
                                        ? 'bg-blue-600 text-white font-bold'
                                        : link.url
                                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                        : 'text-slate-300 pointer-events-none'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Modal: Create Client Invoice */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-200">
                            <h3 className="text-lg font-bold text-slate-900">Raise Progress Billing Invoice</h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Project *
                                </label>
                                <select
                                    value={data.project_id}
                                    onChange={(e) => setData('project_id', e.target.value)}
                                    className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                    required
                                >
                                    <option value="">-- Select project --</option>
                                    {projects.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.title} ({p.project_code})
                                        </option>
                                    ))}
                                </select>
                                {errors.project_id && <p className="text-xs text-rose-500 mt-1">{errors.project_id}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Invoice Number *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.invoice_number}
                                        onChange={(e) => setData('invoice_number', e.target.value)}
                                        placeholder="INV-00001"
                                        className="w-full font-mono border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    />
                                    {errors.invoice_number && <p className="text-xs text-rose-500 mt-1">{errors.invoice_number}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Billing Amount (LKR) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        placeholder="e.g. 500000.00"
                                        className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    />
                                    {errors.amount && <p className="text-xs text-rose-500 mt-1">{errors.amount}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Issue Date *
                                    </label>
                                    <input
                                        type="date"
                                        value={data.issue_date}
                                        onChange={(e) => setData('issue_date', e.target.value)}
                                        className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    />
                                    {errors.issue_date && <p className="text-xs text-rose-500 mt-1">{errors.issue_date}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Due Date
                                    </label>
                                    <input
                                        type="date"
                                        value={data.due_date}
                                        onChange={(e) => setData('due_date', e.target.value)}
                                        className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                    />
                                    {errors.due_date && <p className="text-xs text-rose-500 mt-1">{errors.due_date}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Notes & Payment Terms
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="e.g. Milestone 2 Foundation completion certified billing."
                                    className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                />
                                {errors.notes && <p className="text-xs text-rose-500 mt-1">{errors.notes}</p>}
                            </div>

                            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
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
