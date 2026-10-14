import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface ProjectItem {
    id: number;
    project_code: string;
    title: string;
    client: { id: number; name: string } | null;
    status: string;
    priority: string;
    progress_percent: number;
    planned_end_date?: string;
    contract_amount: number;
    revised_contract_value: number;
    direct_cost: number;
    indicative_profit: number;
    margin_percent: number | null;
}

interface Props {
    projects: {
        data: ProjectItem[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        total: number;
    };
    clients: Array<{ id: number; name: string }>;
    filters: {
        status?: string;
        client_id?: string;
        search?: string;
    };
}

export default function Index({ projects, clients, filters }: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [clientId, setClientId] = useState(filters.client_id || '');

    const handleFilter = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(route('projects.index'), {
            search: search || undefined,
            status: status || undefined,
            client_id: clientId || undefined,
        }, { preserveState: true });
    };

    const formatCurrency = (val: number) => {
        return 'LKR ' + Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const getStatusBadge = (st: string) => {
        const styles: Record<string, string> = {
            Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            Approved: 'bg-blue-50 text-blue-700 border-blue-200',
            Quoted: 'bg-amber-50 text-amber-700 border-amber-200',
            Draft: 'bg-slate-100 text-slate-700 border-slate-200',
            Completed: 'bg-purple-50 text-purple-700 border-purple-200',
            Closed: 'bg-gray-100 text-gray-700 border-gray-300',
            Cancelled: 'bg-red-50 text-red-700 border-red-200',
        };
        return styles[st] || 'bg-slate-100 text-slate-700 border-slate-200';
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Projects Directory</h1>
                        <p className="text-sm text-slate-500">Track operations, contract revisions, costs, and progress.</p>
                    </div>
                    <Link
                        href={route('projects.create')}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm"
                    >
                        + Create Project
                    </Link>
                </div>
            }
        >
            <Head title="Projects Directory" />

            {/* Filter Bar */}
            <form onSubmit={handleFilter} className="bg-white p-4 rounded-xl border border-slate-200 mb-6 shadow-sm flex flex-wrap gap-4 items-center">
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search code, title, site..."
                    className="rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500 flex-1 min-w-[200px]"
                />

                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500"
                >
                    <option value="">All Statuses</option>
                    <option value="Draft">Draft</option>
                    <option value="Quoted">Quoted</option>
                    <option value="Approved">Approved</option>
                    <option value="Active">Active</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                    <option value="Closed">Closed</option>
                    <option value="Cancelled">Cancelled</option>
                </select>

                <select
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500"
                >
                    <option value="">All Clients</option>
                    {clients.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>

                <button
                    type="submit"
                    className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-slate-900"
                >
                    Filter
                </button>
            </form>

            {/* Projects Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">Code</th>
                                <th className="px-4 py-3 text-left">Project Title</th>
                                <th className="px-4 py-3 text-left">Client</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-left">Progress</th>
                                <th className="px-4 py-3 text-right">RCV</th>
                                <th className="px-4 py-3 text-right">Direct Cost</th>
                                <th className="px-4 py-3 text-right">Gross Profit</th>
                                <th className="px-4 py-3 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {projects.data.map((p) => (
                                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-4 py-3 font-semibold text-blue-600">
                                        <Link href={route('projects.show', p.id)}>
                                            {p.project_code}
                                        </Link>
                                    </td>
                                    <td className="px-4 py-3 font-medium text-slate-900">
                                        <Link href={route('projects.show', p.id)} className="hover:underline">
                                            {p.title}
                                        </Link>
                                    </td>
                                    <td className="px-4 py-3 text-slate-600">{p.client?.name ?? '—'}</td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`px-2 py-0.5 text-xs rounded border font-semibold ${getStatusBadge(p.status)}`}>
                                            {p.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="w-28 bg-slate-200 rounded-full h-2">
                                            <div
                                                className="bg-blue-600 h-2 rounded-full"
                                                style={{ width: `${p.progress_percent}%` }}
                                            ></div>
                                        </div>
                                        <span className="text-xs text-slate-500 mt-1 inline-block">{p.progress_percent}%</span>
                                    </td>
                                    <td className="px-4 py-3 text-right font-semibold text-slate-900">
                                        {formatCurrency(p.revised_contract_value)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-slate-700">
                                        {formatCurrency(p.direct_cost)}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="font-semibold text-emerald-600">{formatCurrency(p.indicative_profit)}</div>
                                        {p.margin_percent !== null && (
                                            <div className="text-xs text-slate-400">{p.margin_percent}% margin</div>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <Link
                                            href={route('projects.show', p.id)}
                                            className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                                        >
                                            360° View &rarr;
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {projects.data.length === 0 && (
                                <tr>
                                    <td colSpan={9} className="py-8 text-center text-slate-400">
                                        No projects found matching the filter criteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {projects.links && projects.links.length > 3 && (
                    <div className="p-4 border-t border-slate-200 flex justify-center space-x-1">
                        {projects.links.map((link, idx) => (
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
