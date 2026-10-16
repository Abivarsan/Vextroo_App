import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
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

    const formatCurrency = (val: number) => {
        return 'LKR ' + Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-xl sm:text-2xl font-black text-[#FFFFFF] tracking-tight">Expenses Register</h1>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#242424] text-[#E0E0E0] border border-[#383838]">
                                {expenses.total} Vouchers
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#8A8A8A] mt-1">Record purchases, project cost allocations, and vendor settlements.</p>
                    </div>
                    <Link
                        href={route('expenses.create')}
                        className="inline-flex items-center gap-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-[#DF0A14]/20 transition-all transform active:scale-95"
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
                    className="bg-gradient-to-r from-[#202020] to-[#181818] p-4 rounded-2xl border border-[#2E2E2E] shadow-lg flex flex-col md:flex-row gap-3 items-stretch md:items-center"
                >
                    <div className="relative flex-1">
                        <Search className="w-4 h-4 text-[#8A8A8A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search code, invoice #, vendor..."
                            className="w-full bg-[#161616] border border-[#383838] pl-10 pr-4 py-2.5 text-[#FFFFFF] placeholder:text-neutral-500 rounded-xl text-sm focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] transition"
                        />
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap gap-3">
                        <select
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                            className="bg-[#161616] border border-[#383838] text-[#FFFFFF] rounded-xl text-sm py-2.5 px-3 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] flex-1 sm:flex-initial"
                        >
                            <option value="">All States</option>
                            <option value="Draft">Draft</option>
                            <option value="Posted">Posted</option>
                            <option value="Voided">Voided</option>
                        </select>

                        <select
                            value={vendorId}
                            onChange={(e) => setVendorId(e.target.value)}
                            className="bg-[#161616] border border-[#383838] text-[#FFFFFF] rounded-xl text-sm py-2.5 px-3 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] flex-1 sm:flex-initial max-w-[180px]"
                        >
                            <option value="">All Vendors</option>
                            {vendors.map((v) => (
                                <option key={v.id} value={v.id}>{v.name}</option>
                            ))}
                        </select>

                        <select
                            value={projectId}
                            onChange={(e) => setProjectId(e.target.value)}
                            className="bg-[#161616] border border-[#383838] text-[#FFFFFF] rounded-xl text-sm py-2.5 px-3 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] flex-1 sm:flex-initial max-w-[180px]"
                        >
                            <option value="">All Projects</option>
                            {projects.map((p) => (
                                <option key={p.id} value={p.id}>{p.project_code} - {p.title}</option>
                            ))}
                        </select>

                        <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-1.5 bg-[#262626] hover:bg-[#303030] text-[#FFFFFF] border border-[#404040] px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm transition active:scale-95"
                        >
                            <SlidersHorizontal className="w-4 h-4 text-[#8A8A8A]" />
                            Apply
                        </button>
                    </div>
                </form>

                {/* Mobile View: High-density interactive cards for screens < 768px */}
                <div className="md:hidden space-y-4">
                    {expenses.data.map((e) => (
                        <div
                            key={e.id}
                            className="rounded-2xl bg-gradient-to-b from-[#202020] to-[#181818] p-4 border border-[#2E2E2E] shadow-lg card-interactive space-y-3"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#DF0A14]/15 text-[#DF0A14] border border-[#DF0A14]/30 font-bold">
                                        {e.expense_code}
                                    </span>
                                    <h3 className="font-bold text-base text-[#FFFFFF] mt-1.5">
                                        {e.vendor_name}
                                    </h3>
                                    <div className="text-xs text-[#8A8A8A] mt-0.5">{e.expense_date}</div>
                                </div>
                                <div className="flex flex-col items-end gap-1.5">
                                    <span className={`px-2 py-0.5 text-xs rounded-full font-bold border ${
                                        e.state === 'Posted' ? 'bg-emerald-950/70 text-emerald-400 border-emerald-700/60' :
                                        e.state === 'Voided' ? 'bg-red-950/70 text-[#FF4D4D] border-red-800' :
                                        'bg-[#282828] text-[#E0E0E0] border-[#3E3E3E]'
                                    }`}>
                                        {e.state}
                                    </span>
                                    <span className={`px-2 py-0.5 text-xs rounded-full font-semibold border ${
                                        e.payment_status === 'Paid' ? 'bg-emerald-950/70 text-emerald-400 border-emerald-700/60' :
                                        e.payment_status === 'Partially Paid' ? 'bg-amber-950/70 text-amber-400 border-amber-700/60' :
                                        'bg-[#282828] text-[#E0E0E0] border-[#3E3E3E]'
                                    }`}>
                                        {e.payment_status}
                                    </span>
                                </div>
                            </div>

                            {/* Financial breakdown */}
                            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#2A2A2A] text-xs">
                                <div>
                                    <span className="text-[#8A8A8A] uppercase font-bold text-[10px]">Total Amount</span>
                                    <div className="font-extrabold text-[#FFFFFF] text-sm mt-0.5 truncate">
                                        {formatCurrency(e.total_amount)}
                                    </div>
                                </div>
                                <div>
                                    <span className="text-[#8A8A8A] uppercase font-bold text-[10px]">Outstanding Balance</span>
                                    <div className="font-extrabold text-amber-400 text-sm mt-0.5 truncate">
                                        {formatCurrency(e.outstanding_balance)}
                                    </div>
                                </div>
                            </div>

                            <Link
                                href={route('expenses.show', e.id)}
                                className="w-full inline-flex items-center justify-center gap-2 bg-[#262626] hover:bg-[#303030] text-[#FFFFFF] border border-[#3E3E3E] text-xs font-bold py-2.5 rounded-xl transition active:scale-98"
                            >
                                <span>Inspect Voucher</span>
                                <ArrowRight className="w-3.5 h-3.5 text-[#DF0A14]" />
                            </Link>
                        </div>
                    ))}

                    {expenses.data.length === 0 && (
                        <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-2xl p-8 text-center text-[#8A8A8A]">
                            No expenses recorded matching the filter criteria.
                        </div>
                    )}
                </div>

                {/* Desktop & Tablet Table (>= 768px) */}
                <div className="hidden md:block bg-[#1E1E1E] border border-[#2E2E2E] rounded-2xl shadow-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#282828] text-sm">
                            <thead className="bg-[#242424] text-[#8A8A8A] uppercase text-xs font-bold tracking-wider">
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
                            <tbody className="divide-y divide-[#242424]">
                                {expenses.data.map((e) => (
                                    <tr key={e.id} className="hover:bg-[#242424]/70 transition-colors group">
                                        <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#DF0A14]">
                                            <Link href={route('expenses.show', e.id)} className="hover:underline">
                                                {e.expense_code}
                                            </Link>
                                        </td>
                                        <td className="px-5 py-3.5 text-[#E0E0E0]">{e.expense_date}</td>
                                        <td className="px-5 py-3.5 font-bold text-[#FFFFFF] truncate max-w-xs">{e.vendor_name}</td>
                                        <td className="px-5 py-3.5 text-right font-extrabold text-[#FFFFFF] tabular-nums">
                                            {formatCurrency(e.total_amount)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right text-[#E0E0E0] tabular-nums">
                                            {formatCurrency(e.settled_amount)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-extrabold text-amber-400 tabular-nums">
                                            {formatCurrency(e.outstanding_balance)}
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <span className={`px-2.5 py-0.5 text-xs rounded-full font-bold border ${
                                                e.state === 'Posted' ? 'bg-emerald-950/70 text-emerald-400 border-emerald-700/60' :
                                                e.state === 'Voided' ? 'bg-red-950/70 text-[#FF4D4D] border-red-800' :
                                                'bg-[#282828] text-[#E0E0E0] border-[#3E3E3E]'
                                            }`}>
                                                {e.state}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <span className={`px-2.5 py-0.5 text-xs rounded-full font-semibold border ${
                                                e.payment_status === 'Paid' ? 'bg-emerald-950/70 text-emerald-400 border-emerald-700/60' :
                                                e.payment_status === 'Partially Paid' ? 'bg-amber-950/70 text-amber-400 border-amber-700/60' :
                                                'bg-[#282828] text-[#E0E0E0] border-[#3E3E3E]'
                                            }`}>
                                                {e.payment_status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <Link
                                                href={route('expenses.show', e.id)}
                                                className="inline-flex items-center gap-1 text-xs font-bold text-[#DF0A14] hover:text-[#FFFFFF] transition-colors px-2.5 py-1 rounded-lg hover:bg-[#DF0A14]/20"
                                            >
                                                <span>View</span>
                                                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {expenses.data.length === 0 && (
                                    <tr>
                                        <td colSpan={9} className="py-12 text-center text-[#8A8A8A]">
                                            No expenses recorded matching the filter criteria.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {expenses.links && expenses.links.length > 3 && (
                        <div className="p-4 border-t border-[#2E2E2E] flex justify-center space-x-1.5 bg-[#1B1B1B]">
                            {expenses.links.map((link, idx) => (
                                <Link
                                    key={idx}
                                    href={link.url || '#'}
                                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                                        link.active
                                            ? 'bg-[#DF0A14] text-[#FFFFFF] shadow-md shadow-[#DF0A14]/30'
                                            : 'text-[#E0E0E0] hover:bg-[#282828] hover:text-[#FFFFFF] border border-transparent hover:border-[#383838]'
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
