import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { formatCurrency } from '@/utils/formatters';
import { FolderKanban, Plus, Search, SlidersHorizontal, ArrowRight, Building2, TrendingUp, Wallet } from 'lucide-react';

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

    const getStatusBadge = (st: string) => {
        const styles: Record<string, string> = {
            Active: 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm',
            Approved: 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm',
            Quoted: 'bg-amber-50 text-amber-700 border border-amber-200 shadow-sm',
            Draft: 'bg-[#F5F5F5] text-[#555555] border border-[#D1D1D1]',
            'On Hold': 'bg-amber-50 text-amber-800 border border-amber-200',
            Completed: 'bg-purple-50 text-purple-700 border border-purple-200 shadow-sm',
            Closed: 'bg-[#F5F5F5] text-[#888888] border border-[#D1D1D1]',
            Cancelled: 'bg-red-50 text-[#DF0A14] border border-red-200',
        };
        return styles[st] || 'bg-[#F5F5F5] text-[#555555] border border-[#D1D1D1]';
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-xl sm:text-2xl font-black text-[#161616] tracking-tight">Projects Directory</h1>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFFFFF] text-[#161616] border border-[#D1D1D1] shadow-sm">
                                {projects.total} Sites
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#666666] mt-1">Track site operations, contract revisions, costs, and project milestones.</p>
                    </div>
                    <Link
                        href={route('projects.create')}
                        className="inline-flex items-center gap-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-[#DF0A14]/20 transition-all transform active:scale-95"
                    >
                        <Plus className="w-4 h-4" />
                        Create Project
                    </Link>
                </div>
            }
        >
            <Head title="Projects Directory" />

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
                            placeholder="Search code, title, client or site..."
                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] pl-10 pr-4 py-2.5 text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] transition"
                        />
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap gap-3">
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm py-2.5 px-3 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] flex-1 sm:flex-initial"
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
                            className="bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm py-2.5 px-3 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] flex-1 sm:flex-initial max-w-[200px]"
                        >
                            <option value="">All Clients</option>
                            {clients.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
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
                    {projects.data.map((p) => (
                        <div
                            key={p.id}
                            className="rounded-2xl bg-[#FFFFFF] p-4 border border-[#D1D1D1] shadow-sm card-interactive space-y-3"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#DF0A14]/10 text-[#DF0A14] border border-[#DF0A14]/20 font-bold">
                                        {p.project_code}
                                    </span>
                                    <h3 className="font-bold text-base text-[#161616] mt-1.5 line-clamp-1">
                                        {p.title}
                                    </h3>
                                    {p.client && (
                                        <div className="flex items-center gap-1.5 text-xs text-[#666666] mt-0.5">
                                            <Building2 className="w-3.5 h-3.5 text-[#666666]" />
                                            <span>{p.client.name}</span>
                                        </div>
                                    )}
                                </div>
                                <span className={`px-2.5 py-0.5 text-xs rounded-full font-bold ${getStatusBadge(p.status)}`}>
                                    {p.status}
                                </span>
                            </div>

                            {/* Progress bar */}
                            <div>
                                <div className="flex justify-between text-xs text-[#666666] mb-1">
                                    <span>Execution Progress</span>
                                    <span className="font-bold text-[#161616]">{p.progress_percent}%</span>
                                </div>
                                <div className="w-full bg-[#E5E5E5] rounded-full h-2 overflow-hidden border border-[#D1D1D1]">
                                    <div
                                        className="bg-gradient-to-r from-[#DF0A14] to-red-500 h-full rounded-full transition-all duration-300"
                                        style={{ width: `${p.progress_percent}%` }}
                                    />
                                </div>
                            </div>

                            {/* Financial overview */}
                            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5E5E5] text-xs">
                                <div>
                                    <span className="text-[#666666] uppercase font-bold text-[10px]">Contract (RCV)</span>
                                    <div className="font-bold text-[#161616] text-sm mt-0.5 truncate">
                                        {formatCurrency(p.revised_contract_value)}
                                    </div>
                                </div>
                                <div>
                                    <span className="text-[#666666] uppercase font-bold text-[10px]">Indicative Profit</span>
                                    <div className="font-bold text-emerald-700 text-sm mt-0.5 truncate">
                                        {formatCurrency(p.indicative_profit)}
                                    </div>
                                </div>
                            </div>

                            <Link
                                href={route('projects.show', p.id)}
                                className="w-full inline-flex items-center justify-center gap-2 bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs font-bold py-2.5 rounded-xl transition active:scale-98 shadow-sm"
                            >
                                <span>Open 360° View</span>
                                <ArrowRight className="w-3.5 h-3.5 text-[#DF0A14]" />
                            </Link>
                        </div>
                    ))}

                    {projects.data.length === 0 && (
                        <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-8 text-center text-[#888888] shadow-sm">
                            No projects found matching the filter criteria.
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
                                    <th className="px-5 py-3.5 text-left">Project Title</th>
                                    <th className="px-5 py-3.5 text-left">Client</th>
                                    <th className="px-5 py-3.5 text-center">Status</th>
                                    <th className="px-5 py-3.5 text-left">Progress</th>
                                    <th className="px-5 py-3.5 text-right">RCV</th>
                                    <th className="px-5 py-3.5 text-right">Direct Cost</th>
                                    <th className="px-5 py-3.5 text-right">Gross Profit</th>
                                    <th className="px-5 py-3.5 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E5E5]">
                                {projects.data.map((p) => (
                                    <tr key={p.id} className="hover:bg-[#F9F9F9] transition-colors group">
                                        <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#DF0A14]">
                                            <Link href={route('projects.show', p.id)} className="hover:underline">
                                                {p.project_code}
                                            </Link>
                                        </td>
                                        <td className="px-5 py-3.5 font-bold text-[#161616]">
                                            <Link href={route('projects.show', p.id)} className="hover:text-[#DF0A14] transition-colors">
                                                {p.title}
                                            </Link>
                                        </td>
                                        <td className="px-5 py-3.5 text-[#161616]">{p.client?.name ?? '—'}</td>
                                        <td className="px-5 py-3.5 text-center">
                                            <span className={`px-2.5 py-0.5 text-xs rounded-full font-bold ${getStatusBadge(p.status)}`}>
                                                {p.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-2">
                                                <div className="w-24 bg-[#E5E5E5] rounded-full h-2 overflow-hidden border border-[#D1D1D1]">
                                                    <div
                                                        className="bg-gradient-to-r from-[#DF0A14] to-red-500 h-full rounded-full transition-all duration-300"
                                                        style={{ width: `${p.progress_percent}%` }}
                                                    ></div>
                                                </div>
                                                <span className="text-xs text-[#666666] font-semibold">{p.progress_percent}%</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-extrabold text-[#161616] tabular-nums">
                                            {formatCurrency(p.revised_contract_value)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right text-[#555555] tabular-nums">
                                            {formatCurrency(p.direct_cost)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right tabular-nums">
                                            <div className="font-extrabold text-emerald-700">{formatCurrency(p.indicative_profit)}</div>
                                            {p.margin_percent !== null && (
                                                <div className="text-xs text-[#666666] font-medium">{p.margin_percent}% margin</div>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <Link
                                                href={route('projects.show', p.id)}
                                                className="inline-flex items-center gap-1 text-xs font-bold text-[#DF0A14] hover:text-[#B80810] transition-colors px-2 py-1 rounded-lg hover:bg-[#DF0A14]/10"
                                            >
                                                <span>360° View</span>
                                                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {projects.data.length === 0 && (
                                    <tr>
                                        <td colSpan={9} className="py-12 text-center text-[#888888]">
                                            No projects found matching the filter criteria.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {projects.links && projects.links.length > 3 && (
                        <div className="p-4 border-t border-[#D1D1D1] flex justify-center space-x-1.5 bg-[#F9F9F9]">
                            {projects.links.map((link, idx) => (
                                <Link
                                    key={idx}
                                    href={link.url || '#'}
                                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                                        link.active
                                            ? 'bg-[#DF0A14] text-[#FFFFFF] shadow-sm shadow-[#DF0A14]/30'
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
