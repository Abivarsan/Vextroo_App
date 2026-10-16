import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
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

    const handleToggleStatus = (client: ClientItem) => {
        const nextStatus = client.status === 'active' ? 'inactive' : 'active';
        if (confirm(`Are you sure you want to change status for "${client.name}" to ${nextStatus}?`)) {
            router.post(route('masters.clients.status', client.id));
        }
    };

    const handleDelete = (client: ClientItem) => {
        const warning = client.projects_count > 0
            ? `Client "${client.name}" (${client.client_code}) has ${client.projects_count} linked project(s).\n\nAre you sure you want to delete this client? Linked projects and historical records will persist in the database.`
            : `Are you sure you want to delete client "${client.name}" (${client.client_code})?`;

        if (confirm(warning)) {
            router.delete(route('masters.clients.destroy', client.id));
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
                            <span>Clients & Employers</span>
                        </div>
                        <h1 className="text-xl font-bold text-[#FFFFFF] tracking-tight">Client Directory</h1>
                        <p className="text-sm text-[#E0E0E0]">Manage client organizations, billing addresses, and linked construction projects.</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Link
                            href={route('masters.vendors')}
                            className="bg-[#242424] hover:bg-[#2E2E2E] text-[#FFFFFF] text-sm font-semibold px-4 py-2 rounded-lg border border-[#383838] transition-colors"
                        >
                            Vendor Directory &rarr;
                        </Link>
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-sm font-bold px-4 py-2 rounded-lg shadow-sm transition-colors"
                        >
                            + Register Client
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Client Directory" />

            {/* Client Directory Table */}
            <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-[#2E2E2E] bg-[#242424] flex justify-between items-center">
                    <h2 className="font-bold text-[#FFFFFF]">Registered Clients ({clients.total})</h2>
                    <span className="text-xs text-[#8A8A8A]">Master Record Management</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#282828] text-sm">
                        <thead className="bg-[#242424] text-[#E0E0E0] uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">Client Code</th>
                                <th className="px-4 py-3 text-left">Client Name & Organization</th>
                                <th className="px-4 py-3 text-left">Contact Info</th>
                                <th className="px-4 py-3 text-left">Billing Address</th>
                                <th className="px-4 py-3 text-center">Projects</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#282828]">
                            {clients.data.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-8 text-center text-[#8A8A8A]">
                                        No clients found. Click "+ Register Client" to add your first client.
                                    </td>
                                </tr>
                            ) : (
                                clients.data.map((c) => (
                                    <tr key={c.id} className="hover:bg-[#242424]/60 transition-colors">
                                        <td className="px-4 py-3 font-mono font-bold text-[#DF0A14] whitespace-nowrap">
                                            {c.client_code}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-[#FFFFFF]">{c.name}</div>
                                            {c.organization && (
                                                <div className="text-xs text-[#8A8A8A]">{c.organization}</div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-[#E0E0E0]">
                                            <div>{c.phone || '—'}</div>
                                            {c.email && <div className="text-xs text-[#8A8A8A]">{c.email}</div>}
                                        </td>
                                        <td className="px-4 py-3 text-[#E0E0E0] text-xs max-w-xs truncate">
                                            {c.billing_address || '—'}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#242424] text-[#FFFFFF] border border-[#383838]">
                                                {c.projects_count} Projects
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span
                                                className={`px-2 py-0.5 text-xs rounded-full font-bold uppercase border ${
                                                    c.status === 'active'
                                                        ? 'bg-emerald-950/70 text-emerald-400 border-emerald-700/60'
                                                        : 'bg-[#282828] text-[#E0E0E0] border border-[#3E3E3E]'
                                                }`}
                                            >
                                                {c.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center space-x-2 whitespace-nowrap">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleStatus(c)}
                                                className={`text-xs font-semibold px-2.5 py-1 rounded transition-colors ${
                                                    c.status === 'active'
                                                        ? 'text-amber-400 bg-amber-950/40 hover:bg-amber-950/70 border border-amber-800'
                                                        : 'text-emerald-400 bg-emerald-950/40 hover:bg-emerald-950/70 border border-emerald-800'
                                                }`}
                                            >
                                                {c.status === 'active' ? 'Deactivate' : 'Activate'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(c)}
                                                className="text-xs font-semibold px-2.5 py-1 rounded text-[#FF4D4D] bg-red-950/40 hover:bg-red-950/70 border border-red-800 transition-colors"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {clients.links && clients.links.length > 3 && (
                    <div className="p-4 border-t border-[#2E2E2E] flex justify-center space-x-1">
                        {clients.links.map((link, idx) => (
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

            {/* Modal: Register Client */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
                    <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl shadow-2xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2E2E2E]">
                            <h3 className="text-lg font-bold text-[#FFFFFF]">Register New Client</h3>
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
                                        Client Code *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.client_code}
                                        onChange={(e) => setData('client_code', e.target.value)}
                                        className="w-full font-mono bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                        required
                                    />
                                    {errors.client_code && <p className="text-xs text-[#FF4D4D] mt-1">{errors.client_code}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                        Contact Person / Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="e.g. John Perera"
                                        className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] placeholder:text-neutral-500 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                        required
                                    />
                                    {errors.name && <p className="text-xs text-[#FF4D4D] mt-1">{errors.name}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                    Company / Organization Name
                                </label>
                                <input
                                    type="text"
                                    value={data.organization}
                                    onChange={(e) => setData('organization', e.target.value)}
                                    placeholder="e.g. Prime Residencies PLC"
                                    className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] placeholder:text-neutral-500 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                />
                                {errors.organization && <p className="text-xs text-[#FF4D4D] mt-1">{errors.organization}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                        Phone Number
                                    </label>
                                    <input
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        placeholder="e.g. +94 77 123 4567"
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
                                        placeholder="e.g. billing@prime.lk"
                                        className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] placeholder:text-neutral-500 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    />
                                    {errors.email && <p className="text-xs text-[#FF4D4D] mt-1">{errors.email}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                    Billing / Official Address
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.billing_address}
                                    onChange={(e) => setData('billing_address', e.target.value)}
                                    placeholder="e.g. No. 45, Galle Road, Colombo 03"
                                    className="w-full bg-[#1F1F1F] border border-[#383838] rounded-lg text-sm text-[#FFFFFF] placeholder:text-neutral-500 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                />
                                {errors.billing_address && <p className="text-xs text-[#FF4D4D] mt-1">{errors.billing_address}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#E0E0E0] mb-1">
                                    Notes & Instructions
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="e.g. Preferred billing schedule, special contract terms..."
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
