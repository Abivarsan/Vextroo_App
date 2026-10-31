import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ProjectCard, { ProjectCardData } from '@/Components/ProjectCard';
import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { Plus, Receipt, Search, X } from 'lucide-react';

interface Props {
    projects?: ProjectCardData[];
    activeProjects?: ProjectCardData[];
    recentProjects?: ProjectCardData[];
    clients?: Array<{ id: number; name: string }>;
    filters?: {
        status?: string;
        client_id?: string;
        search?: string;
    };
    metrics?: {
        active_projects: number;
        total_projects: number;
        total_rcv: number;
        total_direct_cost: number;
        total_receipts: number;
        indicative_profit: number;
        overdue_tasks: number;
        payroll_period_status: string;
    };
}

export default function Dashboard({
    projects,
    activeProjects,
    recentProjects,
    clients = [],
    filters = {},
}: Props) {
    const projectsList: ProjectCardData[] =
        projects ??
        activeProjects ??
        recentProjects?.filter(
            (p) => p.status === 'Active' || p.status === 'Approved'
        ) ??
        [];

    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [clientId, setClientId] = useState(filters.client_id || '');

    const triggerFilter = (
        searchVal: string,
        statusVal: string,
        clientVal: string
    ) => {
        router.get(
            route('dashboard'),
            {
                search: searchVal || undefined,
                status: statusVal || undefined,
                client_id: clientVal || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    };

    // Instant filter on status change
    const handleStatusChange = (newStatus: string) => {
        setStatus(newStatus);
        triggerFilter(search, newStatus, clientId);
    };

    // Instant filter on client change
    const handleClientChange = (newClientId: string) => {
        setClientId(newClientId);
        triggerFilter(search, status, newClientId);
    };

    // Automatic debounced live search as user types (300ms)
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
                                Executive Operations Dashboard
                            </h1>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                                Live Sync
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#666666] mt-1">
                            Live commercial site tracking, active project telemetry, and rapid site actions.
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                        <Link
                            href={route('projects.create')}
                            className="inline-flex items-center gap-1.5 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-[#DF0A14]/20 transition-all transform active:scale-95"
                        >
                            <Plus className="w-4 h-4" />
                            New Project
                        </Link>
                        <Link
                            href={route('expenses.create')}
                            className="inline-flex items-center gap-1.5 bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all transform active:scale-95"
                        >
                            <Receipt className="w-4 h-4 text-[#666666]" />
                            Log Expense
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Executive Dashboard" />

            <div className="space-y-6 sm:space-y-8 animate-fade-in">
                {/* Search & Filter Toolbar: Automatic without Apply button */}
                <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#D1D1D1] shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                    <div className="relative flex-1">
                        <Search className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search code, title, client, or site address..."
                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] pl-10 pr-4 py-2.5 text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-1 focus:ring-[#161616] focus:border-[#161616] transition"
                        />
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap gap-3 items-center">
                        <select
                            value={status}
                            onChange={(e) => handleStatusChange(e.target.value)}
                            className="bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm py-2.5 px-3 focus:ring-1 focus:ring-[#161616] focus:border-[#161616] flex-1 sm:flex-initial"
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
                            className="bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm py-2.5 px-3 focus:ring-1 focus:ring-[#161616] focus:border-[#161616] flex-1 sm:flex-initial max-w-[200px]"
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
                                className="inline-flex items-center gap-1 text-xs font-bold text-[#161616] hover:text-black px-2 py-1.5 transition rounded-lg hover:bg-[#EBEBEB]"
                                title="Reset all filters"
                            >
                                <X className="w-3.5 h-3.5" />
                                Clear
                            </button>
                        )}
                    </div>
                </div>

                {/* Projects Grid Header */}
                <div className="flex items-center justify-between pb-2 border-b border-[#D1D1D1]">
                    <div className="flex items-center gap-2.5">
                        <h2 className="text-lg sm:text-xl font-black text-[#161616] tracking-tight">
                            Commercial Sites &amp; Projects
                        </h2>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFFFFF] text-[#161616] border border-[#D1D1D1] shadow-sm">
                            {projectsList.length} {projectsList.length === 1 ? 'Site' : 'Sites'}
                        </span>
                    </div>
                </div>

                {/* Grid: Filtered Projects as cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                    {projectsList.map((project) => (
                        <ProjectCard key={project.id} project={project} variant="dashboard" />
                    ))}
                </div>

                {/* Empty State when no projects match filters */}
                {projectsList.length === 0 && (
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-10 text-center shadow-sm space-y-3">
                        <p className="text-sm font-bold text-[#161616]">
                            No commercial sites match your search or filter criteria.
                        </p>
                        {hasActiveFilters ? (
                            <button
                                type="button"
                                onClick={handleClearFilters}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFFFFF] bg-[#DF0A14] hover:bg-[#B80810] px-4 py-2 rounded-xl shadow-xs transition"
                            >
                                <X className="w-3.5 h-3.5" />
                                Reset Filters
                            </button>
                        ) : (
                            <p className="text-xs text-[#888888]">
                                Use the "New Project" button in the header toolbar to scope your next site.
                            </p>
                        )}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
