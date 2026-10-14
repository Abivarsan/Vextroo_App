import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

interface ClientItem {
    id: number;
    client_code: string;
    name: string;
    organization: string | null;
    phone: string | null;
    email: string | null;
    billing_address: string | null;
    status: string;
    projects_count: number;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    clients: {
        data: ClientItem[];
        links: PaginationLink[];
        total: number;
    };
    suggestedCode: string;
}

export default function Clients({ clients, suggestedCode }: Props) {
    const [showModal, setShowModal] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        client_code: suggestedCode || '',
        name: '',
        organization: '',
        phone: '',
        email: '',
        billing_address: '',
        notes: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('masters.clients.store'), {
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
                            <span>Clients & Employers</span>
                        </div>
                        <h1 className="text-xl font-bold text-slate-900">Client Directory</h1>
                        <p className="text-sm text-slate-500">Manage client organizations, billing addresses, and linked construction projects.</p>
                    </div>
                    <div className="flex space-x-2">
                        <Link
                            href={route('masters.vendors')}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold px-4 py-2 rounded-lg"
                        >
                            Vendor Directory &rarr;
                        </Link>
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm"
                        >
                            + Register Client
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Client Directory" />

            {/* Client Directory Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                    <h2 className="font-bold text-slate-900">Registered Clients ({clients.total})</h2>
                    <span className="text-xs text-slate-500">Master Record Management</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">Client Code</th>
                                <th className="px-4 py-3 text-left">Client Name & Organization</th>
                                <th className="px-4 py-3 text-left">Contact Info</th>
                                <th className="px-4 py-3 text-left">Billing Address</th>
                                <th className="px-4 py-3 text-center">Projects</th>
                                <th className="px-4 py-3 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {clients.data.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                                        No clients found. Click "+ Register Client" to add your first client.
                                    </td>
                                </tr>
                            ) : (
                                clients.data.map((c) => (
                                    <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-4 py-3 font-mono font-bold text-blue-600 whitespace-nowrap">
                                            {c.client_code}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-slate-900">{c.name}</div>
                                            {c.organization && (
                                                <div className="text-xs text-slate-500">{c.organization}</div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">
                                            <div>{c.phone || '—'}</div>
                                            {c.email && <div className="text-xs text-slate-400">{c.email}</div>}
                                        </td>
                                        <td className="px-4 py-3 text-slate-500 text-xs max-w-xs truncate">
                                            {c.billing_address || '—'}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                {c.projects_count} Projects
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span
                                                className={`px-2 py-0.5 text-xs rounded-full font-bold uppercase ${
                                                    c.status === 'active'
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        : 'bg-slate-100 text-slate-600'
                                                }`}
                                            >
                                                {c.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {clients.links && clients.links.length > 3 && (
                    <div className="p-4 border-t border-slate-200 flex justify-center space-x-1">
                        {clients.links.map((link, idx) => (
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

            {/* Modal: Register Client */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-200">
                            <h3 className="text-lg font-bold text-slate-900">Register New Client</h3>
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
                                        Client Code *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.client_code}
                                        onChange={(e) => setData('client_code', e.target.value)}
                                        className="w-full font-mono border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    />
                                    {errors.client_code && <p className="text-xs text-rose-500 mt-1">{errors.client_code}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Contact Person / Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="e.g. John Perera"
                                        className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    />
                                    {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Company / Organization Name
                                </label>
                                <input
                                    type="text"
                                    value={data.organization}
                                    onChange={(e) => setData('organization', e.target.value)}
                                    placeholder="e.g. Prime Residencies PLC"
                                    className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                />
                                {errors.organization && <p className="text-xs text-rose-500 mt-1">{errors.organization}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Phone Number
                                    </label>
                                    <input
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        placeholder="e.g. +94 77 123 4567"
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
                                        placeholder="e.g. billing@prime.lk"
                                        className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                    />
                                    {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Billing / Official Address
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.billing_address}
                                    onChange={(e) => setData('billing_address', e.target.value)}
                                    placeholder="e.g. No. 45, Galle Road, Colombo 03"
                                    className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                />
                                {errors.billing_address && <p className="text-xs text-rose-500 mt-1">{errors.billing_address}</p>}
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
                                    {processing ? 'Saving...' : 'Register Client'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
