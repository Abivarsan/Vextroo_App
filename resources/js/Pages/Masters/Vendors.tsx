import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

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

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <div className="flex items-center space-x-2 text-xs text-slate-500 mb-1">
                            <span className="font-medium text-slate-700">Master Data</span>
                            <span>/</span>
                            <span>Suppliers & Subcontractors</span>
                        </div>
                        <h1 className="text-xl font-bold text-slate-900">Vendor Directory</h1>
                        <p className="text-sm text-slate-500">Manage material suppliers, machinery rental firms, and subcontracting partners.</p>
                    </div>
                    <div className="flex space-x-2">
                        <Link
                            href={route('masters.clients')}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold px-4 py-2 rounded-lg"
                        >
                            &larr; Client Directory
                        </Link>
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm"
                        >
                            + Register Vendor
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Vendor Directory" />

            {/* Vendor Directory Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                    <h2 className="font-bold text-slate-900">Registered Vendors ({vendors.total})</h2>
                    <span className="text-xs text-slate-500">Master Procurement Records</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">Vendor Code</th>
                                <th className="px-4 py-3 text-left">Vendor Name</th>
                                <th className="px-4 py-3 text-left">Classification</th>
                                <th className="px-4 py-3 text-left">Contact Info</th>
                                <th className="px-4 py-3 text-left">Bank Reference</th>
                                <th className="px-4 py-3 text-center">Invoiced Bills</th>
                                <th className="px-4 py-3 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {vendors.data.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                                        No vendors found. Click "+ Register Vendor" to add your first supplier or subcontractor.
                                    </td>
                                </tr>
                            ) : (
                                vendors.data.map((v) => (
                                    <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-4 py-3 font-mono font-bold text-blue-600 whitespace-nowrap">
                                            {v.vendor_code}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-slate-900">{v.name}</div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span
                                                className={`px-2.5 py-0.5 text-xs rounded-full font-bold uppercase tracking-wider ${
                                                    v.type === 'subcontractor'
                                                        ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                }`}
                                            >
                                                {v.type}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">
                                            <div>{v.phone || '—'}</div>
                                            {v.email && <div className="text-xs text-slate-400">{v.email}</div>}
                                        </td>
                                        <td className="px-4 py-3 text-slate-500 text-xs font-mono whitespace-nowrap">
                                            {v.bank_reference || '—'}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                                                {v.expenses_count} Bills
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span
                                                className={`px-2 py-0.5 text-xs rounded-full font-bold uppercase ${
                                                    v.status === 'active'
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        : 'bg-slate-100 text-slate-600'
                                                }`}
                                            >
                                                {v.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {vendors.links && vendors.links.length > 3 && (
                    <div className="p-4 border-t border-slate-200 flex justify-center space-x-1">
                        {vendors.links.map((link, idx) => (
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

            {/* Modal: Register Vendor */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-200">
                            <h3 className="text-lg font-bold text-slate-900">Register Supplier / Subcontractor</h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Vendor Code *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.vendor_code}
                                        onChange={(e) => setData('vendor_code', e.target.value)}
                                        className="w-full font-mono border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    />
                                    {errors.vendor_code && <p className="text-xs text-rose-500 mt-1">{errors.vendor_code}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Vendor Type *
                                    </label>
                                    <select
                                        value={data.type}
                                        onChange={(e) => setData('type', e.target.value)}
                                        className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    >
                                        <option value="supplier">Material Supplier</option>
                                        <option value="subcontractor">Specialist Subcontractor</option>
                                    </select>
                                    {errors.type && <p className="text-xs text-rose-500 mt-1">{errors.type}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Vendor / Business Name *
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g. Tokyo Supermix Cement Ltd"
                                    className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                                {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Contact Phone
                                    </label>
                                    <input
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        placeholder="e.g. +94 11 234 5678"
                                        className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                    />
                                    {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="e.g. accounts@supplier.lk"
                                        className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                    />
                                    {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Bank Account Reference (For Settlements)
                                </label>
                                <input
                                    type="text"
                                    value={data.bank_reference}
                                    onChange={(e) => setData('bank_reference', e.target.value)}
                                    placeholder="e.g. Commercial Bank - 1002345678 (Kollupitiya)"
                                    className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                />
                                {errors.bank_reference && <p className="text-xs text-rose-500 mt-1">{errors.bank_reference}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Notes
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="e.g. 30 days credit facility granted."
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
