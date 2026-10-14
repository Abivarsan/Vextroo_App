import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface ExpenseItem {
    id: number;
    expense_code: string;
    expense_date: string;
    vendor_name: string;
    state: string;
    total_amount: number;
    settled_amount: number;
    outstanding_balance: number;
    payment_status: string;
    allocations_count: number;
}

interface Props {
    expenses: {
        data: ExpenseItem[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        total: number;
    };
    projects: Array<{ id: number; title: string; project_code: string }>;
    vendors: Array<{ id: number; name: string }>;
    filters: {
        state?: string;
        vendor_id?: string;
        project_id?: string;
        search?: string;
    };
}

export default function Index({ expenses, projects, vendors, filters }: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [state, setState] = useState(filters.state || '');
    const [vendorId, setVendorId] = useState(filters.vendor_id || '');
    const [projectId, setProjectId] = useState(filters.project_id || '');

    const handleFilter = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(route('expenses.index'), {
            search: search || undefined,
            state: state || undefined,
            vendor_id: vendorId || undefined,
            project_id: projectId || undefined,
        }, { preserveState: true });
    };

    const formatCurrency = (val: number) => {
        return 'LKR ' + Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Expenses Register</h1>
                        <p className="text-sm text-slate-500">Record purchases, project cost allocations, and vendor settlements.</p>
                    </div>
                    <Link
                        href={route('expenses.create')}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm"
                    >
                        + Log New Expense
                    </Link>
                </div>
            }
        >
            <Head title="Expense Register" />

            {/* Filter Bar */}
            <form onSubmit={handleFilter} className="bg-white p-4 rounded-xl border border-slate-200 mb-6 shadow-sm flex flex-wrap gap-4 items-center">
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search code, invoice #, vendor..."
                    className="rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500 flex-1 min-w-[200px]"
                />

                <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500"
                >
                    <option value="">All States</option>
                    <option value="Draft">Draft</option>
                    <option value="Posted">Posted</option>
                    <option value="Voided">Voided</option>
                </select>

                <select
                    value={vendorId}
                    onChange={(e) => setVendorId(e.target.value)}
                    className="rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500"
                >
                    <option value="">All Vendors</option>
                    {vendors.map((v) => (
                        <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                </select>

                <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500"
                >
                    <option value="">All Projects</option>
                    {projects.map((p) => (
                        <option key={p.id} value={p.id}>{p.project_code} - {p.title}</option>
                    ))}
                </select>

                <button
                    type="submit"
                    className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-slate-900"
                >
                    Filter
                </button>
            </form>

            {/* Expense Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">Code</th>
                                <th className="px-4 py-3 text-left">Date</th>
                                <th className="px-4 py-3 text-left">Vendor</th>
                                <th className="px-4 py-3 text-right">Total Amount</th>
                                <th className="px-4 py-3 text-right">Settled</th>
                                <th className="px-4 py-3 text-right">Balance Due</th>
                                <th className="px-4 py-3 text-center">Posting State</th>
                                <th className="px-4 py-3 text-center">Payment Status</th>
                                <th className="px-4 py-3 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {expenses.data.map((e) => (
                                <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-4 py-3 font-semibold text-blue-600">
                                        <Link href={route('expenses.show', e.id)}>{e.expense_code}</Link>
                                    </td>
                                    <td className="px-4 py-3 text-slate-600">{e.expense_date}</td>
                                    <td className="px-4 py-3 font-medium text-slate-900 truncate max-w-xs">{e.vendor_name}</td>
                                    <td className="px-4 py-3 text-right font-bold text-slate-900">{formatCurrency(e.total_amount)}</td>
                                    <td className="px-4 py-3 text-right text-slate-700">{formatCurrency(e.settled_amount)}</td>
                                    <td className="px-4 py-3 text-right font-medium text-amber-700">{formatCurrency(e.outstanding_balance)}</td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`px-2 py-0.5 text-xs rounded border font-semibold ${
                                            e.state === 'Posted' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                            e.state === 'Voided' ? 'bg-red-50 text-red-700 border-red-200' :
                                            'bg-slate-100 text-slate-700 border-slate-200'
                                        }`}>
                                            {e.state}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`px-2 py-0.5 text-xs rounded font-semibold ${
                                            e.payment_status === 'Paid' ? 'bg-emerald-50 text-emerald-700' :
                                            e.payment_status === 'Partially Paid' ? 'bg-amber-50 text-amber-700' :
                                            'bg-slate-100 text-slate-700'
                                        }`}>
                                            {e.payment_status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <Link
                                            href={route('expenses.show', e.id)}
                                            className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                                        >
                                            View Details &rarr;
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {expenses.data.length === 0 && (
                                <tr>
                                    <td colSpan={9} className="py-8 text-center text-slate-400">
                                        No expenses recorded matching the filter criteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {expenses.links && expenses.links.length > 3 && (
                    <div className="p-4 border-t border-slate-200 flex justify-center space-x-1">
                        {expenses.links.map((link, idx) => (
                            <Link
                                key={idx}
                                href={link.url || '#'}
                                className={`px-3 py-1 text-sm rounded ${
                                    link.active ? 'bg-blue-600 text-white font-bold' : 'text-slate-600 hover:bg-slate-100'
                                } ${!link.url ? 'opacity-40 cursor-not-allowed' : ''}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
