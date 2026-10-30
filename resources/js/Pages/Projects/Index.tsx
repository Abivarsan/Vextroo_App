import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ProjectCard, { ProjectCardData } from '@/Components/ProjectCard';
import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { FolderKanban, Plus, Search, X } from 'lucide-react';

interface ProjectItem extends ProjectCardData {
    priority?: string;
    planned_end_date?: string;
    contract_amount?: number;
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

    const triggerFilter = (searchVal: string, statusVal: string, clientVal: string) => {
        router.get(
            route('projects.index'),
            {
                search: searchVal || undefined,
                status: statusVal || undefined,
                client_id: clientVal || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true }
        );
    };

    const handleStatusChange = (newStatus: string) => {
        setStatus(newStatus);
        triggerFilter(search, newStatus, clientId);
    };

    const handleClientChange = (newClientId: string) => {
        setClientId(newClientId);
        triggerFilter(search, status, newClientId);
    };

    useEffect(() => {
        if (search === (filters.search || '')) {
            return;
        }

        const timer = setTimeout(() => {
            triggerFilter(search, status, clientId);
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    const handleClearFilters = () => {
        setSearch('');
        setStatus('');
        setClientId('');
        triggerFilter('', '', '');
    };

    const hasActiveFilters = Boolean(search || status || clientId);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-xl sm:text-2xl font-black text-[#161616] tracking-tight">
                                Projects Directory
                            </h1>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFFFFF] text-[#161616] border border-[#D1D1D1] shadow-sm">
                                {projects.total} Sites
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#666666] mt-1">
                            Track site operations, contract revisions, costs, and project milestones.
                        </p>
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
                {/* Search & Filter Toolbar: Automatic without Apply button */}
                <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#D1D1D1] shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center">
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

                    <div className="flex flex-wrap sm:flex-nowrap gap-3 items-center">
                        <select
                            value={status}
                            onChange={(e) => handleStatusChange(e.target.value)}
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
                            onChange={(e) => handleClientChange(e.target.value)}
                            className="bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm py-2.5 px-3 focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] flex-1 sm:flex-initial max-w-[200px]"
                        >
                            <option value="">All Clients</option>
                            {clients.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleClearFilters}
                                className="inline-flex items-center gap-1 text-xs font-bold text-[#DF0A14] hover:text-[#B80810] px-2 py-1.5 transition rounded-lg hover:bg-[#DF0A14]/10"
                                title="Reset all filters"
                            >
                                <X className="w-3.5 h-3.5" />
                                Clear
                            </button>
                        )}
                    </div>
                </div>

                {/* Unified Responsive Project Card Grid across all screen sizes */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                    {projects.data.map((p) => (
                        <ProjectCard key={p.id} project={p} />
                    ))}
                </div>

                {/* Empty State when no projects match filters */}
                {projects.data.length === 0 && (
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-12 text-center text-[#888888] shadow-sm">
                        <FolderKanban className="w-12 h-12 text-[#888888]/40 mx-auto mb-3" />
                        <h3 className="text-base font-bold text-[#161616]">No projects found</h3>
                        <p className="text-xs text-[#666666] mt-1">
                            No projects matched your search or filter criteria.
                        </p>
                    </div>
                )}

                {/* Pagination */}
                {projects.links && projects.links.length > 3 && (
                    <div className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#D1D1D1] shadow-sm flex justify-center space-x-1.5">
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
        </AuthenticatedLayout>
    );
}
