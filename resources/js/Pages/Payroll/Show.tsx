import {
    LockPayrollModal,
    SettlePayoutFormValues,
    SettlePayoutModal,
} from '@/Features/Payroll/Components/PayrollConfirmModals';
import PayrollWorkflowStepper from '@/Features/Payroll/Components/PayrollWorkflowStepper';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatCurrency, getLondonTodayDate } from '@/utils/formatters';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    ChevronDown,
    CreditCard,
    FileText,
    Lock,
    Search,
    X,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';

interface EarningItem {
    id: number;
    worker_id: number;
    worker_code: string;
    worker_name: string;
    rate_type: string;
    rate_applied: number;
    payable_days: number;
    payable_hours: number;
    base_pay: number;
    overtime_pay: number;
    gross_earning: number;
    applied_advances: number;
    net_payable: number;
    payouts_settled: number;
    outstanding_due: number;
    allocations: Array<{
        project_code: string;
        project_title: string;
        allocated_amount: number;
    }>;
}

interface SettlementItem {
    id: number;
    worker?: { name: string; worker_code: string };
    payment_date: string;
    amount: number;
    method: string;
    reference?: string;
}

interface Props {
    period: {
        id: number;
        period_name: string;
        month: number;
        year: number;
        status: string;
        calculated_at?: string;
        locked_at?: string;
        locked_by?: string;
        total_gross: number;
        total_advances: number;
        total_net: number;
        total_paid: number;
    };
    earnings: EarningItem[];
    settlements: SettlementItem[];
}

export default function Show({ period, earnings, settlements }: Props) {
    const [selectedWorker, setSelectedWorker] = useState<EarningItem | null>(null);
    const [showLockModal, setShowLockModal] = useState(false);
    const [showPayoutModal, setShowPayoutModal] = useState(false);
    const [isReviewed, setIsReviewed] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedIds, setExpandedIds] = useState<number[]>([]);

    // Top-level hooks (fixes previous invalid hook call inside handleLock)
    const lockForm = useForm({});
    const payoutForm = useForm<SettlePayoutFormValues>({
        worker_id: '',
        payment_date: getLondonTodayDate(),
        amount: '',
        method: 'Cash',
        reference: '',
        notes: '',
    });

    // Reset local review acknowledgement & modals whenever payroll period or calculated totals change
    useEffect(() => {
        setIsReviewed(false);
        setShowLockModal(false);
        setShowPayoutModal(false);
        setSelectedWorker(null);
    }, [period.id, period.calculated_at, period.total_net, period.status]);

    // Reset search & expanded rows when navigating to a different payroll run
    useEffect(() => {
        setSearchQuery('');
        setExpandedIds([]);
    }, [period.id]);

    const isLocked = period.status === 'Locked';
    const isCalculated = Boolean(period.calculated_at) || earnings.length > 0;
    const remainingDue = Math.max(
        0,
        Math.round((period.total_net - period.total_paid + Number.EPSILON) * 100) / 100
    );
    const isFullySettled = isLocked && (period.total_net <= 0 || remainingDue <= 0);

    const totalBasePay = useMemo(
        () => earnings.reduce((sum, e) => sum + Number(e.base_pay || 0), 0),
        [earnings]
    );
    const totalOvertimePay = useMemo(
        () => earnings.reduce((sum, e) => sum + Number(e.overtime_pay || 0), 0),
        [earnings]
    );

    const filteredEarnings = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return earnings;
        return earnings.filter(
            (e) =>
                e.worker_name.toLowerCase().includes(q) ||
                e.worker_code.toLowerCase().includes(q)
        );
    }, [earnings, searchQuery]);

    const toggleExpandWorker = (id: number) => {
        setExpandedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleConfirmLock = () => {
        if (lockForm.processing || isLocked) return;
        lockForm.post(route('payroll.lock', period.id), {
            preserveScroll: true,
            onSuccess: () => setShowLockModal(false),
        });
    };

    const openPayout = (earning: EarningItem) => {
        setSelectedWorker(earning);
        payoutForm.clearErrors();
        payoutForm.setData({
            worker_id: String(earning.worker_id),
            payment_date: getLondonTodayDate(),
            amount: earning.outstanding_due > 0 ? String(earning.outstanding_due) : '',
            method: 'Cash',
            reference: '',
            notes: '',
        });
        setShowPayoutModal(true);
    };

    const handlePayoutSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (payoutForm.processing) return;
        payoutForm.post(route('payroll.settle', period.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowPayoutModal(false);
                setSelectedWorker(null);
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={
                /* A. Payroll Header */
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                    <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                href={route('payroll.index')}
                                aria-label="Back to Payroll Runs"
                                className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] text-[#666666] hover:text-[#161616] hover:bg-[#F5F5F5] transition shrink-0"
                            >
                                <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                            </Link>
                            <h1 className="text-lg sm:text-2xl font-black text-[#161616] tracking-tight break-words">
                                Payroll Register: {period.period_name}
                            </h1>
                            <span
                                className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                                    isLocked
                                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                }`}
                            >
                                {period.status}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#666666]">
                            <span>{earnings.length} workers recognized</span>
                            {period.calculated_at && (
                                <span>· Calculated: {period.calculated_at}</span>
                            )}
                            {period.locked_at && (
                                <span>
                                    · Locked on {period.locked_at}
                                    {period.locked_by ? ` by ${period.locked_by}` : ''}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {!isLocked && (
                            <button
                                type="button"
                                onClick={() => setShowLockModal(true)}
                                disabled={earnings.length > 0 && !isReviewed}
                                title={
                                    earnings.length > 0 && !isReviewed
                                        ? 'Confirm review acknowledgement below before locking'
                                        : 'Lock payroll period'
                                }
                                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs font-bold px-4 py-2 rounded-xl shadow-md shadow-[#DF0A14]/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Lock aria-hidden="true" className="w-3.5 h-3.5" />
                                <span>Lock Payroll Period</span>
                            </button>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`Payroll Register - ${period.period_name}`} />

            {/* B. Guided 5-Stage Workflow Indicator */}
            <PayrollWorkflowStepper
                status={period.status}
                isCalculated={isCalculated}
                isReviewed={isReviewed}
                isFullySettled={isFullySettled}
            />

            {/* C. Authoritative Full-Run Financial Summary (never affected by worker search) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
                <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#D1D1D1] shadow-sm">
                    <div className="text-[11px] text-[#666666] font-bold uppercase tracking-wider">
                        Gross Wages Incurred
                    </div>
                    <div className="text-lg sm:text-xl font-extrabold text-[#161616] mt-1 tabular-nums truncate">
                        {formatCurrency(period.total_gross)}
                    </div>
                    <div className="text-xs text-[#666666] mt-1">
                        Base {formatCurrency(totalBasePay)} · OT {formatCurrency(totalOvertimePay)}
                    </div>
                </div>
                <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#D1D1D1] shadow-sm">
                    <div className="text-[11px] text-[#666666] font-bold uppercase tracking-wider">
                        Advances Deducted
                    </div>
                    <div className="text-lg sm:text-xl font-extrabold text-[#555555] mt-1 tabular-nums truncate">
                        - {formatCurrency(period.total_advances)}
                    </div>
                    <div className="text-xs text-[#666666] mt-1">
                        Applied against worker gross
                    </div>
                </div>
                <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#D1D1D1] shadow-sm">
                    <div className="text-[11px] text-[#666666] font-bold uppercase tracking-wider">
                        Net Payable Cash
                    </div>
                    <div className="text-lg sm:text-xl font-extrabold text-[#161616] mt-1 tabular-nums truncate">
                        {formatCurrency(period.total_net)}
                    </div>
                    <div className="text-xs text-[#666666] mt-1">
                        {earnings.length} workers in full run
                    </div>
                </div>
                <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#D1D1D1] shadow-sm">
                    <div className="text-[11px] text-[#666666] font-bold uppercase tracking-wider">
                        Payouts Settled
                    </div>
                    <div className="text-lg sm:text-xl font-extrabold text-emerald-700 mt-1 tabular-nums truncate">
                        {formatCurrency(period.total_paid)}
                    </div>
                    <div className="text-xs text-[#666666] mt-1 tabular-nums">
                        Remaining due: {formatCurrency(remainingDue)}
                    </div>
                </div>
            </div>

            {/* D. Pre-Lock Review Acknowledgement (Interaction Safeguard — Non-Persisted) */}
            {!isLocked && earnings.length > 0 && (
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 sm:p-5 shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <label className="flex items-start gap-3 cursor-pointer text-xs sm:text-sm text-[#161616]">
                        <input
                            id="payroll-review-ack"
                            type="checkbox"
                            checked={isReviewed}
                            onChange={(e) => setIsReviewed(e.target.checked)}
                            className="mt-0.5 h-4 w-4 rounded border-[#D1D1D1] text-[#DF0A14] focus:ring-[#DF0A14]"
                        />
                        <span>
                            <strong className="font-bold">Stage 3 Review Acknowledgement:</strong>{' '}
                            I have inspected worker earnings ({formatCurrency(period.total_gross)}),
                            advance deductions ({formatCurrency(period.total_advances)}), and net
                            payable ({formatCurrency(period.total_net)}) for{' '}
                            <strong>{period.period_name}</strong>.
                        </span>
                    </label>
                    <button
                        type="button"
                        onClick={() => setShowLockModal(true)}
                        disabled={!isReviewed}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-xl bg-[#161616] hover:bg-black text-[#FFFFFF] text-xs font-bold transition disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                    >
                        <Lock aria-hidden="true" className="w-3.5 h-3.5" />
                        <span>Proceed to Lock</span>
                    </button>
                </div>
            )}

            {/* E. Worker Earnings & Expandable Salary Breakdowns */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl shadow-sm overflow-hidden mb-8">
                <div className="px-4 py-4 sm:px-6 bg-[#F8F9FA] border-b border-[#D1D1D1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-sm font-extrabold text-[#161616] uppercase tracking-wide">
                            Worker Earnings &amp; Salary Breakdown
                        </h2>
                        <p className="text-xs text-[#666666] mt-0.5">
                            Showing {filteredEarnings.length} of {earnings.length} workers (summary
                            cards above always reflect the complete payroll run).
                        </p>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <Search
                            aria-hidden="true"
                            className="w-4 h-4 text-[#888888] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        />
                        <input
                            id="payroll-worker-search"
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search worker name or code..."
                            aria-label="Search workers by name or code"
                            className="w-full min-h-[44px] sm:min-h-[40px] pl-9 pr-8 py-1.5 bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-base sm:text-sm text-[#161616] placeholder:text-[#888888] focus:ring-[#161616] focus:border-[#161616]"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                aria-label="Clear worker search"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#161616]"
                            >
                                <X aria-hidden="true" className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Mobile Cards (< 768px) */}
                <div className="md:hidden divide-y divide-[#E5E5E5]">
                    {filteredEarnings.map((e) => {
                        const isExpanded = expandedIds.includes(e.id);
                        return (
                            <div key={e.id} className="p-4 space-y-3">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <div className="font-bold text-sm text-[#161616] break-words">
                                            {e.worker_name}
                                        </div>
                                        <div className="text-xs font-mono text-[#666666]">
                                            {e.worker_code} · {formatCurrency(e.rate_applied)}/{e.rate_type}
                                        </div>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <div className="text-xs text-[#666666]">Net Payable</div>
                                        <div className="text-base font-black text-[#161616] tabular-nums">
                                            {formatCurrency(e.net_payable)}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => toggleExpandWorker(e.id)}
                                    aria-expanded={isExpanded}
                                    aria-controls={`mobile-breakdown-${e.id}`}
                                    className="w-full inline-flex items-center justify-between min-h-[40px] px-3 py-1.5 rounded-lg bg-[#F8F9FA] border border-[#E5E5E5] text-xs font-bold text-[#161616]"
                                >
                                    <span>Salary &amp; Project Breakdown</span>
                                    <ChevronDown
                                        aria-hidden="true"
                                        className={`w-4 h-4 transition-transform ${
                                            isExpanded ? 'rotate-180' : ''
                                        }`}
                                    />
                                </button>

                                {isExpanded && (
                                    <div
                                        id={`mobile-breakdown-${e.id}`}
                                        className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-3 text-xs space-y-1.5"
                                    >
                                        <div className="flex justify-between">
                                            <span className="text-[#666666]">Attendance</span>
                                            <span className="font-semibold text-[#161616]">
                                                {e.payable_days}d ({e.payable_hours}h)
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-[#666666]">Base / Overtime</span>
                                            <span className="font-semibold text-[#161616] tabular-nums">
                                                {formatCurrency(e.base_pay)} + {formatCurrency(e.overtime_pay)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-[#666666]">Gross Earned</span>
                                            <span className="font-bold text-[#161616] tabular-nums">
                                                {formatCurrency(e.gross_earning)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-[#666666]">Advances Deducted</span>
                                            <span className="font-semibold text-[#555555] tabular-nums">
                                                - {formatCurrency(e.applied_advances)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-[#666666]">Balance Due</span>
                                            <span className="font-bold text-amber-700 tabular-nums">
                                                {formatCurrency(e.outstanding_due)}
                                            </span>
                                        </div>
                                        {e.allocations.length > 0 && (
                                            <div className="pt-2 border-t border-[#E5E5E5] flex flex-wrap gap-1">
                                                {e.allocations.map((a, i) => (
                                                    <span
                                                        key={i}
                                                        className="text-[11px] bg-[#FFFFFF] text-[#161616] px-2 py-0.5 rounded border border-[#D1D1D1]"
                                                    >
                                                        {a.project_code}: {formatCurrency(a.allocated_amount)}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div className="flex items-center gap-2">
                                    {e.outstanding_due > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => openPayout(e)}
                                            className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] bg-emerald-600 hover:bg-emerald-700 text-[#FFFFFF] text-xs font-bold px-3 py-2 rounded-xl"
                                        >
                                            <CreditCard aria-hidden="true" className="w-3.5 h-3.5" />
                                            <span>Record Payout</span>
                                        </button>
                                    )}
                                    <a
                                        href={route('payroll.payslip', e.id)}
                                        className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs font-bold px-3 py-2 rounded-xl"
                                    >
                                        <FileText aria-hidden="true" className="w-3.5 h-3.5" />
                                        <span>Payslip PDF</span>
                                    </a>
                                </div>
                            </div>
                        );
                    })}
                    {filteredEarnings.length === 0 && (
                        <div className="py-8 text-center text-sm text-[#888888]">
                            {earnings.length === 0
                                ? 'No earnings recognized for this month.'
                                : 'No workers match your search.'}
                        </div>
                    )}
                </div>

                {/* Desktop Table (>= 768px) */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                        <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">Worker</th>
                                <th className="px-4 py-3 text-left">Rate Card</th>
                                <th className="px-4 py-3 text-center">Days / Hrs</th>
                                <th className="px-4 py-3 text-right">Gross Earned</th>
                                <th className="px-4 py-3 text-right">Advances</th>
                                <th className="px-4 py-3 text-right">Net Payable</th>
                                <th className="px-4 py-3 text-right">Balance Due</th>
                                <th className="px-4 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E5]">
                            {filteredEarnings.map((e) => {
                                const isExpanded = expandedIds.includes(e.id);
                                return (
                                    <React.Fragment key={e.id}>
                                        <tr className="hover:bg-[#F9F9F9] transition-colors">
                                            <td className="px-4 py-3">
                                                <button
                                                    type="button"
                                                    onClick={() => toggleExpandWorker(e.id)}
                                                    aria-expanded={isExpanded}
                                                    aria-controls={`desktop-breakdown-${e.id}`}
                                                    className="inline-flex items-center gap-2 text-left group"
                                                >
                                                    <ChevronDown
                                                        aria-hidden="true"
                                                        className={`w-4 h-4 text-[#888888] group-hover:text-[#161616] transition-transform shrink-0 ${
                                                            isExpanded ? 'rotate-180 text-[#161616]' : ''
                                                        }`}
                                                    />
                                                    <div>
                                                        <div className="font-bold text-[#161616] group-hover:underline">
                                                            {e.worker_name}
                                                        </div>
                                                        <div className="text-xs font-mono text-[#666666]">
                                                            {e.worker_code}
                                                        </div>
                                                    </div>
                                                </button>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-[#666666] tabular-nums">
                                                {formatCurrency(e.rate_applied)} / {e.rate_type}
                                            </td>
                                            <td className="px-4 py-3 text-center text-xs text-[#666666] tabular-nums">
                                                {e.payable_days}d ({e.payable_hours}h)
                                            </td>
                                            <td className="px-4 py-3 text-right font-bold text-[#161616] tabular-nums">
                                                {formatCurrency(e.gross_earning)}
                                            </td>
                                            <td className="px-4 py-3 text-right text-[#555555] font-medium tabular-nums">
                                                {e.applied_advances > 0
                                                    ? `- ${formatCurrency(e.applied_advances)}`
                                                    : '—'}
                                            </td>
                                            <td className="px-4 py-3 text-right font-extrabold text-[#161616] tabular-nums">
                                                {formatCurrency(e.net_payable)}
                                            </td>
                                            <td className="px-4 py-3 text-right font-bold text-amber-700 tabular-nums">
                                                {formatCurrency(e.outstanding_due)}
                                            </td>
                                            <td className="px-4 py-3 text-center space-x-2 whitespace-nowrap">
                                                {e.outstanding_due > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => openPayout(e)}
                                                        className="inline-flex items-center gap-1 text-xs bg-emerald-600 hover:bg-emerald-700 text-[#FFFFFF] font-bold px-2.5 py-1.5 rounded-lg shadow-xs transition-colors"
                                                    >
                                                        <CreditCard aria-hidden="true" className="w-3.5 h-3.5" />
                                                        <span>Record Payout</span>
                                                    </button>
                                                )}
                                                <a
                                                    href={route('payroll.payslip', e.id)}
                                                    className="inline-flex items-center gap-1 text-xs bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] font-semibold px-2.5 py-1.5 rounded-lg border border-[#D1D1D1] shadow-xs transition-colors"
                                                    title="Download PDF Payslip"
                                                >
                                                    <FileText aria-hidden="true" className="w-3.5 h-3.5" />
                                                    <span>Payslip</span>
                                                </a>
                                            </td>
                                        </tr>
                                        {isExpanded && (
                                            <tr id={`desktop-breakdown-${e.id}`} className="bg-[#FAFAFA]">
                                                <td colSpan={8} className="px-6 py-4">
                                                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 text-xs mb-3">
                                                        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-2.5">
                                                            <span className="text-[#666666] block">Base Pay</span>
                                                            <span className="font-bold text-[#161616] tabular-nums">
                                                                {formatCurrency(e.base_pay)}
                                                            </span>
                                                        </div>
                                                        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-2.5">
                                                            <span className="text-[#666666] block">Overtime Pay</span>
                                                            <span className="font-bold text-[#161616] tabular-nums">
                                                                {formatCurrency(e.overtime_pay)}
                                                            </span>
                                                        </div>
                                                        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-2.5">
                                                            <span className="text-[#666666] block">Advances Deducted</span>
                                                            <span className="font-bold text-[#555555] tabular-nums">
                                                                - {formatCurrency(e.applied_advances)}
                                                            </span>
                                                        </div>
                                                        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-2.5">
                                                            <span className="text-[#666666] block">Settled to Date</span>
                                                            <span className="font-bold text-emerald-700 tabular-nums">
                                                                {formatCurrency(e.payouts_settled)}
                                                            </span>
                                                        </div>
                                                        <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-2.5">
                                                            <span className="text-[#666666] block">Remaining Due</span>
                                                            <span className="font-bold text-amber-700 tabular-nums">
                                                                {formatCurrency(e.outstanding_due)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                                        <span className="font-bold text-[#555555]">
                                                            Project Labor Allocation:
                                                        </span>
                                                        {e.allocations.length > 0 ? (
                                                            e.allocations.map((a, idx) => (
                                                                <span
                                                                    key={idx}
                                                                    className="px-2 py-0.5 rounded-md bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] font-semibold"
                                                                >
                                                                    {a.project_code} ({a.project_title}):{' '}
                                                                    {formatCurrency(a.allocated_amount)}
                                                                </span>
                                                            ))
                                                        ) : (
                                                            <span className="text-[#888888]">
                                                                No project allocations recorded
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                            {filteredEarnings.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="py-8 text-center text-[#888888]">
                                        {earnings.length === 0
                                            ? 'No earnings recognized for this month.'
                                            : 'No workers match your search.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* F. Wage Payout Disbursements Table */}
            {settlements.length > 0 && (
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-5 sm:p-6 shadow-sm">
                    <h2 className="text-base font-bold text-[#161616] mb-4">
                        Wage Payout Disbursements ({settlements.length})
                    </h2>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                            <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs">
                                <tr>
                                    <th className="py-2.5 px-3 text-left">Date</th>
                                    <th className="py-2.5 px-3 text-left">Worker</th>
                                    <th className="py-2.5 px-3 text-left">Method</th>
                                    <th className="py-2.5 px-3 text-left">Reference</th>
                                    <th className="py-2.5 px-3 text-right">Disbursed (£)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E5E5]">
                                {settlements.map((s) => (
                                    <tr key={s.id} className="hover:bg-[#F9F9F9] transition-colors">
                                        <td className="py-2.5 px-3 text-[#666666]">{s.payment_date}</td>
                                        <td className="py-2.5 px-3 font-bold text-[#161616]">
                                            {s.worker?.name ?? '—'}
                                        </td>
                                        <td className="py-2.5 px-3 text-[#666666]">{s.method}</td>
                                        <td className="py-2.5 px-3 text-[#888888]">
                                            {s.reference || '—'}
                                        </td>
                                        <td className="py-2.5 px-3 text-right font-bold text-emerald-700 tabular-nums">
                                            {formatCurrency(s.amount)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Stage 04 — Lock Payroll Confirmation Modal */}
            <LockPayrollModal
                show={showLockModal}
                processing={lockForm.processing}
                periodName={period.period_name}
                workerCount={earnings.length}
                totalGross={period.total_gross}
                totalAdvances={period.total_advances}
                totalNet={period.total_net}
                onClose={() => setShowLockModal(false)}
                onConfirm={handleConfirmLock}
            />

            {/* Stage 05 — Settle Worker Payout Modal */}
            {selectedWorker && (
                <SettlePayoutModal
                    show={showPayoutModal}
                    processing={payoutForm.processing}
                    periodName={period.period_name}
                    periodStatus={period.status}
                    workerName={selectedWorker.worker_name}
                    workerCode={selectedWorker.worker_code}
                    outstandingDue={selectedWorker.outstanding_due}
                    values={payoutForm.data}
                    errors={payoutForm.errors as Record<string, string | undefined>}
                    onChange={(field, value) => payoutForm.setData(field, value)}
                    onClose={() => {
                        setShowPayoutModal(false);
                        setSelectedWorker(null);
                    }}
                    onSubmit={handlePayoutSubmit}
                />
            )}
        </AuthenticatedLayout>
    );
}
