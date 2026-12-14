import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { formatCurrency } from '@/utils/formatters';
import { Receipt, Plus, Search, SlidersHorizontal, ArrowRight, Building2, CreditCard } from 'lucide-react';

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
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-xl sm:text-2xl font-black text-[#161616] tracking-tight">Expenses Register</h1>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFFFFF] text-[#161616] border border-[#D1D1D1] shadow-sm">
                                {expenses.total} Vouchers
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#666666] mt-1">Record purchases, project cost allocations, and vendor settlements.</p>
                    </div>
                    <Link
                        href={route('expenses.create')}
                        className="inline-flex items-center gap-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-[#DF0A14]/20 transition-all transform active:scale-95"
                    >
                        <Plus className="w-4 h-4" />
                        Log New Expense
                    </Link>
                </div>
            }
        >
            <Head title="Expense Register" />

            <div className="space-y-6 animate-fade-in">
                {/* Search & Filter Toolbar */}
                <form
                    onSubmit={handleFilter}
                    className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#D1D1D1] shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center"
                >
                    <div className="relative flex-1">
                        <Search className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search code, invoice #, vendor..."
                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] pl-10 pr-4 py-2.5 text-[#161616] placeholder:text-[#888888] rounded-xl text-base sm:text-sm focus:ring-1 focus:ring-[#161616] focus:border-[#161616] transition"
                        />
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap gap-3">
                        <select
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                            className="bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-base sm:text-sm py-2.5 px-3 focus:ring-1 focus:ring-[#161616] focus:border-[#161616] flex-1 sm:flex-initial"
                        >
                            <option value="">All States</option>
                            <option value="Draft">Draft</option>
                            <option value="Posted">Posted</option>
                            <option value="Voided">Voided</option>
                        </select>

                        <select
                            value={vendorId}
                            onChange={(e) => setVendorId(e.target.value)}
                            className="bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-base sm:text-sm py-2.5 px-3 focus:ring-1 focus:ring-[#161616] focus:border-[#161616] flex-1 sm:flex-initial sm:max-w-[180px]"
                        >
                            <option value="">All Vendors</option>
                            {vendors.map((v) => (
                                <option key={v.id} value={v.id}>{v.name}</option>
                            ))}
                        </select>

                        <select
                            value={projectId}
                            onChange={(e) => setProjectId(e.target.value)}
                            className="bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-base sm:text-sm py-2.5 px-3 focus:ring-1 focus:ring-[#161616] focus:border-[#161616] flex-1 sm:flex-initial sm:max-w-[180px]"
                        >
                            <option value="">All Projects</option>
                            {projects.map((p) => (
                                <option key={p.id} value={p.id}>{p.project_code} - {p.title}</option>
                            ))}
                        </select>

                        <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-1.5 bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm transition active:scale-95"
                        >
                            <SlidersHorizontal className="w-4 h-4 text-[#666666]" />
                            Apply
                        </button>
                    </div>
                </form>

                {/* Mobile View: High-density interactive cards for screens < 768px */}
                <div className="md:hidden space-y-4">
                    {expenses.data.map((e) => (
                        <div
                            key={e.id}
                            className="rounded-2xl bg-[#FFFFFF] p-4 border border-[#D1D1D1] shadow-sm card-interactive space-y-3"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] font-bold">
                                        {e.expense_code}
                                    </span>
                                    <h3 className="font-bold text-base text-[#161616] mt-1.5">
                                        {e.vendor_name}
                                    </h3>
                                    <div className="text-xs text-[#666666] mt-0.5">{e.expense_date}</div>
                                </div>
                                <div className="flex flex-col items-end gap-1.5">
                                    <span className={`px-2 py-0.5 text-xs rounded-full font-bold border ${getStateBadge(e.state)}`}>
                                        {e.state}
                                    </span>
                                    <span className={`px-2 py-0.5 text-xs rounded-full font-semibold border ${getPaymentBadge(e.payment_status)}`}>
                                        {e.payment_status}
                                    </span>
                                </div>
                            </div>

                            {/* Financial breakdown */}
                            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5E5E5] text-xs">
                                <div>
                                    <span className="text-[#666666] uppercase font-bold text-[10px]">Total Amount</span>
                                    <div className="font-extrabold text-[#161616] text-sm mt-0.5 truncate">
                                        {formatCurrency(e.total_amount)}
                                    </div>
                                </div>
                                <div>
                                    <span className="text-[#666666] uppercase font-bold text-[10px]">Outstanding Balance</span>
                                    <div className="font-extrabold text-amber-700 text-sm mt-0.5 truncate">
                                        {formatCurrency(e.outstanding_balance)}
                                    </div>
                                </div>
                            </div>

                            <Link
                                href={route('expenses.show', e.id)}
                                className="w-full inline-flex items-center justify-center gap-2 bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs font-bold py-2.5 rounded-xl transition active:scale-98 shadow-sm"
                            >
                                <span>Inspect Voucher</span>
                                <ArrowRight className="w-3.5 h-3.5 text-[#161616]" />
                            </Link>
                        </div>
                    ))}

                    {expenses.data.length === 0 && (
                        <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-8 text-center text-[#888888] shadow-sm">
                            No expenses recorded matching the filter criteria.
                        </div>
                    )}
                </div>

                {/* Desktop & Tablet Table (>= 768px) */}
                <div className="hidden md:block bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                            <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-bold tracking-wider">
                                <tr>
                                    <th className="px-5 py-3.5 text-left">Code</th>
                                    <th className="px-5 py-3.5 text-left">Date</th>
                                    <th className="px-5 py-3.5 text-left">Vendor</th>
                                    <th className="px-5 py-3.5 text-right">Total Amount</th>
                                    <th className="px-5 py-3.5 text-right">Settled</th>
                                    <th className="px-5 py-3.5 text-right">Balance Due</th>
                                    <th className="px-5 py-3.5 text-center">Posting State</th>
                                    <th className="px-5 py-3.5 text-center">Payment Status</th>
                                    <th className="px-5 py-3.5 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E5E5]">
                                {expenses.data.map((e) => (
                                    <tr key={e.id} className="hover:bg-[#F9F9F9] transition-colors group">
                                        <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#161616]">
                                            <Link href={route('expenses.show', e.id)} className="hover:underline">
                                                {e.expense_code}
                                            </Link>
                                        </td>
                                        <td className="px-5 py-3.5 text-[#666666]">{e.expense_date}</td>
                                        <td className="px-5 py-3.5 font-bold text-[#161616] truncate max-w-xs">{e.vendor_name}</td>
                                        <td className="px-5 py-3.5 text-right font-extrabold text-[#161616] tabular-nums">
                                            {formatCurrency(e.total_amount)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right text-[#555555] tabular-nums">
                                            {formatCurrency(e.settled_amount)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-extrabold text-amber-700 tabular-nums">
                                            {formatCurrency(e.outstanding_balance)}
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <span className={`px-2.5 py-0.5 text-xs rounded-full font-bold border ${getStateBadge(e.state)}`}>
                                                {e.state}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <span className={`px-2.5 py-0.5 text-xs rounded-full font-semibold border ${getPaymentBadge(e.payment_status)}`}>
                                                {e.payment_status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <Link
                                                href={route('expenses.show', e.id)}
                                                className="inline-flex items-center gap-1 text-xs font-bold text-[#161616] hover:text-black transition-colors px-2.5 py-1 rounded-lg hover:bg-[#EBEBEB]"
                                            >
                                                <span>View</span>
                                                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {expenses.data.length === 0 && (
                                    <tr>
                                        <td colSpan={9} className="py-12 text-center text-[#888888]">
                                            No expenses recorded matching the filter criteria.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {expenses.links && expenses.links.length > 3 && (
                        <div className="p-4 border-t border-[#D1D1D1] flex justify-center space-x-1.5 bg-[#F9F9F9]">
                            {expenses.links.map((link, idx) => (
                                <Link
                                    key={idx}
                                    href={link.url || '#'}
                                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                                        link.active
                                            ? 'bg-[#161616] text-[#FFFFFF] shadow-sm'
                                            : 'text-[#161616] hover:bg-[#E5E5E5] border border-[#D1D1D1]'
                                    } ${!link.url ? 'opacity-30 cursor-not-allowed pointer-events-none' : ''}`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
