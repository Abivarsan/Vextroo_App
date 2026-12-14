import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { PageProps } from '@/types';
import { Search, X } from 'lucide-react';

interface VendorItem {
    id: number;
    vendor_code: string;
    name: string;
    type: string;
    phone: string | null;
    email: string | null;
    bank_reference: string | null;
    status: string;
    expenses_count: number;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    vendors: {
        data: VendorItem[];
        links: PaginationLink[];
        total: number;
    };
    suggestedCode: string;
    filters?: {
        search?: string;
    };
}

export default function Vendors({ vendors, suggestedCode, filters }: Props) {
    const { auth } = usePage<PageProps>().props;
    const isAdmin = auth.user?.role?.toLowerCase() === 'admin';
    const [showModal, setShowModal] = useState(false);
    const [search, setSearch] = useState(filters?.search || '');

    // Automatic live search with 300ms debounce
    useEffect(() => {
        if (search === (filters?.search || '')) {
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                route('masters.vendors'),
                { search: search || undefined },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                }
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    const { data, setData, post, processing, errors, reset } = useForm({
        vendor_code: suggestedCode || '',
        name: '',
        type: 'supplier',
        phone: '',
        email: '',
        bank_reference: '',
        notes: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('masters.vendors.store'), {
            onSuccess: () => {
                reset();
                setShowModal(false);
            },
        });
    };

    const handleToggleStatus = (vendor: VendorItem) => {
        const nextStatus = vendor.status === 'active' ? 'inactive' : 'active';
        if (confirm(`Are you sure you want to change status for "${vendor.name}" to ${nextStatus}?`)) {
            router.post(route('masters.vendors.status', vendor.id));
        }
    };

    const handleDelete = (vendor: VendorItem) => {
        const warning = vendor.expenses_count > 0
            ? `Vendor "${vendor.name}" (${vendor.vendor_code}) has ${vendor.expenses_count} linked bill(s).\n\nAre you sure you want to delete this vendor? Linked expense vouchers and historical accounting records will persist in the database.`
            : `Are you sure you want to delete vendor "${vendor.name}" (${vendor.vendor_code})?`;

        if (confirm(warning)) {
            router.delete(route('masters.vendors.destroy', vendor.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <div className="flex items-center space-x-2 text-xs text-[#666666] mb-1">
                            <span className="font-medium text-[#161616]">Master Data</span>
                            <span>/</span>
                            <span>Suppliers & Subcontractors</span>
                        </div>
                        <h1 className="text-xl font-bold text-[#161616] tracking-tight">Vendor Directory</h1>
                        <p className="text-sm text-[#666666]">Manage material suppliers, machinery rental firms, and subcontracting partners.</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Link
                            href={route('masters.clients')}
                            className="bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] text-sm font-semibold px-4 py-2 rounded-lg border border-[#D1D1D1] transition-colors shadow-sm"
                        >
                            &larr; Client Directory
                        </Link>
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-sm font-bold px-4 py-2 rounded-lg shadow-sm transition-colors"
                        >
                            + Register Vendor
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Vendor Directory" />

            {/* Vendor Directory Table */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-[#D1D1D1] bg-[#FAFAFA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                        <h2 className="font-bold text-[#161616]">Registered Vendors ({vendors.total})</h2>
                        <span className="text-xs text-[#666666]">Master Procurement Records</span>
                    </div>

                    <div className="relative w-full sm:w-80">
                        <Search className="w-4 h-4 text-[#888888] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name, code, phone, bank..."
                            className="w-full min-h-[44px] sm:min-h-0 bg-[#FFFFFF] border border-[#D1D1D1] pl-9 pr-8 py-2 sm:py-1.5 text-base sm:text-sm text-[#161616] placeholder:text-[#888888] rounded-lg focus:ring-1 focus:ring-[#161616] focus:border-[#161616] transition"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#888888] hover:text-[#161616] p-0.5 rounded-full transition-colors"
                                aria-label="Clear search"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Mobile Vendor Cards (< 768px) */}
                <div className="md:hidden divide-y divide-[#EBEBEB]">
                    {vendors.data.length === 0 ? (
                        <div className="px-4 py-10 text-center text-sm text-[#666666]">
                            {search ? (
                                <div className="flex flex-col items-center space-y-2">
                                    <Search className="w-7 h-7 text-[#CCCCCC]" />
                                    <p className="font-semibold text-[#161616]">No vendors matching &quot;{search}&quot;</p>
                                    <button
                                        type="button"
                                        onClick={() => setSearch('')}
                                        className="min-h-[40px] px-3 py-1.5 text-xs font-bold text-[#161616] underline"
                                    >
                                        Clear search
                                    </button>
                                </div>
                            ) : (
                                'No vendors found. Click "+ Register Vendor" to add your first supplier or subcontractor.'
                            )}
                        </div>
                    ) : (
                        vendors.data.map((v) => (
                            <div key={`m-${v.id}`} className="p-4 space-y-2.5 bg-[#FFFFFF]">
                                <div className="flex items-start justify-between gap-2 min-w-0">
                                    <div className="min-w-0">
                                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F5F5F5] border border-[#D1D1D1] text-[#161616]">
                                            {v.vendor_code}
                                        </span>
                                        <div className="font-bold text-sm text-[#161616] mt-1 break-words">{v.name}</div>
                                    </div>
                                    <span
                                        className={`px-2 py-0.5 text-[11px] rounded-full font-bold uppercase border shrink-0 ${
                                            v.status === 'active'
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                : 'bg-[#F5F5F5] text-[#666666] border border-[#D1D1D1]'
                                        }`}
                                    >
                                        {v.status}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 text-xs text-[#666666]">
                                    <span
                                        className={`px-2 py-0.5 text-[11px] rounded-full font-bold uppercase tracking-wider border ${
                                            v.type === 'subcontractor'
                                                ? 'bg-purple-50 text-purple-700 border-purple-200'
                                                : 'bg-blue-50 text-blue-700 border-blue-200'
                                        }`}
                                    >
                                        {v.type}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-full bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] font-medium">
                                        {v.expenses_count} Bills
                                    </span>
                                    {v.phone && <span className="break-all">{v.phone}</span>}
                                    {v.bank_reference && <span className="font-mono">Bank: {v.bank_reference}</span>}
                                </div>
                                {isAdmin && (
                                    <div className="flex items-center gap-2 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => handleToggleStatus(v)}
                                            className={`flex-1 min-h-[40px] text-xs font-semibold px-3 py-2 rounded-lg transition-colors ${
                                                v.status === 'active'
                                                    ? 'text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200'
                                                    : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'
                                            }`}
                                        >
                                            {v.status === 'active' ? 'Deactivate' : 'Activate'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(v)}
                                            className="min-h-[40px] text-xs font-semibold px-3.5 py-2 rounded-lg text-[#DF0A14] bg-red-50 hover:bg-red-100 border border-red-200 transition-colors"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>

                {/* Desktop Table */}
                <div
                    tabIndex={0}
                    aria-label="Registered vendors table"
                    className="hidden md:block overflow-x-auto focus:outline-none focus:ring-2 focus:ring-[#161616]/20"
                >
                    <table className="min-w-full divide-y divide-[#EBEBEB] text-sm">
                        <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">Vendor Code</th>
                                <th className="px-4 py-3 text-left">Vendor Name</th>
                                <th className="px-4 py-3 text-left">Classification</th>
                                <th className="px-4 py-3 text-left">Contact Info</th>
                                <th className="px-4 py-3 text-left">Bank Reference</th>
                                <th className="px-4 py-3 text-center">Invoiced Bills</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                {isAdmin && <th className="px-4 py-3 text-center">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EBEBEB]">
                            {vendors.data.length === 0 ? (
                                <tr>
                                    <td colSpan={isAdmin ? 8 : 7} className="px-4 py-12 text-center text-[#888888]">
                                        {search ? (
                                            <div className="flex flex-col items-center justify-center space-y-2">
                                                <Search className="w-8 h-8 text-[#CCCCCC]" />
                                                <p className="font-semibold text-sm text-[#161616]">
                                                    No vendors matching "{search}"
                                                </p>
                                                <p className="text-xs text-[#666666]">
                                                    Try searching by vendor code, phone, email, or bank reference.
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => setSearch('')}
                                                    className="mt-1 text-xs font-bold text-[#161616] hover:underline"
                                                >
                                                    Clear search
                                                </button>
                                            </div>
                                        ) : (
                                            'No vendors found. Click "+ Register Vendor" to add your first supplier or subcontractor.'
                                        )}
                                    </td>
                                </tr>
                            ) : (
                                vendors.data.map((v) => (
                                    <tr key={v.id} className="hover:bg-[#F9F9F9] transition-colors">
                                        <td className="px-4 py-3 font-mono font-bold text-[#161616] whitespace-nowrap">
                                            {v.vendor_code}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-[#161616]">{v.name}</div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span
                                                className={`px-2.5 py-0.5 text-xs rounded-full font-bold uppercase tracking-wider border ${
                                                    v.type === 'subcontractor'
                                                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                                                        : 'bg-blue-50 text-blue-700 border-blue-200'
                                                }`}
                                            >
                                                {v.type}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-[#161616]">
                                            <div>{v.phone || '—'}</div>
                                            {v.email && <div className="text-xs text-[#666666]">{v.email}</div>}
                                        </td>
                                        <td className="px-4 py-3 text-[#666666] text-xs font-mono whitespace-nowrap">
                                            {v.bank_reference || '—'}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1]">
                                                {v.expenses_count} Bills
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span
                                                className={`px-2 py-0.5 text-xs rounded-full font-bold uppercase border ${
                                                    v.status === 'active'
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                        : 'bg-[#F5F5F5] text-[#666666] border border-[#D1D1D1]'
                                                }`}
                                            >
                                                {v.status}
                                            </span>
                                        </td>
                                        {isAdmin && (
                                            <td className="px-4 py-3 text-center space-x-2 whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleStatus(v)}
                                                    className={`text-xs font-semibold px-2.5 py-1 rounded transition-colors ${
                                                        v.status === 'active'
                                                            ? 'text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200'
                                                            : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'
                                                    }`}
                                                >
                                                    {v.status === 'active' ? 'Deactivate' : 'Activate'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(v)}
                                                    className="text-xs font-semibold px-2.5 py-1 rounded text-[#DF0A14] bg-red-50 hover:bg-red-100 border border-red-200 transition-colors"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {vendors.links && vendors.links.length > 3 && (
                    <div className="p-4 border-t border-[#D1D1D1] flex justify-center space-x-1">
                        {vendors.links.map((link, idx) => (
                            <Link
                                key={idx}
                                href={link.url || '#'}
                                className={`px-3 py-1 text-sm rounded ${
                                    link.active
                                        ? 'bg-[#161616] text-[#FFFFFF] font-bold'
                                        : link.url
                                        ? 'bg-[#FFFFFF] text-[#161616] hover:bg-[#F5F5F5] border border-[#D1D1D1]'
                                        : 'text-[#888888] pointer-events-none'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Modal: Register Vendor */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl shadow-2xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#D1D1D1]">
                            <h3 className="text-lg font-bold text-[#161616]">Register Supplier / Subcontractor</h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-[#888888] hover:text-[#161616] text-xl font-bold transition-colors"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Vendor Code *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.vendor_code}
                                        onChange={(e) => setData('vendor_code', e.target.value)}
                                        className="w-full font-mono bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    />
                                    {errors.vendor_code && <p className="text-xs text-[#DF0A14] mt-1">{errors.vendor_code}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Vendor Type *
                                    </label>
                                    <select
                                        value={data.type}
                                        onChange={(e) => setData('type', e.target.value)}
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    >
                                        <option value="supplier">Material Supplier</option>
                                        <option value="subcontractor">Specialist Subcontractor</option>
                                    </select>
                                    {errors.type && <p className="text-xs text-[#DF0A14] mt-1">{errors.type}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Vendor / Business Name *
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g. London ReadyMix Concrete Ltd"
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                    required
                                >
                                </input>
                                {errors.name && <p className="text-xs text-[#DF0A14] mt-1">{errors.name}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Contact Phone
                                    </label>
                                    <input
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        placeholder="e.g. +44 20 7123 4567"
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                    />
                                    {errors.phone && <p className="text-xs text-[#DF0A14] mt-1">{errors.phone}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="e.g. accounts@londonreadymix.co.uk"
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                    />
                                    {errors.email && <p className="text-xs text-[#DF0A14] mt-1">{errors.email}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Bank Account Reference (For Settlements)
                                </label>
                                <input
                                    type="text"
                                    value={data.bank_reference}
                                    onChange={(e) => setData('bank_reference', e.target.value)}
                                    placeholder="e.g. Barclays Bank - Sort 20-00-00 Acc 12345678"
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                />
                                {errors.bank_reference && <p className="text-xs text-[#DF0A14] mt-1">{errors.bank_reference}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Notes
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="e.g. 30 days credit facility granted."
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                />
                                {errors.notes && <p className="text-xs text-[#DF0A14] mt-1">{errors.notes}</p>}
                            </div>

                            <div className="flex justify-end space-x-3 pt-3 border-t border-[#D1D1D1]">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border border-[#D1D1D1] text-[#161616] rounded-lg text-sm font-semibold hover:bg-[#F5F5F5] transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-5 py-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] rounded-lg text-sm font-bold shadow-sm transition-colors disabled:opacity-50"
                                >
                                    {processing ? 'Saving...' : 'Register Vendor'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
