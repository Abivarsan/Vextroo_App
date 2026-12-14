import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';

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
    filters?: {
        search?: string;
    };
}

export default function Clients({ clients, suggestedCode, filters }: Props) {
    const [showModal, setShowModal] = useState(false);
    const [search, setSearch] = useState(filters?.search || '');

    // Automatic live search with 300ms debounce
    useEffect(() => {
        if (search === (filters?.search || '')) {
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                route('masters.clients'),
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
                        <div className="flex items-center space-x-2 text-xs text-[#666666] mb-1">
                            <span className="font-medium text-[#161616]">Master Data</span>
                            <span>/</span>
                            <span>Clients & Employers</span>
                        </div>
                        <h1 className="text-xl font-bold text-[#161616] tracking-tight">Client Directory</h1>
                        <p className="text-sm text-[#666666]">Manage client organizations, billing addresses, and linked construction projects.</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Link
                            href={route('masters.vendors')}
                            className="bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] text-sm font-semibold px-4 py-2 rounded-lg border border-[#D1D1D1] transition-colors shadow-sm"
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
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-[#D1D1D1] bg-[#FAFAFA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                        <h2 className="font-bold text-[#161616]">Registered Clients ({clients.total})</h2>
                        <span className="text-xs text-[#666666]">Master Record Management</span>
                    </div>

                    <div className="relative w-full sm:w-80">
                        <Search className="w-4 h-4 text-[#888888] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name, code, phone, address..."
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

                {/* Mobile Client Cards (< 768px) */}
                <div className="md:hidden divide-y divide-[#EBEBEB]">
                    {clients.data.length === 0 ? (
                        <div className="px-4 py-10 text-center text-sm text-[#666666]">
                            {search ? (
                                <div className="flex flex-col items-center space-y-2">
                                    <Search className="w-7 h-7 text-[#CCCCCC]" />
                                    <p className="font-semibold text-[#161616]">No clients matching &quot;{search}&quot;</p>
                                    <button
                                        type="button"
                                        onClick={() => setSearch('')}
                                        className="min-h-[40px] px-3 py-1.5 text-xs font-bold text-[#161616] underline"
                                    >
                                        Clear search
                                    </button>
                                </div>
                            ) : (
                                'No clients found. Click "+ Register Client" to add your first client.'
                            )}
                        </div>
                    ) : (
                        clients.data.map((c) => (
                            <div key={`m-${c.id}`} className="p-4 space-y-2.5 bg-[#FFFFFF]">
                                <div className="flex items-start justify-between gap-2 min-w-0">
                                    <div className="min-w-0">
                                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F5F5F5] border border-[#D1D1D1] text-[#161616]">
                                            {c.client_code}
                                        </span>
                                        <div className="font-bold text-sm text-[#161616] mt-1 break-words">{c.name}</div>
                                        {c.organization && <div className="text-xs text-[#666666] break-words">{c.organization}</div>}
                                    </div>
                                    <span
                                        className={`px-2 py-0.5 text-[11px] rounded-full font-bold uppercase border shrink-0 ${
                                            c.status === 'active'
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                : 'bg-[#F5F5F5] text-[#666666] border border-[#D1D1D1]'
                                        }`}
                                    >
                                        {c.status}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 text-xs text-[#666666]">
                                    <span className="px-2 py-0.5 rounded-full bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] font-medium">
                                        {c.projects_count} Projects
                                    </span>
                                    {c.phone && <span className="break-all">{c.phone}</span>}
                                    {c.email && <span className="break-all">{c.email}</span>}
                                </div>
                                {c.billing_address && (
                                    <p className="text-xs text-[#666666] break-words">{c.billing_address}</p>
                                )}
                                <div className="flex items-center gap-2 pt-1">
                                    <button
                                        type="button"
                                        onClick={() => handleToggleStatus(c)}
                                        className={`flex-1 min-h-[40px] text-xs font-semibold px-3 py-2 rounded-lg transition-colors ${
                                            c.status === 'active'
                                                ? 'text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200'
                                                : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'
                                        }`}
                                    >
                                        {c.status === 'active' ? 'Deactivate' : 'Activate'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(c)}
                                        className="min-h-[40px] text-xs font-semibold px-3.5 py-2 rounded-lg text-[#DF0A14] bg-red-50 hover:bg-red-100 border border-red-200 transition-colors"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Desktop Table */}
                <div
                    tabIndex={0}
                    aria-label="Registered clients table"
                    className="hidden md:block overflow-x-auto focus:outline-none focus:ring-2 focus:ring-[#161616]/20"
                >
                    <table className="min-w-full divide-y divide-[#EBEBEB] text-sm">
                        <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-semibold">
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
                        <tbody className="divide-y divide-[#EBEBEB]">
                            {clients.data.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-12 text-center text-[#888888]">
                                        {search ? (
                                            <div className="flex flex-col items-center justify-center space-y-2">
                                                <Search className="w-8 h-8 text-[#CCCCCC]" />
                                                <p className="font-semibold text-sm text-[#161616]">
                                                    No clients matching "{search}"
                                                </p>
                                                <p className="text-xs text-[#666666]">
                                                    Try searching by client code, organization, phone, or address.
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
                                            'No clients found. Click "+ Register Client" to add your first client.'
                                        )}
                                    </td>
                                </tr>
                            ) : (
                                clients.data.map((c) => (
                                    <tr key={c.id} className="hover:bg-[#F9F9F9] transition-colors">
                                        <td className="px-4 py-3 font-mono font-bold text-[#161616] whitespace-nowrap">
                                            {c.client_code}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-[#161616]">{c.name}</div>
                                            {c.organization && (
                                                <div className="text-xs text-[#666666]">{c.organization}</div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-[#161616]">
                                            <div>{c.phone || '—'}</div>
                                            {c.email && <div className="text-xs text-[#666666]">{c.email}</div>}
                                        </td>
                                        <td className="px-4 py-3 text-[#666666] text-xs max-w-xs truncate">
                                            {c.billing_address || '—'}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1]">
                                                {c.projects_count} Projects
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span
                                                className={`px-2 py-0.5 text-xs rounded-full font-bold uppercase border ${
                                                    c.status === 'active'
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                        : 'bg-[#F5F5F5] text-[#666666] border border-[#D1D1D1]'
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
                                                        ? 'text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200'
                                                        : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'
                                                }`}
                                            >
                                                {c.status === 'active' ? 'Deactivate' : 'Activate'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(c)}
                                                className="text-xs font-semibold px-2.5 py-1 rounded text-[#DF0A14] bg-red-50 hover:bg-red-100 border border-red-200 transition-colors"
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
                    <div className="p-4 border-t border-[#D1D1D1] flex justify-center space-x-1">
                        {clients.links.map((link, idx) => (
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

            {/* Modal: Register Client */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl shadow-2xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#D1D1D1]">
                            <h3 className="text-lg font-bold text-[#161616]">Register New Client</h3>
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
                                        Client Code *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.client_code}
                                        onChange={(e) => setData('client_code', e.target.value)}
                                        className="w-full font-mono bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    />
                                    {errors.client_code && <p className="text-xs text-[#DF0A14] mt-1">{errors.client_code}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Contact Person / Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="e.g. John Perera"
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    />
                                    {errors.name && <p className="text-xs text-[#DF0A14] mt-1">{errors.name}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Company / Organization Name
                                </label>
                                <input
                                    type="text"
                                    value={data.organization}
                                    onChange={(e) => setData('organization', e.target.value)}
                                    placeholder="e.g. Prime Residencies PLC"
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                />
                                {errors.organization && <p className="text-xs text-[#DF0A14] mt-1">{errors.organization}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Phone Number
                                    </label>
                                    <input
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        placeholder="e.g. +44 20 7946 0991"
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
                                        placeholder="e.g. billing@prime.co.uk"
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                    />
                                    {errors.email && <p className="text-xs text-[#DF0A14] mt-1">{errors.email}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Billing / Official Address
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.billing_address}
                                    onChange={(e) => setData('billing_address', e.target.value)}
                                    placeholder="e.g. 10 Downing Street, London SW1A 2AA"
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                />
                                {errors.billing_address && <p className="text-xs text-[#DF0A14] mt-1">{errors.billing_address}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Notes & Instructions
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="e.g. Preferred billing schedule, special contract terms..."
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
