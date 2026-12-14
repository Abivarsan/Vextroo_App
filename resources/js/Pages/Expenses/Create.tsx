import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import ExpenseReviewModal, {
    ReviewExpenseLine,
} from '@/Features/Expenses/Components/ExpenseReviewModal';
import ReceiptAttachmentField from '@/Features/Expenses/Components/ReceiptAttachmentField';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatCurrency, getLondonTodayDate } from '@/utils/formatters';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Building2,
    CheckCircle2,
    Eye,
    FolderKanban,
    Layers,
    Plus,
    Receipt,
    SlidersHorizontal,
    Store,
    Trash2,
    Zap,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface VendorOption {
    id: number;
    name: string;
}

interface ProjectOption {
    id: number;
    title: string;
    project_code: string;
}

interface Props {
    vendors: VendorOption[];
    projects: ProjectOption[];
    suggestedCode: string;
    selectedProjectId?: number | null;
}

interface ExpenseLineFormRow {
    uid: string;
    project_id: string;
    description: string;
    quantity: string;
    unit_price: string;
    is_overhead: boolean;
}

interface ExpenseFormData {
    expense_code: string;
    expense_date: string;
    vendor_id: string;
    vendor_name_adhoc: string;
    state: 'Posted' | 'Draft';
    invoice_no: string;
    tax_amount: string;
    notes: string;
    receipt_file: File | null;
    lines: ExpenseLineFormRow[];
}

function roundCurrency(value: number): number {
    if (!Number.isFinite(value)) return 0;
    return Math.round((value + Number.EPSILON) * 100) / 100;
}

function parseNumericInput(value: string): number | null {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
}

function calculateLineSubtotal(line: ExpenseLineFormRow): number {
    const qty = parseNumericInput(line.quantity);
    const price = parseNumericInput(line.unit_price);
    if (qty === null || price === null || qty < 0 || price < 0) {
        return 0;
    }
    return roundCurrency(qty * price);
}

const ADVANCED_ERROR_KEYS = ['state', 'invoice_no', 'tax_amount', 'notes'] as const;

export default function Create({
    vendors,
    projects,
    suggestedCode,
    selectedProjectId = null,
}: Props) {
    const lineCounterRef = useRef(1);
    const createLineUid = () => {
        lineCounterRef.current += 1;
        return `line-${lineCounterRef.current}`;
    };

    const hasExistingVendors = vendors.length > 0;
    const contextualProject = useMemo(
        () =>
            selectedProjectId
                ? projects.find((p) => p.id === selectedProjectId) ?? null
                : null,
        [projects, selectedProjectId]
    );

    // Context A: preserve explicit selectedProjectId; Context B: require deliberate selection
    const initialProjectId = contextualProject
        ? String(contextualProject.id)
        : '';

    const [isAdvancedMode, setIsAdvancedMode] = useState(false);
    const [useCustomVendor, setUseCustomVendor] = useState(!hasExistingVendors);
    const [showReviewModal, setShowReviewModal] = useState(false);

    const { data, setData, post, processing, progress, errors, transform } =
        useForm<ExpenseFormData>({
            expense_code: suggestedCode,
            expense_date: getLondonTodayDate(),
            vendor_id: '',
            vendor_name_adhoc: '',
            state: 'Posted',
            invoice_no: '',
            tax_amount: '0.00',
            notes: '',
            receipt_file: null,
            lines: [
                {
                    uid: 'line-1',
                    project_id: initialProjectId,
                    description: '',
                    quantity: '1',
                    unit_price: '',
                    is_overhead: false,
                },
            ],
        });

    const formErrors = errors as Record<string, string | undefined>;

    const hasAdvancedErrors = useMemo(() => {
        if (ADVANCED_ERROR_KEYS.some((key) => Boolean(formErrors[key]))) {
            return true;
        }
        return Object.keys(formErrors).some((key) => {
            const match = /^lines\.(\d+)\./.exec(key);
            return match ? Number(match[1]) > 0 : false;
        });
    }, [formErrors]);

    // Auto-switch to Advanced mode when a validation error belongs to an advanced field or secondary line
    useEffect(() => {
        if (hasAdvancedErrors) {
            setIsAdvancedMode(true);
        }
    }, [hasAdvancedErrors]);

    // Preserve custom vendor mode if ad-hoc vendor has a validation error
    useEffect(() => {
        if (formErrors.vendor_name_adhoc) {
            setUseCustomVendor(true);
        }
    }, [formErrors.vendor_name_adhoc]);

    // Single-source-of-truth line helpers
    const addLine = () => {
        const defaultProj = data.lines[0]?.is_overhead
            ? ''
            : data.lines[0]?.project_id || initialProjectId;

        setData('lines', [
            ...data.lines,
            {
                uid: createLineUid(),
                project_id: defaultProj,
                description: '',
                quantity: '1',
                unit_price: '',
                is_overhead: false,
            },
        ]);
    };

    const removeLine = (uid: string) => {
        if (data.lines.length <= 1) return;
        setData(
            'lines',
            data.lines.filter((l) => l.uid !== uid)
        );
    };

    const updateLine = (
        uid: string,
        patch: Partial<Omit<ExpenseLineFormRow, 'uid'>>
    ) => {
        setData(
            'lines',
            data.lines.map((line) =>
                line.uid === uid ? { ...line, ...patch } : line
            )
        );
    };

    // Financial totals mirroring CurrencyMath in CreateExpenseAction.php
    const lineSubtotals = useMemo(
        () => data.lines.map((line) => calculateLineSubtotal(line)),
        [data.lines]
    );

    const subtotal = useMemo(
        () =>
            lineSubtotals.reduce(
                (acc, lineTotal) => roundCurrency(acc + lineTotal),
                0
            ),
        [lineSubtotals]
    );

    const parsedTax = useMemo(() => {
        const val = parseNumericInput(data.tax_amount);
        return val !== null && val >= 0 ? roundCurrency(val) : 0;
    }, [data.tax_amount]);

    const grandTotal = useMemo(
        () => roundCurrency(subtotal + parsedTax),
        [subtotal, parsedTax]
    );

    const primaryLine = data.lines[0];
    const hasMultipleLines = data.lines.length > 1;

    const getProjectLabel = (projectId: string, isOverhead: boolean) => {
        if (isOverhead) return 'General Company Overhead';
        if (!projectId) return 'Not selected';
        const proj = projects.find((p) => String(p.id) === String(projectId));
        return proj ? `${proj.project_code} — ${proj.title}` : `Project #${projectId}`;
    };

    const allocationSummary = useMemo(() => {
        const labels = Array.from(
            new Set(
                data.lines.map((line) =>
                    getProjectLabel(line.project_id, line.is_overhead)
                )
            )
        );
        if (labels.length === 1) return labels[0];
        return `Multi-allocation (${labels.length} targets)`;
    }, [data.lines, projects]);

    const selectedVendor = useMemo(
        () => vendors.find((v) => String(v.id) === String(data.vendor_id)) ?? null,
        [vendors, data.vendor_id]
    );

    const vendorDisplay = useMemo(() => {
        if (selectedVendor) return selectedVendor.name;
        if (data.vendor_name_adhoc.trim()) {
            return `${data.vendor_name_adhoc.trim()} (Custom Store)`;
        }
        return 'Unspecified / Ad-hoc';
    }, [selectedVendor, data.vendor_name_adhoc]);

    const activeAdvancedIndicators = useMemo(() => {
        const badges: string[] = [];
        if (parsedTax > 0) badges.push(`Tax ${formatCurrency(parsedTax)}`);
        if (data.invoice_no.trim()) badges.push(`Invoice #${data.invoice_no.trim()}`);
        if (data.state === 'Draft') badges.push('Draft State');
        if (data.notes.trim()) badges.push('Notes added');
        return badges;
    }, [parsedTax, data.invoice_no, data.state, data.notes]);

    const reviewLines: ReviewExpenseLine[] = useMemo(
        () =>
            data.lines.map((line, index) => ({
                uid: line.uid,
                allocationLabel: getProjectLabel(line.project_id, line.is_overhead),
                description: line.description,
                quantity: line.quantity,
                unitPrice: line.unit_price,
                lineSubtotal: lineSubtotals[index] ?? 0,
            })),
        [data.lines, lineSubtotals, projects]
    );

    const backHref = selectedProjectId
        ? route('projects.show', selectedProjectId)
        : route('expenses.index');

    const handleOpenReview = (e: React.FormEvent) => {
        e.preventDefault();
        if (processing) return;
        setShowReviewModal(true);
    };

    const handleConfirmSubmit = () => {
        if (processing) return;

        transform((formData) => ({
            expense_code: formData.expense_code,
            expense_date: formData.expense_date,
            vendor_id: formData.vendor_id || '',
            vendor_name_adhoc: formData.vendor_name_adhoc || '',
            state: formData.state,
            invoice_no: formData.invoice_no || '',
            tax_amount: formData.tax_amount === '' ? '0.00' : formData.tax_amount,
            notes: formData.notes || '',
            receipt_file: formData.receipt_file,
            lines: formData.lines.map((line) => ({
                project_id: line.is_overhead ? '' : line.project_id || '',
                description: line.description,
                quantity: line.quantity,
                unit_price: line.unit_price,
                is_overhead: line.is_overhead,
            })),
        }));

        post(route('expenses.store'), {
            forceFormData: true,
            preserveScroll: true,
            onError: () => {
                setShowReviewModal(false);
            },
        });
    };

    const toggleVendorMode = () => {
        if (!hasExistingVendors) return;
        if (!useCustomVendor) {
            setUseCustomVendor(true);
            setData('vendor_id', '');
        } else {
            setUseCustomVendor(false);
            setData('vendor_name_adhoc', '');
        }
    };

    const hasAnyValidationErrors = Object.keys(formErrors).length > 0;

    return (
        <AuthenticatedLayout
            header={
                /* Section A — Page Header */
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                        <Link
                            href={backHref}
                            aria-label={
                                selectedProjectId
                                    ? 'Back to project'
                                    : 'Back to expenses'
                            }
                            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] text-[#666666] hover:text-[#161616] hover:bg-[#F5F5F5] transition shrink-0"
                        >
                            <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                        </Link>
                        <div className="min-w-0">
                            <h1 className="text-lg sm:text-xl font-extrabold text-[#161616] flex items-center gap-2">
                                <Receipt aria-hidden="true" className="w-5 h-5 text-[#161616] shrink-0" />
                                <span className="truncate">Log Expense</span>
                            </h1>
                            <p className="text-xs text-[#666666] mt-0.5">
                                Record a site purchase, supplier invoice, or overhead expense.
                            </p>
                        </div>
                    </div>

                    {/* Mode Switcher: Quick Entry vs Advanced */}
                    <div
                        role="group"
                        aria-label="Expense entry mode"
                        className="inline-flex items-center rounded-xl bg-[#F0F0F0] p-1 border border-[#D1D1D1] self-start sm:self-auto shrink-0"
                    >
                        <button
                            type="button"
                            onClick={() => setIsAdvancedMode(false)}
                            aria-pressed={!isAdvancedMode}
                            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                                !isAdvancedMode
                                    ? 'bg-[#161616] text-[#FFFFFF] shadow-xs'
                                    : 'text-[#555555] hover:text-[#161616]'
                            }`}
                        >
                            <Zap aria-hidden="true" className="w-3.5 h-3.5" />
                            <span>Quick Entry</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsAdvancedMode(true)}
                            aria-pressed={isAdvancedMode}
                            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                                isAdvancedMode
                                    ? 'bg-[#161616] text-[#FFFFFF] shadow-xs'
                                    : 'text-[#555555] hover:text-[#161616]'
                            }`}
                        >
                            <SlidersHorizontal aria-hidden="true" className="w-3.5 h-3.5" />
                            <span>Advanced</span>
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Log Expense" />

            <form
                onSubmit={handleOpenReview}
                className="max-w-4xl mx-auto space-y-5"
            >
                {/* Validation Summary Banner */}
                {hasAnyValidationErrors && (
                    <div
                        role="alert"
                        className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 flex items-start gap-2.5 text-xs text-[#DF0A14]"
                    >
                        <AlertCircle aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                            <strong className="font-bold">
                                Please review the highlighted fields below.
                            </strong>{' '}
                            Your entered values and receipt attachment have been preserved.
                        </div>
                    </div>
                )}

                {/* Contextual Project Banner (Context A) */}
                {contextualProject && (
                    <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-blue-900">
                        <div className="flex items-center gap-2">
                            <FolderKanban aria-hidden="true" className="w-4 h-4 text-blue-700 shrink-0" />
                            <span>
                                Logging expense for{' '}
                                <strong className="font-bold">
                                    {contextualProject.project_code} — {contextualProject.title}
                                </strong>
                            </span>
                        </div>
                    </div>
                )}

                {/* Section B — Expense Context */}
                <section
                    aria-label="Expense context"
                    className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-5 sm:p-6 shadow-sm space-y-5"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E5E5]">
                        <div>
                            <h2 className="text-sm sm:text-base font-bold text-[#161616]">
                                Expense Context
                            </h2>
                            <p className="text-xs text-[#666666] mt-0.5">
                                Choose project or overhead allocation, purchase date, supplier, and voucher code.
                            </p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#666666]">
                            <span className="text-[#DF0A14]">*</span> Required
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Project / Overhead Allocation (visible in Quick Entry when single-line) */}
                        {!isAdvancedMode && !hasMultipleLines && (
                            <div className="md:col-span-2">
                                <InputLabel htmlFor="quick-project-select" className="mb-1.5">
                                    Project / Allocation <span className="text-[#DF0A14]">*</span>
                                </InputLabel>
                                <select
                                    id="quick-project-select"
                                    value={
                                        primaryLine.is_overhead
                                            ? 'OVERHEAD'
                                            : primaryLine.project_id
                                    }
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val === 'OVERHEAD') {
                                            updateLine(primaryLine.uid, {
                                                is_overhead: true,
                                                project_id: '',
                                            });
                                        } else {
                                            updateLine(primaryLine.uid, {
                                                is_overhead: false,
                                                project_id: val,
                                            });
                                        }
                                    }}
                                    required
                                    className={`w-full min-h-[44px] bg-[#FFFFFF] border text-[#161616] rounded-xl text-sm font-semibold focus:ring-[#161616] focus:border-[#161616] ${
                                        formErrors['lines.0.project_id']
                                            ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                            : 'border-[#D1D1D1]'
                                    }`}
                                >
                                    <option value="">
                                        Select a Project or Company Overhead...
                                    </option>
                                    {projects.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.project_code} — {p.title}
                                        </option>
                                    ))}
                                    <option value="OVERHEAD">
                                        General Company Overhead (Non-Project)
                                    </option>
                                </select>
                                {(primaryLine.project_id || primaryLine.is_overhead) && (
                                    <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F5F5F5] border border-[#D1D1D1] text-xs font-semibold text-[#161616]">
                                        <Building2 aria-hidden="true" className="w-3.5 h-3.5 text-[#666666] shrink-0" />
                                        <span>
                                            {primaryLine.is_overhead
                                                ? 'Allocated to: General Company Overhead (Non-Project)'
                                                : `Allocated to: ${getProjectLabel(primaryLine.project_id, false)}`}
                                        </span>
                                    </div>
                                )}
                                <InputError message={formErrors['lines.0.project_id']} />
                            </div>
                        )}

                        {/* Expense Date */}
                        <div>
                            <InputLabel htmlFor="expense-date" className="mb-1.5">
                                Expense Date <span className="text-[#DF0A14]">*</span>
                            </InputLabel>
                            <input
                                id="expense-date"
                                type="date"
                                value={data.expense_date}
                                onChange={(e) => setData('expense_date', e.target.value)}
                                required
                                className={`w-full min-h-[44px] bg-[#FFFFFF] border text-[#161616] rounded-xl text-sm font-medium focus:ring-[#161616] focus:border-[#161616] ${
                                    formErrors.expense_date
                                        ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                        : 'border-[#D1D1D1]'
                                }`}
                            />
                            <InputError message={formErrors.expense_date} />
                        </div>

                        {/* Suggested Expense Code */}
                        <div>
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                <InputLabel htmlFor="expense-code">
                                    Expense Code <span className="text-[#DF0A14]">*</span>
                                </InputLabel>
                                <span className="text-[11px] font-medium text-[#666666]">
                                    Auto-suggested
                                </span>
                            </div>
                            <input
                                id="expense-code"
                                type="text"
                                value={data.expense_code}
                                onChange={(e) => setData('expense_code', e.target.value)}
                                required
                                className={`w-full min-h-[44px] bg-[#FFFFFF] border text-[#161616] rounded-xl text-sm font-mono focus:ring-[#161616] focus:border-[#161616] ${
                                    formErrors.expense_code
                                        ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                        : 'border-[#D1D1D1]'
                                }`}
                            />
                            <InputError message={formErrors.expense_code} />
                        </div>

                        {/* Vendor Selection */}
                        <div className="md:col-span-2">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                <InputLabel
                                    htmlFor={
                                        useCustomVendor
                                            ? 'vendor-name-adhoc'
                                            : 'vendor-select'
                                    }
                                >
                                    Vendor / Store
                                </InputLabel>
                                {hasExistingVendors && (
                                    <button
                                        type="button"
                                        onClick={toggleVendorMode}
                                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#161616] hover:text-[#DF0A14] transition py-0.5 px-2 rounded-lg hover:bg-[#F5F5F5]"
                                    >
                                        {useCustomVendor ? (
                                            <>
                                                <Store aria-hidden="true" className="w-3.5 h-3.5" />
                                                <span>Select Saved Vendor</span>
                                            </>
                                        ) : (
                                            <>
                                                <Plus aria-hidden="true" className="w-3.5 h-3.5" />
                                                <span>Enter Custom Store Name</span>
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>

                            {!useCustomVendor ? (
                                <div>
                                    <select
                                        id="vendor-select"
                                        value={data.vendor_id}
                                        onChange={(e) => {
                                            setData((prev) => ({
                                                ...prev,
                                                vendor_id: e.target.value,
                                                vendor_name_adhoc: '',
                                            }));
                                        }}
                                        className={`w-full min-h-[44px] bg-[#FFFFFF] border text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616] ${
                                            formErrors.vendor_id
                                                ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                                : 'border-[#D1D1D1]'
                                        }`}
                                    >
                                        <option value="">
                                            Select a registered vendor (optional)...
                                        </option>
                                        {vendors.map((v) => (
                                            <option key={v.id} value={v.id}>
                                                {v.name}
                                            </option>
                                        ))}
                                    </select>
                                    {selectedVendor && (
                                        <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F5F5F5] border border-[#D1D1D1] text-xs font-semibold text-[#161616]">
                                            <Store aria-hidden="true" className="w-3.5 h-3.5 text-[#666666] shrink-0" />
                                            <span>Selected vendor: {selectedVendor.name}</span>
                                        </div>
                                    )}
                                    <InputError message={formErrors.vendor_id} />
                                </div>
                            ) : (
                                <div>
                                    <input
                                        id="vendor-name-adhoc"
                                        type="text"
                                        value={data.vendor_name_adhoc}
                                        onChange={(e) => {
                                            setData((prev) => ({
                                                ...prev,
                                                vendor_name_adhoc: e.target.value,
                                                vendor_id: '',
                                            }));
                                        }}
                                        placeholder="Type store or supplier name (e.g. Wickes, Shell Fuel, Local Hardware)..."
                                        className={`w-full min-h-[44px] bg-[#FFFFFF] border text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616] ${
                                            formErrors.vendor_name_adhoc
                                                ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                                : 'border-[#D1D1D1]'
                                        }`}
                                    />
                                    <p className="text-xs text-[#666666] mt-1">
                                        {hasExistingVendors
                                            ? 'Recorded as an ad-hoc store name on this voucher without duplicating saved vendors.'
                                            : 'No saved vendors found yet. Enter a store or supplier name for this voucher.'}
                                    </p>
                                    <InputError message={formErrors.vendor_name_adhoc} />
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Section C — Expense Details (Quick Entry vs Advanced) */}
                {!isAdvancedMode ? (
                    <section
                        aria-label="Quick entry expense details"
                        className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-5 sm:p-6 shadow-sm space-y-5"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E5E5]">
                            <div>
                                <h2 className="text-sm sm:text-base font-bold text-[#161616]">
                                    Expense Details
                                </h2>
                                <p className="text-xs text-[#666666] mt-0.5">
                                    Enter item description, quantity, and unit price.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsAdvancedMode(true)}
                                className="text-xs font-bold text-[#DF0A14] hover:underline"
                            >
                                Need multiple lines, VAT, or Draft? Switch to Advanced
                            </button>
                        </div>

                        {/* Active Advanced Options Indicator */}
                        {activeAdvancedIndicators.length > 0 && (
                            <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
                                <div className="flex flex-wrap items-center gap-2">
                                    <strong className="font-bold">Advanced options active:</strong>
                                    {activeAdvancedIndicators.map((badge) => (
                                        <span
                                            key={badge}
                                            className="px-2 py-0.5 rounded-full bg-[#FFFFFF] border border-amber-200 font-semibold"
                                        >
                                            {badge}
                                        </span>
                                    ))}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsAdvancedMode(true)}
                                    className="font-bold underline shrink-0"
                                >
                                    Edit in Advanced
                                </button>
                            </div>
                        )}

                        {hasMultipleLines ? (
                            /* Multi-Line Safeguard in Quick Entry */
                            <div className="rounded-xl border border-[#D1D1D1] bg-[#F8F9FA] p-4 sm:p-5 space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex items-start gap-2.5">
                                        <Layers
                                            aria-hidden="true"
                                            className="w-5 h-5 text-[#161616] shrink-0 mt-0.5"
                                        />
                                        <div>
                                            <h3 className="text-sm font-bold text-[#161616]">
                                                {data.lines.length} Expense Lines Configured
                                            </h3>
                                            <p className="text-xs text-[#666666] mt-0.5">
                                                All {data.lines.length} lines ({formatCurrency(subtotal)} subtotal) are preserved. Switch to Advanced mode to edit individual lines.
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setIsAdvancedMode(true)}
                                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-xl bg-[#161616] hover:bg-black text-xs font-bold text-[#FFFFFF] transition shrink-0"
                                    >
                                        <SlidersHorizontal aria-hidden="true" className="w-3.5 h-3.5" />
                                        <span>Edit Lines in Advanced Mode</span>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                                <div className="sm:col-span-6">
                                    <InputLabel htmlFor="quick-description" className="mb-1.5">
                                        Expense Description
                                    </InputLabel>
                                    <input
                                        id="quick-description"
                                        type="text"
                                        value={primaryLine.description}
                                        onChange={(e) =>
                                            updateLine(primaryLine.uid, {
                                                description: e.target.value,
                                            })
                                        }
                                        placeholder="e.g. Timber, site supplies, transport, tool purchase..."
                                        className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                    />
                                    <InputError message={formErrors['lines.0.description']} />
                                </div>

                                <div className="sm:col-span-2">
                                    <InputLabel htmlFor="quick-quantity" className="mb-1.5">
                                        Qty <span className="text-[#DF0A14]">*</span>
                                    </InputLabel>
                                    <input
                                        id="quick-quantity"
                                        type="number"
                                        inputMode="decimal"
                                        step="0.01"
                                        min="0.01"
                                        value={primaryLine.quantity}
                                        onChange={(e) =>
                                            updateLine(primaryLine.uid, {
                                                quantity: e.target.value,
                                            })
                                        }
                                        required
                                        className={`w-full min-h-[44px] bg-[#FFFFFF] border text-[#161616] rounded-xl text-sm font-semibold tabular-nums focus:ring-[#161616] focus:border-[#161616] ${
                                            formErrors['lines.0.quantity']
                                                ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                                : 'border-[#D1D1D1]'
                                        }`}
                                    />
                                    <InputError message={formErrors['lines.0.quantity']} />
                                </div>

                                <div className="sm:col-span-2">
                                    <InputLabel htmlFor="quick-unit-price" className="mb-1.5">
                                        Unit Price (£) <span className="text-[#DF0A14]">*</span>
                                    </InputLabel>
                                    <input
                                        id="quick-unit-price"
                                        type="number"
                                        inputMode="decimal"
                                        step="0.01"
                                        min="0"
                                        placeholder="0.00"
                                        value={primaryLine.unit_price}
                                        onChange={(e) =>
                                            updateLine(primaryLine.uid, {
                                                unit_price: e.target.value,
                                            })
                                        }
                                        required
                                        className={`w-full min-h-[44px] bg-[#FFFFFF] border text-[#161616] placeholder:text-[#888888] rounded-xl text-sm font-bold tabular-nums focus:ring-[#161616] focus:border-[#161616] ${
                                            formErrors['lines.0.unit_price']
                                                ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                                : 'border-[#D1D1D1]'
                                        }`}
                                    />
                                    <InputError message={formErrors['lines.0.unit_price']} />
                                </div>

                                <div className="sm:col-span-2">
                                    <span className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1.5">
                                        Line Subtotal
                                    </span>
                                    <div className="min-h-[44px] px-3 rounded-xl bg-[#F8F9FA] border border-[#E5E5E5] flex items-center justify-end font-extrabold text-sm text-[#161616] tabular-nums">
                                        {formatCurrency(lineSubtotals[0] ?? 0)}
                                    </div>
                                </div>
                            </div>
                        )}
                    </section>
                ) : (
                    /* Advanced Mode — Multi-Line Allocations & Voucher Financial Options */
                    <div className="space-y-5">
                        {/* Advanced Expense Lines */}
                        <section
                            aria-label="Multi-line expense allocations"
                            className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
                        >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E5E5E5]">
                                <div>
                                    <h2 className="text-sm sm:text-base font-bold text-[#161616]">
                                        Expense Line Allocations ({data.lines.length})
                                    </h2>
                                    <p className="text-xs text-[#666666] mt-0.5">
                                        Split a single voucher across multiple items, projects, or company overhead.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={addLine}
                                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs font-bold px-3.5 py-2 rounded-xl transition shrink-0"
                                >
                                    <Plus aria-hidden="true" className="w-3.5 h-3.5" />
                                    <span>Add Expense Line</span>
                                </button>
                            </div>

                            <InputError message={formErrors.lines} />

                            <div className="space-y-3">
                                {data.lines.map((line, index) => (
                                    <div
                                        key={line.uid}
                                        className="p-4 bg-[#F8F9FA] rounded-xl border border-[#D1D1D1] space-y-3"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-bold uppercase tracking-wider text-[#555555]">
                                                Line {index + 1}
                                            </span>
                                            <div className="flex items-center gap-3">
                                                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#555555] cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={line.is_overhead}
                                                        onChange={(e) =>
                                                            updateLine(line.uid, {
                                                                is_overhead: e.target.checked,
                                                                project_id: e.target.checked
                                                                    ? ''
                                                                    : line.project_id,
                                                            })
                                                        }
                                                        className="rounded border-[#D1D1D1] text-[#161616] focus:ring-[#161616]"
                                                    />
                                                    <span>Company Overhead</span>
                                                </label>
                                                {data.lines.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeLine(line.uid)}
                                                        aria-label={`Remove expense line ${index + 1}`}
                                                        className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-lg text-[#DF0A14] hover:bg-red-50 transition"
                                                    >
                                                        <Trash2 aria-hidden="true" className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                                            <div className="sm:col-span-3">
                                                <label
                                                    htmlFor={`line-project-${line.uid}`}
                                                    className="block text-[11px] font-bold uppercase text-[#555555] mb-1"
                                                >
                                                    Target Project
                                                </label>
                                                <select
                                                    id={`line-project-${line.uid}`}
                                                    disabled={line.is_overhead}
                                                    value={line.is_overhead ? '' : line.project_id}
                                                    onChange={(e) =>
                                                        updateLine(line.uid, {
                                                            project_id: e.target.value,
                                                        })
                                                    }
                                                    required={!line.is_overhead}
                                                    className="w-full min-h-[44px] sm:min-h-[40px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-xs sm:text-sm disabled:opacity-50 focus:ring-[#161616] focus:border-[#161616]"
                                                >
                                                    <option value="">
                                                        {line.is_overhead
                                                            ? 'Non-Project Overhead'
                                                            : 'Select a Project...'}
                                                    </option>
                                                    {projects.map((p) => (
                                                        <option key={p.id} value={p.id}>
                                                            {p.project_code} — {p.title}
                                                        </option>
                                                    ))}
                                                </select>
                                                <InputError
                                                    message={formErrors[`lines.${index}.project_id`]}
                                                />
                                            </div>

                                            <div className="sm:col-span-3">
                                                <label
                                                    htmlFor={`line-desc-${line.uid}`}
                                                    className="block text-[11px] font-bold uppercase text-[#555555] mb-1"
                                                >
                                                    Description
                                                </label>
                                                <input
                                                    id={`line-desc-${line.uid}`}
                                                    type="text"
                                                    value={line.description}
                                                    onChange={(e) =>
                                                        updateLine(line.uid, {
                                                            description: e.target.value,
                                                        })
                                                    }
                                                    placeholder="Item or service..."
                                                    className="w-full min-h-[44px] sm:min-h-[40px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-xs sm:text-sm focus:ring-[#161616] focus:border-[#161616]"
                                                />
                                                <InputError
                                                    message={formErrors[`lines.${index}.description`]}
                                                />
                                            </div>

                                            <div className="sm:col-span-2">
                                                <label
                                                    htmlFor={`line-qty-${line.uid}`}
                                                    className="block text-[11px] font-bold uppercase text-[#555555] mb-1"
                                                >
                                                    Qty *
                                                </label>
                                                <input
                                                    id={`line-qty-${line.uid}`}
                                                    type="number"
                                                    inputMode="decimal"
                                                    step="0.01"
                                                    min="0.01"
                                                    value={line.quantity}
                                                    onChange={(e) =>
                                                        updateLine(line.uid, {
                                                            quantity: e.target.value,
                                                        })
                                                    }
                                                    required
                                                    className="w-full min-h-[44px] sm:min-h-[40px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-xs sm:text-sm tabular-nums focus:ring-[#161616] focus:border-[#161616]"
                                                />
                                                <InputError
                                                    message={formErrors[`lines.${index}.quantity`]}
                                                />
                                            </div>

                                            <div className="sm:col-span-2">
                                                <label
                                                    htmlFor={`line-price-${line.uid}`}
                                                    className="block text-[11px] font-bold uppercase text-[#555555] mb-1"
                                                >
                                                    Unit Price (£) *
                                                </label>
                                                <input
                                                    id={`line-price-${line.uid}`}
                                                    type="number"
                                                    inputMode="decimal"
                                                    step="0.01"
                                                    min="0"
                                                    placeholder="0.00"
                                                    value={line.unit_price}
                                                    onChange={(e) =>
                                                        updateLine(line.uid, {
                                                            unit_price: e.target.value,
                                                        })
                                                    }
                                                    required
                                                    className="w-full min-h-[44px] sm:min-h-[40px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-xs sm:text-sm font-semibold tabular-nums focus:ring-[#161616] focus:border-[#161616]"
                                                />
                                                <InputError
                                                    message={formErrors[`lines.${index}.unit_price`]}
                                                />
                                            </div>

                                            <div className="sm:col-span-2">
                                                <span className="block text-[11px] font-bold uppercase text-[#555555] mb-1">
                                                    Subtotal
                                                </span>
                                                <div className="min-h-[44px] sm:min-h-[40px] px-3 rounded-xl bg-[#FFFFFF] border border-[#E5E5E5] flex items-center justify-end font-bold text-xs sm:text-sm text-[#161616] tabular-nums">
                                                    {formatCurrency(lineSubtotals[index] ?? 0)}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Advanced Financial & Voucher Options */}
                        <section
                            aria-label="Advanced voucher options"
                            className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
                        >
                            <h2 className="text-sm sm:text-base font-bold text-[#161616] pb-3 border-b border-[#E5E5E5]">
                                Tax, Invoice &amp; Voucher Options
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <InputLabel htmlFor="voucher-state" className="mb-1.5">
                                        Voucher State <span className="text-[#DF0A14]">*</span>
                                    </InputLabel>
                                    <select
                                        id="voucher-state"
                                        value={data.state}
                                        onChange={(e) =>
                                            setData(
                                                'state',
                                                e.target.value as 'Posted' | 'Draft'
                                            )
                                        }
                                        className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-semibold focus:ring-[#161616] focus:border-[#161616]"
                                    >
                                        <option value="Posted">
                                            Posted (Confirm Cost Immediately)
                                        </option>
                                        <option value="Draft">
                                            Draft (Hold from Costing)
                                        </option>
                                    </select>
                                    <InputError message={formErrors.state} />
                                </div>

                                <div>
                                    <InputLabel htmlFor="invoice-no" className="mb-1.5">
                                        Supplier Invoice / Bill #
                                    </InputLabel>
                                    <input
                                        id="invoice-no"
                                        type="text"
                                        value={data.invoice_no}
                                        onChange={(e) =>
                                            setData('invoice_no', e.target.value)
                                        }
                                        placeholder="e.g. INV-99201"
                                        className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                    />
                                    <InputError message={formErrors.invoice_no} />
                                </div>

                                <div>
                                    <InputLabel htmlFor="tax-amount" className="mb-1.5">
                                        Tax / VAT Amount (£)
                                    </InputLabel>
                                    <input
                                        id="tax-amount"
                                        type="number"
                                        inputMode="decimal"
                                        step="0.01"
                                        min="0"
                                        value={data.tax_amount}
                                        onChange={(e) =>
                                            setData('tax_amount', e.target.value)
                                        }
                                        className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-semibold tabular-nums focus:ring-[#161616] focus:border-[#161616]"
                                    />
                                    <InputError message={formErrors.tax_amount} />
                                </div>

                                <div className="md:col-span-3">
                                    <InputLabel htmlFor="expense-notes" className="mb-1.5">
                                        Notes / Remarks
                                    </InputLabel>
                                    <textarea
                                        id="expense-notes"
                                        rows={2}
                                        value={data.notes}
                                        onChange={(e) => setData('notes', e.target.value)}
                                        placeholder="Delivery details, payment references, or internal notes..."
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                    />
                                    <InputError message={formErrors.notes} />
                                </div>
                            </div>
                        </section>
                    </div>
                )}

                {/* Section D — Receipt Attachment */}
                <ReceiptAttachmentField
                    file={data.receipt_file}
                    error={formErrors.receipt_file}
                    progress={progress}
                    onFileChange={(file) => setData('receipt_file', file)}
                />

                {/* Section E — Financial Summary & Actions */}
                <section
                    aria-label="Financial summary and actions"
                    className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
                >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1.5 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                                <span
                                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold border ${
                                        data.state === 'Posted'
                                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                            : 'bg-amber-50 text-amber-800 border-amber-200'
                                    }`}
                                >
                                    <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />
                                    <span>State: {data.state}</span>
                                </span>
                                <span className="text-[#666666]">
                                    Allocation:{' '}
                                    <strong className="text-[#161616]">
                                        {allocationSummary}
                                    </strong>
                                </span>
                            </div>
                            <p className="text-[#666666]">
                                {data.state === 'Posted'
                                    ? 'Posting confirms this expense directly in project financial totals.'
                                    : 'Draft vouchers are saved without affecting project cost totals until posted.'}
                            </p>
                        </div>

                        <div className="bg-[#F8F9FA] border border-[#E5E5E5] rounded-xl px-4 py-3 min-w-[220px] space-y-1 text-sm">
                            <div className="flex justify-between gap-6 text-xs text-[#666666]">
                                <span>Subtotal</span>
                                <span className="font-semibold text-[#161616] tabular-nums">
                                    {formatCurrency(subtotal)}
                                </span>
                            </div>
                            {(parsedTax > 0 || isAdvancedMode) && (
                                <div className="flex justify-between gap-6 text-xs text-[#666666]">
                                    <span>Tax / VAT</span>
                                    <span className="font-semibold text-[#161616] tabular-nums">
                                        {formatCurrency(parsedTax)}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between gap-6 items-baseline pt-1 border-t border-[#E5E5E5]">
                                <span className="text-xs font-bold uppercase text-[#555555]">
                                    Total
                                </span>
                                <span className="text-xl font-black text-[#161616] tabular-nums">
                                    {formatCurrency(grandTotal)}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-[#E5E5E5] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
                        <Link
                            href={backHref}
                            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] text-sm font-semibold text-[#161616] hover:bg-[#F5F5F5] transition shadow-sm"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] px-6 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-[#DF0A14]/20 transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            <Eye aria-hidden="true" className="w-4 h-4" />
                            <span>Review Expense</span>
                        </button>
                    </div>
                </section>
            </form>

            {/* Pre-Submission Expense Review Modal */}
            <ExpenseReviewModal
                show={showReviewModal}
                processing={processing}
                expenseCode={data.expense_code}
                expenseDate={data.expense_date}
                vendorDisplay={vendorDisplay}
                allocationSummary={allocationSummary}
                state={data.state}
                invoiceNo={data.invoice_no}
                notes={data.notes}
                lines={reviewLines}
                subtotal={subtotal}
                taxAmount={parsedTax}
                totalAmount={grandTotal}
                receiptFile={data.receipt_file}
                onClose={() => setShowReviewModal(false)}
                onConfirm={handleConfirmSubmit}
            />
        </AuthenticatedLayout>
    );
}
