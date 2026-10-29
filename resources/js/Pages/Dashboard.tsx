import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ProjectCard, { ProjectCardData } from '@/Components/ProjectCard';
import { Head, Link } from '@inertiajs/react';
import { Plus, Receipt, ArrowRight } from 'lucide-react';

interface Props {
    activeProjects?: ProjectCardData[];
    recentProjects?: ProjectCardData[];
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

export default function Dashboard({ activeProjects, recentProjects }: Props) {
    // Fallback to recentProjects with active/approved status if activeProjects wasn't provided
    const projectsList: ProjectCardData[] = activeProjects ?? (
        recentProjects?.filter(
            (p) => p.status === 'Active' || p.status === 'Approved'
        ) ?? []
    );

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
                {/* Active Projects Grid Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#D1D1D1]">
                    <div className="flex items-center gap-2.5">
                        <h2 className="text-lg sm:text-xl font-black text-[#161616] tracking-tight">
                            Active Commercial Sites
                        </h2>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFFFFF] text-[#161616] border border-[#D1D1D1] shadow-sm">
                            {projectsList.length} Active
                        </span>
                    </div>

                    <Link
                        href={route('projects.index')}
                        className="text-xs sm:text-sm font-bold text-[#DF0A14] hover:underline inline-flex items-center gap-1"
                    >
                        <span>View All Projects Directory</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

                {/* Grid: All Active Projects as cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                    {/* All Active Project Cards */}
                    {projectsList.map((project) => (
                        <ProjectCard key={project.id} project={project} />
                    ))}
                </div>

                {/* Empty State when no active projects exist */}
                {projectsList.length === 0 && (
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-8 text-center shadow-sm">
                        <p className="text-sm font-semibold text-[#666666]">
                            No active commercial sites found at this time.
                        </p>
                        <p className="text-xs text-[#888888] mt-1">
                            Use the "New Project" button in the header toolbar to scope your next site.
                        </p>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
