import { Link } from '@inertiajs/react';
import { formatCurrency } from '@/utils/formatters';
import { Building2, ArrowRight } from 'lucide-react';

export interface ProjectCardData {
    id: number;
    project_code: string;
    title: string;
    client_name?: string | null;
    client?: { id?: number; name: string } | null;
    status: string;
    progress_percent: number;
    revised_contract_value: number;
    direct_cost: number;
    indicative_profit: number;
    margin_percent?: number | null;
}

interface Props {
    project: ProjectCardData;
    className?: string;
}

export default function ProjectCard({ project, className = '' }: Props) {
    const clientName = project.client_name ?? project.client?.name ?? null;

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
        <Link
            href={route('projects.show', project.id)}
            className={`group relative flex flex-col justify-between rounded-2xl bg-[#FFFFFF] border border-[#D1D1D1] p-5 sm:p-6 shadow-sm hover:shadow-xl hover:border-[#DF0A14] hover:-translate-y-1 transition-all duration-200 card-interactive cursor-pointer overflow-hidden ${className}`}
        >
            {/* Top Row: Code & Status */}
            <div>
                <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-[#DF0A14]/10 text-[#DF0A14] border border-[#DF0A14]/20 font-bold tracking-wide">
                        {project.project_code}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${getStatusBadge(project.status)}`}>
                        {project.status === 'Active' && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                        )}
                        {project.status}
                    </span>
                </div>

                {/* Title & Client */}
                <div className="mt-3">
                    <h3 className="font-extrabold text-base sm:text-lg text-[#161616] group-hover:text-[#DF0A14] transition-colors line-clamp-2 leading-snug">
                        {project.title}
                    </h3>
                    {clientName && (
                        <div className="flex items-center gap-1.5 text-xs text-[#666666] mt-1">
                            <Building2 className="w-3.5 h-3.5 text-[#888888] shrink-0" />
                            <span className="truncate">{clientName}</span>
                        </div>
                    )}
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                    <div className="flex justify-between items-center text-xs text-[#666666] mb-1.5">
                        <span className="font-medium">Execution Progress</span>
                        <span className="font-bold text-[#161616]">{project.progress_percent}%</span>
                    </div>
                    <div className="w-full bg-[#E5E5E5] rounded-full h-2 overflow-hidden border border-[#D1D1D1]">
                        <div
                            className="bg-gradient-to-r from-[#DF0A14] to-red-500 h-full rounded-full transition-all duration-300"
                            style={{ width: `${project.progress_percent}%` }}
                        />
                    </div>
                </div>

                {/* Financial Metrics Overview */}
                <div className="grid grid-cols-3 gap-2 pt-4 mt-4 border-t border-[#E5E5E5] text-xs">
                    <div>
                        <span className="text-[#888888] uppercase font-bold text-[10px] block truncate">
                            Contract (RCV)
                        </span>
                        <div className="font-bold text-[#161616] text-xs sm:text-sm mt-0.5 truncate">
                            {formatCurrency(project.revised_contract_value)}
                        </div>
                    </div>

                    <div>
                        <span className="text-[#888888] uppercase font-bold text-[10px] block truncate">
                            Direct Cost
                        </span>
                        <div className="font-semibold text-[#555555] text-xs sm:text-sm mt-0.5 truncate">
                            {formatCurrency(project.direct_cost)}
                        </div>
                    </div>

                    <div>
                        <span className="text-[#888888] uppercase font-bold text-[10px] block truncate">
                            Gross Profit
                        </span>
                        <div className="font-bold text-emerald-700 text-xs sm:text-sm mt-0.5 truncate">
                            {formatCurrency(project.indicative_profit)}
                        </div>
                        {project.margin_percent !== null && project.margin_percent !== undefined && (
                            <div className="text-[10px] text-[#666666] font-medium truncate">
                                {project.margin_percent}% margin
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Footer Cue */}
            <div className="flex items-center justify-between pt-3 mt-4 border-t border-[#E5E5E5] text-xs">
                <span className="text-[11px] font-semibold text-[#888888] uppercase tracking-wider">
                    Site 360°
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-[#DF0A14] group-hover:underline">
                    View Project <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
            </div>
        </Link>
    );
}
