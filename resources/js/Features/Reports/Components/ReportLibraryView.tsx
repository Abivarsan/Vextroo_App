import {
    REPORT_CATALOGUE,
    REPORT_CATEGORIES,
    ReportCategoryId,
    ReportDefinition,
} from '../reportCatalogue.config';
import { ArrowRight, Search, X } from 'lucide-react';
import { useMemo } from 'react';

interface ReportLibraryViewProps {
    searchQuery: string;
    selectedCategory: ReportCategoryId;
    onSearchChange: (value: string) => void;
    onCategoryChange: (category: ReportCategoryId) => void;
    onSelectReport: (report: ReportDefinition) => void;
}

export default function ReportLibraryView({
    searchQuery,
    selectedCategory,
    onSearchChange,
    onCategoryChange,
    onSelectReport,
}: ReportLibraryViewProps) {
    const filteredReports = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return REPORT_CATALOGUE.filter((rep) => {
            if (selectedCategory !== 'all' && rep.category !== selectedCategory) {
                return false;
            }
            if (!q) return true;
            return (
                rep.name.toLowerCase().includes(q) ||
                rep.code.toLowerCase().includes(q) ||
                rep.description.toLowerCase().includes(q) ||
                rep.categoryLabel.toLowerCase().includes(q)
            );
        });
    }, [searchQuery, selectedCategory]);

    const categoryCounts = useMemo(() => {
        const counts: Record<ReportCategoryId, number> = {
            all: REPORT_CATALOGUE.length,
            overview: 0,
            projects: 0,
            workforce: 0,
            finance: 0,
        };
        for (const r of REPORT_CATALOGUE) {
            counts[r.category] += 1;
        }
        return counts;
    }, []);

    const getFilterBadge = (rep: ReportDefinition): string => {
        if (rep.projectFilter === 'required') return 'Requires Project';
        if (rep.projectFilter === 'optional' && rep.supportsDateRange) {
            return 'Project & Date Range';
        }
        if (rep.supportsDateRange) return 'Date Range';
        if (rep.projectFilter === 'optional') return 'Optional Project';
        return 'Company-Wide';
    };

    return (
        <div className="space-y-5 animate-fade-in">
            {/* Search & Category Filter Bar */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-md">
                        <Search
                            aria-hidden="true"
                            className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        />
                        <input
                            id="report-library-search"
                            type="text"
                            value={searchQuery}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder="Search reports by name, code (e.g. R04), or topic..."
                            aria-label="Search report library"
                            className="w-full min-h-[44px] pl-10 pr-9 py-2 bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-base sm:text-sm text-[#161616] placeholder:text-[#888888] focus:ring-[#161616] focus:border-[#161616]"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => onSearchChange('')}
                                aria-label="Clear report search"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#666666] hover:text-[#161616]"
                            >
                                <X aria-hidden="true" className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    <div className="text-xs font-semibold text-[#666666]">
                        Showing{' '}
                        <strong className="text-[#161616]">
                            {filteredReports.length}
                        </strong>{' '}
                        of {REPORT_CATALOGUE.length} standard reports
                    </div>
                </div>

                {/* Category Filter Pills */}
                <div
                    role="group"
                    aria-label="Filter reports by category"
                    className="flex flex-wrap gap-2"
                >
                    {REPORT_CATEGORIES.map((cat) => {
                        const isActive = selectedCategory === cat.id;
                        return (
                            <button
                                key={cat.id}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => onCategoryChange(cat.id)}
                                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                                    isActive
                                        ? 'bg-[#161616] text-[#FFFFFF] shadow-xs'
                                        : 'bg-[#F8F8F8] text-[#555555] border border-[#D1D1D1] hover:text-[#161616] hover:bg-[#F0F0F0]'
                                }`}
                            >
                                <span>{cat.label}</span>
                                <span
                                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                                        isActive
                                            ? 'bg-[#FFFFFF]/15 text-[#FFFFFF]'
                                            : 'bg-[#FFFFFF] text-[#666666]'
                                    }`}
                                >
                                    {categoryCounts[cat.id]}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Report Cards Grid */}
            {filteredReports.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredReports.map((rep) => {
                        const Icon = rep.icon;
                        return (
                            <button
                                key={rep.code}
                                type="button"
                                onClick={() => onSelectReport(rep)}
                                className="group text-left bg-[#FFFFFF] border border-[#D1D1D1] hover:border-[#161616] rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF0A14]"
                            >
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="inline-flex items-center gap-2">
                                            <span className="p-2 rounded-xl bg-[#F5F5F5] group-hover:bg-[#161616] group-hover:text-[#FFFFFF] text-[#161616] transition-colors">
                                                <Icon aria-hidden="true" className="w-4 h-4" />
                                            </span>
                                            <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1]">
                                                {rep.code}
                                            </span>
                                        </div>
                                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F8F8F8] text-[#666666] border border-[#E5E5E5]">
                                            {getFilterBadge(rep)}
                                        </span>
                                    </div>

                                    <div>
                                        <h2 className="text-sm sm:text-base font-extrabold text-[#161616] group-hover:text-[#DF0A14] transition-colors">
                                            {rep.name}
                                        </h2>
                                        <p className="text-xs text-[#666666] mt-1 leading-relaxed">
                                            {rep.description}
                                        </p>
                                    </div>
                                </div>

                                <div className="pt-3 border-t border-[#E5E5E5] flex items-center justify-between text-xs">
                                    <span className="text-[#888888] font-semibold">
                                        {rep.categoryLabel}
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-bold text-[#161616] group-hover:text-[#DF0A14] transition-colors">
                                        <span>Open Report</span>
                                        <ArrowRight
                                            aria-hidden="true"
                                            className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                                        />
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            ) : (
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-10 text-center space-y-3 shadow-sm">
                    <p className="text-sm font-bold text-[#161616]">
                        No reports match “{searchQuery}” in this category.
                    </p>
                    <p className="text-xs text-[#666666]">
                        Try searching by report code (R01–R12) or reset your search filters.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            onSearchChange('');
                            onCategoryChange('all');
                        }}
                        className="inline-flex items-center gap-1.5 min-h-[40px] bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs font-bold px-4 py-2 rounded-xl"
                    >
                        <X aria-hidden="true" className="w-3.5 h-3.5" />
                        <span>Clear Search &amp; Filters</span>
                    </button>
                </div>
            )}
        </div>
    );
}
