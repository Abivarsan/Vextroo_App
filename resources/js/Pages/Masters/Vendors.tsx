import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { PageProps } from '@/types';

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
}

export default function Vendors({ vendors, suggestedCode }: Props) {
    const { auth } = usePage<PageProps>().props;
    const isAdmin = auth.user?.role?.toLowerCase() === 'admin';
    const [showModal, setShowModal] = useState(false);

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
                        <div className="flex items-center space-x-2 text-xs text-[#8A8A8A] mb-1">
                            <span className="font-medium text-[#E0E0E0]">Master Data</span>
                            <span>/</span>
                            <span>Suppliers & Subcontractors</span>
                        </div>
                        <h1 className="text-xl font-bold text-[#FFFFFF] tracking-tight">Vendor Directory</h1>
                        <p className="text-sm text-[#E0E0E0]">Manage material suppliers, machinery rental firms, and subcontracting partners.</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Link
                            href={route('masters.clients')}
                            className="bg-[#242424] hover:bg-[#2E2E2E] text-[#FFFFFF] text-sm font-semibold px-4 py-2 rounded-lg border border-[#383838] transition-colors"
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
            <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-[#2E2E2E] bg-[#242424] flex justify-between items-center">
                    <h2 className="font-bold text-[#FFFFFF]">Registered Vendors ({vendors.total})</h2>
                    <span className="text-xs text-[#8A8A8A]">Master Procurement Records</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#282828] text-sm">
                        <thead className="bg-[#242424] text-[#E0E0E0] uppercase text-xs font-semibold">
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
                        <tbody className="divide-y divide-[#282828]">
                            {vendors.data.length === 0 ? (
                                <tr>
                                    <td colSpan={isAdmin ? 8 : 7} className="px-4 py-8 text-center text-[#8A8A8A]">
                                        No vendors found. Click "+ Register Vendor" to add your first supplier or subcontractor.
                                    </td>
                                </tr>
                            ) : (
                                vendors.data.map((v) => (
                                    <tr key={v.id} className="hover:bg-[#242424]/60 transition-colors">
                                        <td className="px-4 py-3 font-mono font-bold text-[#DF0A14] whitespace-nowrap">
                                            {v.vendor_code}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-[#FFFFFF]">{v.name}</div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span
                                                className={`px-2.5 py-0.5 text-xs rounded-full font-bold uppercase tracking-wider border ${
                                                    v.type === 'subcontractor'
                                                        ? 'bg-purple-950/70 text-purple-400 border-purple-700/60'
                                                        : 'bg-emerald-950/70 text-emerald-400 border border-emerald-700/60'
                                                }`}
                                            >
                                                {v.type}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-[#E0E0E0]">
                                            <div>{v.phone || '—'}</div>
                                            {v.email && <div className="text-xs text-[#8A8A8A]">{v.email}</div>}
                                        </td>
                                        <td className="px-4 py-3 text-[#E0E0E0] text-xs font-mono whitespace-nowrap">
                                            {v.bank_reference || '—'}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#242424] text-[#FFFFFF] border border-[#383838]">
                                                {v.expenses_count} Bills
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span
                                                className={`px-2 py-0.5 text-xs rounded-full font-bold uppercase border ${
                                                    v.status === 'active'
                                                        ? 'bg-emerald-950/70 text-emerald-400 border-emerald-700/60'
                                                        : 'bg-[#282828] text-[#E0E0E0] border border-[#3E3E3E]'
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
                                                            ? 'text-amber-400 bg-amber-950/40 hover:bg-amber-950/70 border border-amber-800'
                                                            : 'text-emerald-400 bg-emerald-950/40 hover:bg-emerald-950/70 border border-emerald-800'
                                                    }`}
                                                >
                                                    {v.status === 'active' ? 'Deactivate' : 'Activate'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(v)}
                                                    className="text-xs font-semibold px-2.5 py-1 rounded text-[#FF4D4D] bg-red-950/40 hover:bg-red-950/70 border border-red-800 transition-colors"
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
                    <div className="p-4 border-t border-[#2E2E2E] flex justify-center space-x-1">
                        {vendors.links.map((link, idx) => (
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

            {/* Modal: Register Vendor */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
                    <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl shadow-2xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2E2E2E]">
                            <h3 className="text-lg font-bold text-[#FFFFFF]">Register Supplier / Subcontractor</h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-[#8A8A8A] hover:text-[#FFFFFF] text-xl font-bold transition-colors"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                        Vendor Code *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.vendor_code}
                                        onChange={(e) => setData('vendor_code', e.target.value)}
                                        className="w-full font-mono bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                        required
                                    />
                                    {errors.vendor_code && <p className="text-xs text-[#FF4D4D] mt-1">{errors.vendor_code}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                        Vendor Type *
                                    </label>
                                    <select
                                        value={data.type}
                                        onChange={(e) => setData('type', e.target.value)}
                                        className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                        required
                                    >
                                        <option value="supplier" className="bg-[#1E1E1E] text-[#FFFFFF]">Material Supplier</option>
                                        <option value="subcontractor" className="bg-[#1E1E1E] text-[#FFFFFF]">Specialist Subcontractor</option>
                                    </select>
                                    {errors.type && <p className="text-xs text-[#FF4D4D] mt-1">{errors.type}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                    Vendor / Business Name *
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g. Tokyo Supermix Cement Ltd"
                                    className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] placeholder:text-neutral-500 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    required
                                />
                                {errors.name && <p className="text-xs text-[#FF4D4D] mt-1">{errors.name}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                        Contact Phone
                                    </label>
                                    <input
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        placeholder="e.g. +94 11 234 5678"
                                        className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] placeholder:text-neutral-500 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    />
                                    {errors.phone && <p className="text-xs text-[#FF4D4D] mt-1">{errors.phone}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="e.g. accounts@supplier.lk"
                                        className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] placeholder:text-neutral-500 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    />
                                    {errors.email && <p className="text-xs text-[#FF4D4D] mt-1">{errors.email}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                    Bank Account Reference (For Settlements)
                                </label>
                                <input
                                    type="text"
                                    value={data.bank_reference}
                                    onChange={(e) => setData('bank_reference', e.target.value)}
                                    placeholder="e.g. Commercial Bank - 1002345678 (Kollupitiya)"
                                    className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] placeholder:text-neutral-500 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                />
                                {errors.bank_reference && <p className="text-xs text-[#FF4D4D] mt-1">{errors.bank_reference}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                    Notes
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="e.g. 30 days credit facility granted."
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
