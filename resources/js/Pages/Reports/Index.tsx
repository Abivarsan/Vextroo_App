import Dropdown from '@/Components/Dropdown';
import InputError from '@/Components/InputError';
import ReportLibraryView from '@/Features/Reports/Components/ReportLibraryView';
import {
    getReportDefinition,
    isValidReportCode,
    ReportCategoryId,
    ReportCode,
    ReportDefinition,
} from '@/Features/Reports/reportCatalogue.config';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    BarChart3,
    ChevronDown,
    Download,
    FileSpreadsheet,
    FileText,
    Filter,
    Loader2,
    RefreshCw,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface Column {
    key: string;
    label: string;
}

interface ReportData {
    title: string;
    description?: string;
    columns: Column[];
    rows: Record<string, unknown>[];
}

interface ProjectOption {
    id: number;
    title: string;
    project_code: string;
}

interface ServerFilters {
    code: string;
    project_id: number | null;
    start_date: string;
    end_date: string;
}

interface Props {
    reportCode: string;
    reportData: ReportData;
    projects: ProjectOption[];
    filters: ServerFilters;
}

function getMonthRangeLondon(monthOffset: number): { start: string; end: string } {
    const now = new Date();
    const londonParts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/London',
        year: 'numeric',
        month: '2-digit',
    })
        .format(now)
        .split('-');
    const baseYear = Number(londonParts[0]);
    const baseMonth = Number(londonParts[1]) - 1;

    const first = new Date(Date.UTC(baseYear, baseMonth + monthOffset, 1));
    const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0));

    const fmt = (d: Date) =>
        `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(
            d.getUTCDate()
        ).padStart(2, '0')}`;

    return { start: fmt(first), end: fmt(last) };
}

function isNumericColumnKey(key: string): boolean {
    return (
        key.includes('cost') ||
        key.includes('amount') ||
        key.includes('rcv') ||
        key.includes('margin') ||
        key.includes('profit') ||
        key.includes('gross') ||
        key.includes('net') ||
        key.includes('total') ||
        key.includes('variance') ||
        key.includes('receipts') ||
        key.includes('paid') ||
        key.includes('balance') ||
        key.includes('value') ||
        key.includes('base') ||
        key.includes('overtime') ||
        key.includes('advance') ||
        key.includes('due') ||
        key.includes('settled') ||
        key.includes('outstanding') ||
        key.includes('planned') ||
        key.includes('actual')
    );
}

function hasExplicitCodeInUrl(): boolean {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).has('code');
}

export default function Index({ reportCode, reportData, projects, filters }: Props) {
    const initialHasCode = hasExplicitCodeInUrl();
    const validServerCode: ReportCode = isValidReportCode(reportCode)
        ? (reportCode.toUpperCase() as ReportCode)
        : 'R01';

    // View state: Library vs Selected Report Workspace
    const [viewMode, setViewMode] = useState<'library' | 'workspace'>(
        initialHasCode ? 'workspace' : 'library'
    );
    const [librarySearch, setLibrarySearch] = useState('');
    const [libraryCategory, setLibraryCategory] = useState<ReportCategoryId>('all');

    // Active report & separate Draft vs Applied filters
    const [activeCode, setActiveCode] = useState<ReportCode>(validServerCode);
    const [draftProjectId, setDraftProjectId] = useState<string>(
        filters.project_id ? String(filters.project_id) : ''
    );
    const [draftStartDate, setDraftStartDate] = useState<string>(filters.start_date || '');
    const [draftEndDate, setDraftEndDate] = useState<string>(filters.end_date || '');

    // Tracks whether the currently selected report has been explicitly generated with valid filters
    const [awaitingInitialGeneration, setAwaitingInitialGeneration] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);
    const [requestError, setRequestError] = useState<string | null>(null);
    const requestSeqRef = useRef(0);

    const activeReportDef = useMemo(() => getReportDefinition(activeCode), [activeCode]);

    // Sync local state when server props update (e.g., deep link, Back/Forward, or completed generation)
    useEffect(() => {
        const nextCode: ReportCode = isValidReportCode(reportCode)
            ? (reportCode.toUpperCase() as ReportCode)
            : 'R01';

        setActiveCode(nextCode);
        setDraftProjectId(filters.project_id ? String(filters.project_id) : '');
        setDraftStartDate(filters.start_date || '');
        setDraftEndDate(filters.end_date || '');
        setAwaitingInitialGeneration(false);
        setValidationError(null);
        setRequestError(null);

        if (hasExplicitCodeInUrl()) {
            setViewMode('workspace');
        }
    }, [reportCode, filters.project_id, filters.start_date, filters.end_date]);

    // Handle browser Back/Forward returning to /reports without ?code=
    useEffect(() => {
        const onPopState = () => {
            setViewMode(hasExplicitCodeInUrl() ? 'workspace' : 'library');
        };
        window.addEventListener('popstate', onPopState);
        return () => window.removeEventListener('popstate', onPopState);
    }, []);

    // Applied filters come strictly from server props
    const appliedProjectId = filters.project_id ? String(filters.project_id) : '';
    const appliedStartDate = filters.start_date || '';
    const appliedEndDate = filters.end_date || '';
    const appliedCode = validServerCode;

    // Determine whether draft filters differ from currently applied server filters
    const hasUnappliedChanges = useMemo(() => {
        if (awaitingInitialGeneration || activeCode !== appliedCode) {
            return true;
        }
        if (
            activeReportDef.projectFilter !== 'none' &&
            draftProjectId !== appliedProjectId
        ) {
            return true;
        }
        if (
            activeReportDef.supportsDateRange &&
            (draftStartDate !== appliedStartDate || draftEndDate !== appliedEndDate)
        ) {
            return true;
        }
        return false;
    }, [
        awaitingInitialGeneration,
        activeCode,
        appliedCode,
        activeReportDef.projectFilter,
        activeReportDef.supportsDateRange,
        draftProjectId,
        appliedProjectId,
        draftStartDate,
        appliedStartDate,
        draftEndDate,
        appliedEndDate,
    ]);

    const executeReportRequest = (
        code: ReportCode,
        projectVal: string,
        startVal: string,
        endVal: string
    ) => {
        const def = getReportDefinition(code);
        setValidationError(null);
        setRequestError(null);

        if (def.projectFilter === 'required' && !projectVal) {
            setValidationError('Please select a specific project before generating this report.');
            return;
        }

        if (def.supportsDateRange && startVal && endVal && startVal > endVal) {
            setValidationError('From Date cannot be later than To Date.');
            return;
        }

        const seq = ++requestSeqRef.current;
        setIsGenerating(true);

        const queryParams: Record<string, string | undefined> = {
            code,
        };
        if (def.projectFilter !== 'none' && projectVal) {
            queryParams.project_id = projectVal;
        }
        if (def.supportsDateRange) {
            if (startVal) queryParams.start_date = startVal;
            if (endVal) queryParams.end_date = endVal;
        }

        router.get(route('reports.index'), queryParams, {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
                if (requestSeqRef.current === seq) {
                    setAwaitingInitialGeneration(false);
                    setViewMode('workspace');
                }
            },
            onError: () => {
                if (requestSeqRef.current === seq) {
                    setRequestError('Unable to generate the report. Please verify your filters and try again.');
                }
            },
            onFinish: () => {
                if (requestSeqRef.current === seq) {
                    setIsGenerating(false);
                }
            },
        });
    };

    const handleSelectFromLibrary = (rep: ReportDefinition) => {
        setActiveCode(rep.code);
        setValidationError(null);
        setRequestError(null);
        setViewMode('workspace');

        // For reports requiring a specific project, require deliberate project selection
        if (rep.projectFilter === 'required') {
            setDraftProjectId('');
            setAwaitingInitialGeneration(true);
            return;
        }

        // Clear irrelevant project filter when switching to reports without project filter
        const nextProj = rep.projectFilter === 'optional' ? '' : '';
        setDraftProjectId(nextProj);
        executeReportRequest(rep.code, nextProj, draftStartDate, draftEndDate);
    };

    const handleBackToLibrary = () => {
        setViewMode('library');
        setValidationError(null);
        setRequestError(null);
        if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            url.searchParams.delete('code');
            url.searchParams.delete('project_id');
            url.searchParams.delete('start_date');
            url.searchParams.delete('end_date');
            window.history.replaceState(window.history.state, '', url.toString());
        }
    };

    const handleGenerateSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isGenerating) return;
        executeReportRequest(activeCode, draftProjectId, draftStartDate, draftEndDate);
    };

    // Export URLs strictly use APPLIED server filters (never unapplied draft values)
    const appliedExportParams = useMemo(() => {
        const appliedDef = getReportDefinition(appliedCode);
        const params: Record<string, string | undefined> = { code: appliedCode };
        if (appliedDef.projectFilter !== 'none' && appliedProjectId) {
            params.project_id = appliedProjectId;
        }
        if (appliedDef.supportsDateRange) {
            params.start_date = appliedStartDate;
            params.end_date = appliedEndDate;
        }
        return params;
    }, [appliedCode, appliedProjectId, appliedStartDate, appliedEndDate]);

    const csvExportUrl = route('reports.export', appliedExportParams);
    const pdfExportUrl = route('reports.export-pdf', appliedExportParams);

    const exportsDisabled = isGenerating || hasUnappliedChanges || awaitingInitialGeneration;

    const appliedProjectObj = useMemo(
        () => projects.find((p) => String(p.id) === appliedProjectId) ?? null,
        [projects, appliedProjectId]
    );

    return (
        <AuthenticatedLayout
            header={
                viewMode === 'library' ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <div className="flex items-center gap-2">
                                <BarChart3 aria-hidden="true" className="w-5 h-5 text-[#161616]" />
                                <h1 className="text-xl sm:text-2xl font-black text-[#161616] tracking-tight">
                                    Report Centre
                                </h1>
                            </div>
                            <p className="text-xs sm:text-sm text-[#666666] mt-1">
                                Browse executive, project, workforce, and financial reports with live CSV and PDF exports.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                <button
                                    type="button"
                                    onClick={handleBackToLibrary}
                                    className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-lg border border-[#D1D1D1] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-xs font-bold text-[#161616] transition"
                                >
                                    <ArrowLeft aria-hidden="true" className="w-3.5 h-3.5" />
                                    <span>Back to All Reports</span>
                                </button>
                                <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1]">
                                    {activeReportDef.code}
                                </span>
                                <span className="text-xs font-semibold text-[#666666]">
                                    {activeReportDef.categoryLabel}
                                </span>
                            </div>
                            <h1 className="text-lg sm:text-xl font-extrabold text-[#161616] tracking-tight break-words">
                                {activeReportDef.name}
                            </h1>
                            <p className="text-xs sm:text-sm text-[#666666] mt-0.5">
                                {activeReportDef.description}
                            </p>
                        </div>

                        {/* Applied-Only Export Dropdown */}
                        <div className="flex items-center gap-2 relative z-30 shrink-0">
                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button
                                        type="button"
                                        disabled={exportsDisabled}
                                        title={
                                            exportsDisabled
                                                ? 'Generate the report with your current filters before exporting'
                                                : 'Download report using currently applied filters'
                                        }
                                        className="inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[40px] rounded-xl bg-[#161616] hover:bg-[#2A2A2A] text-[#FFFFFF] px-4 py-2 text-xs sm:text-sm font-bold shadow-sm transition disabled:opacity-45 disabled:cursor-not-allowed"
                                    >
                                        <Download aria-hidden="true" className="w-4 h-4" />
                                        <span>Export Report</span>
                                        <ChevronDown aria-hidden="true" className="w-4 h-4 text-[#A0A0A0]" />
                                    </button>
                                </Dropdown.Trigger>
                                {!exportsDisabled && (
                                    <Dropdown.Content align="right" width="52">
                                        {activeReportDef.supportsCsv && (
                                            <a
                                                href={csvExportUrl}
                                                download
                                                className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-[#161616] hover:bg-[#F5F5F5] transition-colors"
                                            >
                                                <FileSpreadsheet
                                                    aria-hidden="true"
                                                    className="w-4 h-4 text-emerald-600 shrink-0"
                                                />
                                                <span>Download CSV</span>
                                            </a>
                                        )}
                                        {activeReportDef.supportsPdf && (
                                            <a
                                                href={pdfExportUrl}
                                                download
                                                className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-[#161616] hover:bg-[#F5F5F5] transition-colors"
                                            >
                                                <FileText
                                                    aria-hidden="true"
                                                    className="w-4 h-4 text-[#DF0A14] shrink-0"
                                                />
                                                <span>Download PDF</span>
                                            </a>
                                        )}
                                    </Dropdown.Content>
                                )}
                            </Dropdown>
                        </div>
                    </div>
                )
            }
        >
            <Head
                title={
                    viewMode === 'library'
                        ? 'Report Centre'
                        : `Report ${activeReportDef.code} - ${activeReportDef.name}`
                }
            />

            {viewMode === 'library' ? (
                <ReportLibraryView
                    searchQuery={librarySearch}
                    selectedCategory={libraryCategory}
                    onSearchChange={setLibrarySearch}
                    onCategoryChange={setLibraryCategory}
                    onSelectReport={handleSelectFromLibrary}
                />
            ) : (
                <div className="space-y-5 animate-fade-in">
                    {/* Report-Specific Filter Controls (Draft State) */}
                    <form
                        onSubmit={handleGenerateSubmit}
                        className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 sm:p-5 shadow-sm space-y-4"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E5E5E5]">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#555555]">
                                <Filter aria-hidden="true" className="w-3.5 h-3.5" />
                                <span>Report Parameters</span>
                            </div>

                            {activeReportDef.supportsDateRange && (
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const r = getMonthRangeLondon(0);
                                            setDraftStartDate(r.start);
                                            setDraftEndDate(r.end);
                                            setValidationError(null);
                                        }}
                                        className="min-h-[38px] sm:min-h-0 text-xs font-bold px-3 py-1.5 rounded-lg bg-[#F5F5F5] hover:bg-[#EBEBEB] text-[#161616] border border-[#D1D1D1] transition"
                                    >
                                        This Month
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const r = getMonthRangeLondon(-1);
                                            setDraftStartDate(r.start);
                                            setDraftEndDate(r.end);
                                            setValidationError(null);
                                        }}
                                        className="min-h-[38px] sm:min-h-0 text-xs font-bold px-3 py-1.5 rounded-lg bg-[#F5F5F5] hover:bg-[#EBEBEB] text-[#161616] border border-[#D1D1D1] transition"
                                    >
                                        Last Month
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col md:flex-row md:items-end gap-4">
                            {activeReportDef.projectFilter !== 'none' && (
                                <div className="flex-1 min-w-0">
                                    <label
                                        htmlFor="report-project-filter"
                                        className="block text-xs font-bold uppercase text-[#161616] mb-1.5 tracking-wider"
                                    >
                                        Project{' '}
                                        {activeReportDef.projectFilter === 'required' && (
                                            <span className="text-[#DF0A14]">*</span>
                                        )}
                                    </label>
                                    <select
                                        id="report-project-filter"
                                        value={draftProjectId}
                                        onChange={(e) => {
                                            setDraftProjectId(e.target.value);
                                            setValidationError(null);
                                        }}
                                        required={activeReportDef.projectFilter === 'required'}
                                        className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-base sm:text-sm text-[#161616] focus:ring-[#161616] focus:border-[#161616]"
                                    >
                                        <option value="">
                                            {activeReportDef.projectFilter === 'required'
                                                ? 'Select a Project...'
                                                : 'All Projects'}
                                        </option>
                                        {projects.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.project_code} — {p.title}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {activeReportDef.supportsDateRange && (
                                <>
                                    <div className="w-full md:w-44">
                                        <label
                                            htmlFor="report-start-date"
                                            className="block text-xs font-bold uppercase text-[#161616] mb-1.5 tracking-wider"
                                        >
                                            From Date
                                        </label>
                                        <input
                                            id="report-start-date"
                                            type="date"
                                            value={draftStartDate}
                                            onChange={(e) => {
                                                setDraftStartDate(e.target.value);
                                                setValidationError(null);
                                            }}
                                            className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-base sm:text-sm text-[#161616] focus:ring-[#161616] focus:border-[#161616]"
                                        />
                                    </div>
                                    <div className="w-full md:w-44">
                                        <label
                                            htmlFor="report-end-date"
                                            className="block text-xs font-bold uppercase text-[#161616] mb-1.5 tracking-wider"
                                        >
                                            To Date
                                        </label>
                                        <input
                                            id="report-end-date"
                                            type="date"
                                            value={draftEndDate}
                                            onChange={(e) => {
                                                setDraftEndDate(e.target.value);
                                                setValidationError(null);
                                            }}
                                            className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-base sm:text-sm text-[#161616] focus:ring-[#161616] focus:border-[#161616]"
                                        />
                                    </div>
                                </>
                            )}

                            {activeReportDef.projectFilter === 'none' &&
                                !activeReportDef.supportsDateRange && (
                                    <div className="flex-1 text-xs text-[#555555] bg-[#F8F9FA] border border-[#E5E5E5] rounded-xl px-3.5 py-3">
                                        This report aggregates live company-wide data automatically — no
                                        extra filter parameters are required.
                                    </div>
                                )}

                            <button
                                type="submit"
                                disabled={isGenerating}
                                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] rounded-xl text-sm font-bold shadow-md shadow-[#DF0A14]/20 transition disabled:opacity-60 shrink-0"
                            >
                                {isGenerating ? (
                                    <>
                                        <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                                        <span>Generating...</span>
                                    </>
                                ) : (
                                    <>
                                        <RefreshCw aria-hidden="true" className="w-4 h-4" />
                                        <span>Generate Report</span>
                                    </>
                                )}
                            </button>
                        </div>

                        <InputError message={validationError ?? undefined} />

                        {requestError && (
                            <div
                                role="alert"
                                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-[#DF0A14] font-semibold"
                            >
                                {requestError}
                            </div>
                        )}

                        {hasUnappliedChanges && !awaitingInitialGeneration && (
                            <div
                                role="status"
                                className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-900"
                            >
                                <AlertCircle aria-hidden="true" className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                                <span>
                                    <strong>Unapplied filter changes:</strong> Click{' '}
                                    <strong>Generate Report</strong> to refresh the table below. CSV &amp;
                                    PDF exports are paused until regenerated so exports always match the
                                    displayed results.
                                </span>
                            </div>
                        )}
                    </form>

                    {/* Report Results Card */}
                    {awaitingInitialGeneration ? (
                        <div className="bg-[#FFFFFF] border border-dashed border-[#D1D1D1] rounded-2xl p-10 text-center space-y-2 shadow-sm">
                            <p className="text-sm font-bold text-[#161616]">
                                Select a project above and click “Generate Report”
                            </p>
                            <p className="text-xs text-[#666666]">
                                {activeReportDef.code} ({activeReportDef.name}) requires a specific
                                project selection before displaying results.
                            </p>
                        </div>
                    ) : (
                        <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl shadow-sm overflow-hidden">
                            {/* Applied Filter Summary Header */}
                            <div className="p-4 sm:px-5 border-b border-[#D1D1D1] bg-[#FAFAFA] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded bg-[#FFFFFF] text-[#161616] border border-[#D1D1D1]">
                                            {appliedCode}
                                        </span>
                                        <h2 className="font-bold text-sm sm:text-base text-[#161616] break-words">
                                            {reportData.title}
                                        </h2>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#666666]">
                                        <span>
                                            Scope:{' '}
                                            <strong className="text-[#161616]">
                                                {appliedProjectObj
                                                    ? `${appliedProjectObj.project_code} (${appliedProjectObj.title})`
                                                    : 'All Projects / Company-Wide'}
                                            </strong>
                                        </span>
                                        {getReportDefinition(appliedCode).supportsDateRange && (
                                            <span>
                                                · Period:{' '}
                                                <strong className="text-[#161616]">
                                                    {appliedStartDate} to {appliedEndDate}
                                                </strong>
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="text-left sm:text-right shrink-0">
                                    <span className="text-xs font-bold text-[#161616] block">
                                        {reportData.rows?.length || 0}{' '}
                                        {(reportData.rows?.length || 0) === 1 ? 'Record' : 'Records'}
                                    </span>
                                    <span className="text-[11px] text-[#888888]">
                                        Exports regenerate live data
                                    </span>
                                </div>
                            </div>

                            {/* Detailed Report Table */}
                            <div
                                tabIndex={0}
                                aria-label="Report results table"
                                className="overflow-x-auto focus:outline-none focus:ring-2 focus:ring-[#161616]/20"
                            >
                                {!reportData.columns ||
                                reportData.columns.length === 0 ||
                                !reportData.rows ||
                                reportData.rows.length === 0 ? (
                                    <div className="p-12 text-center text-sm text-[#888888]">
                                        No matching records found for the applied report parameters.
                                    </div>
                                ) : (
                                    <table className="min-w-full divide-y divide-[#EBEBEB] text-sm">
                                        <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-semibold">
                                            <tr>
                                                {reportData.columns.map((col) => (
                                                    <th
                                                        key={col.key}
                                                        className={`px-4 py-3 whitespace-nowrap ${
                                                            isNumericColumnKey(col.key)
                                                                ? 'text-right'
                                                                : 'text-left'
                                                        }`}
                                                    >
                                                        {col.label}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#EBEBEB]">
                                            {reportData.rows.map((row, idx) => (
                                                <tr
                                                    key={idx}
                                                    className="hover:bg-[#F9F9F9] transition-colors"
                                                >
                                                    {reportData.columns.map((col) => {
                                                        const val = row[col.key];
                                                        const numeric = isNumericColumnKey(col.key);

                                                        return (
                                                            <td
                                                                key={col.key}
                                                                className={`px-4 py-3 whitespace-nowrap ${
                                                                    numeric
                                                                        ? 'text-right font-medium text-[#161616] tabular-nums'
                                                                        : 'text-left text-[#161616]'
                                                                }`}
                                                            >
                                                                {val !== null && val !== undefined
                                                                    ? String(val)
                                                                    : '—'}
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </AuthenticatedLayout>
    );
}
