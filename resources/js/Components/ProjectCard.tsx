import { Link } from '@inertiajs/react';
import { formatCurrency } from '@/utils/formatters';
import { Building2, ArrowRight, MapPin } from 'lucide-react';

export interface ProjectCardData {
    id: number;
    project_code: string;
    title: string;
    client_name?: string | null;
    client?: { id?: number; name: string } | null;
    site_address?: string | null;
    status: string;
    progress_percent?: number;
    revised_contract_value?: number;
    direct_cost?: number;
    indicative_profit?: number;
    margin_percent?: number | null;
}

interface CardTheme {
    name: string;
    topBorder: string;
    bgGradient: string;
    codeBadge: string;
    iconColor: string;
    hoverBorder: string;
    accentGlow: string;
}

const CARD_THEMES: CardTheme[] = [
    {
        name: 'sapphire',
        topBorder: 'border-t-blue-600',
        bgGradient: 'bg-gradient-to-b from-blue-50/35 via-[#FFFFFF] to-[#FFFFFF]',
        codeBadge: 'bg-blue-50 text-blue-900 border-blue-200/80',
        iconColor: 'text-blue-600',
        hoverBorder: 'hover:border-blue-400',
        accentGlow: 'hover:shadow-blue-500/10',
    },
    {
        name: 'emerald',
        topBorder: 'border-t-emerald-600',
        bgGradient: 'bg-gradient-to-b from-emerald-50/35 via-[#FFFFFF] to-[#FFFFFF]',
        codeBadge: 'bg-emerald-50 text-emerald-900 border-emerald-200/80',
        iconColor: 'text-emerald-600',
        hoverBorder: 'hover:border-emerald-400',
        accentGlow: 'hover:shadow-emerald-500/10',
    },
    {
        name: 'amber',
        topBorder: 'border-t-amber-600',
        bgGradient: 'bg-gradient-to-b from-amber-50/35 via-[#FFFFFF] to-[#FFFFFF]',
        codeBadge: 'bg-amber-50 text-amber-900 border-amber-200/80',
        iconColor: 'text-amber-600',
        hoverBorder: 'hover:border-amber-400',
        accentGlow: 'hover:shadow-amber-500/10',
    },
    {
        name: 'violet',
        topBorder: 'border-t-purple-600',
        bgGradient: 'bg-gradient-to-b from-purple-50/35 via-[#FFFFFF] to-[#FFFFFF]',
        codeBadge: 'bg-purple-50 text-purple-900 border-purple-200/80',
        iconColor: 'text-purple-600',
        hoverBorder: 'hover:border-purple-400',
        accentGlow: 'hover:shadow-purple-500/10',
    },
    {
        name: 'teal',
        topBorder: 'border-t-teal-600',
        bgGradient: 'bg-gradient-to-b from-teal-50/35 via-[#FFFFFF] to-[#FFFFFF]',
        codeBadge: 'bg-teal-50 text-teal-900 border-teal-200/80',
        iconColor: 'text-teal-600',
        hoverBorder: 'hover:border-teal-400',
        accentGlow: 'hover:shadow-teal-500/10',
    },
    {
        name: 'graphite',
        topBorder: 'border-t-slate-700',
        bgGradient: 'bg-gradient-to-b from-slate-100/50 via-[#FFFFFF] to-[#FFFFFF]',
        codeBadge: 'bg-slate-100 text-slate-900 border-slate-300',
        iconColor: 'text-slate-700',
        hoverBorder: 'hover:border-slate-500',
        accentGlow: 'hover:shadow-slate-500/10',
    },
];

interface Props {
    project: ProjectCardData;
    variant?: 'dashboard' | 'detailed';
    className?: string;
}

export default function ProjectCard({ project, variant = 'dashboard', className = '' }: Props) {
    const clientName = project.client_name ?? project.client?.name ?? null;
    const theme = CARD_THEMES[Math.abs(project.id) % CARD_THEMES.length];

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

    // Dashboard clean, spacious, high-readability project card
    if (variant === 'dashboard') {
        return (
            <Link
                href={route('projects.show', project.id)}
                className={`group relative flex flex-col justify-between rounded-2xl ${theme.bgGradient} border border-[#D1D1D1] border-t-4 ${theme.topBorder} p-6 sm:p-7 shadow-sm hover:shadow-xl ${theme.accentGlow} ${theme.hoverBorder} hover:-translate-y-1.5 transition-all duration-200 card-interactive cursor-pointer overflow-hidden ${className}`}
            >
                {/* Top Row: Code & Status */}
                <div>
                    <div className="flex items-center justify-between gap-3">
                        <span
                            className={`font-mono text-sm sm:text-base px-3 py-1.5 rounded-lg border font-extrabold tracking-wider shadow-xs ${theme.codeBadge}`}
                        >
                            {project.project_code}
                        </span>
                        <span
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs sm:text-sm font-extrabold tracking-wide ${getStatusBadge(
                                project.status
                            )}`}
                        >
                            {project.status === 'Active' && (
                                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                            )}
                            {project.status}
                        </span>
                    </div>

                    {/* Title, Client & Site Location */}
                    <div className="mt-4 sm:mt-5 space-y-2.5">
                        <h3 className="font-black text-xl sm:text-2xl text-[#161616] group-hover:text-black transition-colors line-clamp-2 leading-tight tracking-tight">
                            {project.title}
                        </h3>

                        {clientName && (
                            <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-[#4A4A4A]">
                                <Building2 className={`w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 ${theme.iconColor}`} />
                                <span className="truncate">{clientName}</span>
                            </div>
                        )}

                        {project.site_address && (
                            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#777777]">
                                <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#999999] shrink-0" />
                                <span className="truncate">{project.site_address}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Action Cue */}
                <div className="flex items-center justify-between pt-4 mt-6 border-t border-[#E5E5E5]/90 text-sm">
                    <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#777777]">
                        Site 360°
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-black text-sm sm:text-base text-[#161616] group-hover:underline">
                        <span>View Project</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                    </span>
                </div>
            </Link>
        );
    }

    // Detailed variant (with progress & financial overview metrics)
    return (
        <Link
            href={route('projects.show', project.id)}
            className={`group relative flex flex-col justify-between rounded-2xl bg-[#FFFFFF] border border-[#D1D1D1] p-5 sm:p-6 shadow-sm hover:shadow-xl hover:border-[#888888] hover:-translate-y-1 transition-all duration-200 card-interactive cursor-pointer overflow-hidden ${className}`}
        >
            {/* Top Row: Code & Status */}
            <div>
                <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] font-bold tracking-wide">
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
                    <h3 className="font-extrabold text-base sm:text-lg text-[#161616] group-hover:text-black transition-colors line-clamp-2 leading-snug">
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
                {project.progress_percent !== undefined && (
                    <div className="mt-4">
                        <div className="flex justify-between items-center text-xs text-[#666666] mb-1.5">
                            <span className="font-medium">Execution Progress</span>
                            <span className="font-bold text-[#161616]">{project.progress_percent}%</span>
                        </div>
                        <div className="w-full bg-[#E5E5E5] rounded-full h-2 overflow-hidden border border-[#D1D1D1]">
                            <div
                                className="bg-blue-600 h-full rounded-full transition-all duration-300"
                                style={{ width: `${project.progress_percent}%` }}
                            />
                        </div>
                    </div>
                )}

                {/* Financial Metrics Overview */}
                <div className="grid grid-cols-3 gap-2 pt-4 mt-4 border-t border-[#E5E5E5] text-xs">
                    <div>
                        <span className="text-[#888888] uppercase font-bold text-[10px] block truncate">
                            Contract (RCV)
                        </span>
                        <div className="font-bold text-[#161616] text-xs sm:text-sm mt-0.5 truncate">
                            {formatCurrency(project.revised_contract_value ?? 0)}
                        </div>
                    </div>

                    <div>
                        <span className="text-[#888888] uppercase font-bold text-[10px] block truncate">
                            Direct Cost
                        </span>
                        <div className="font-semibold text-[#555555] text-xs sm:text-sm mt-0.5 truncate">
                            {formatCurrency(project.direct_cost ?? 0)}
                        </div>
                    </div>

                    <div>
                        <span className="text-[#888888] uppercase font-bold text-[10px] block truncate">
                            Gross Profit
                        </span>
                        <div className="font-bold text-emerald-700 text-xs sm:text-sm mt-0.5 truncate">
                            {formatCurrency(project.indicative_profit ?? 0)}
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
                <span className="inline-flex items-center gap-1 font-bold text-[#161616] group-hover:underline">
                    View Project <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
            </div>
        </Link>
    );
}
