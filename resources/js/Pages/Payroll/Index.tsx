import InputError from '@/Components/InputError';
import Modal from '@/Components/Modal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatCurrency } from '@/utils/formatters';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    Calculator,
    CheckCircle2,
    Loader2,
    Lock,
    Play,
    Wallet,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';

interface PeriodItem {
    id: number;
    period_name: string;
    month: number;
    year: number;
    status: string;
    calculated_at?: string;
    locked_at?: string;
    worker_count: number;
    total_gross: number;
    total_advances: number;
    total_net: number;
    total_paid: number;
}

interface Props {
    periods: PeriodItem[];
    defaultMonth: number;
    defaultYear: number;
}

const MONTH_NAMES = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
] as const;

export default function Index({ periods, defaultMonth, defaultYear }: Props) {
    const [showRunModal, setShowRunModal] = useState(false);

    const calcForm = useForm({
        month: defaultMonth,
        year: defaultYear,
    });

    const summaryStats = useMemo(() => {
        const openCount = periods.filter((p) => p.status !== 'Locked').length;
        const lockedCount = periods.filter((p) => p.status === 'Locked').length;
        const settledCount = periods.filter(
            (p) =>
                p.status === 'Locked' &&
                (p.total_net <= 0 || p.total_paid >= p.total_net - 0.005)
        ).length;
        return {
            total: periods.length,
            openCount,
            lockedCount,
            settledCount,
        };
    }, [periods]);

    const existingPeriodMatch = useMemo(
        () =>
            periods.find(
                (p) =>
                    p.month === Number(calcForm.data.month) &&
                    p.year === Number(calcForm.data.year)
            ) ?? null,
        [periods, calcForm.data.month, calcForm.data.year]
    );

    const selectedPeriodLabel = `${
        MONTH_NAMES[(Number(calcForm.data.month) || 1) - 1] ?? 'Month'
    } ${calcForm.data.year || ''}`.trim();

    const handleCalculate = (e: React.FormEvent) => {
        e.preventDefault();
        if (calcForm.processing || existingPeriodMatch?.status === 'Locked') {
            return;
        }
        calcForm.post(route('payroll.calculate'), {
            onSuccess: () => setShowRunModal(false),
        });
    };

    const getStatusBadge = (st: string) => {
        if (st === 'Locked') {
            return 'bg-purple-50 text-purple-700 border-purple-200';
        }
        if (st === 'Reviewed') {
            return 'bg-amber-50 text-amber-700 border-amber-200';
        }
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    };

    return (
        <AuthenticatedLayout
            header={
                /* A. Payroll Header */
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-xl sm:text-2xl font-black text-[#161616] tracking-tight">
                                Payroll Management
                            </h1>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFFFFF] text-[#161616] border border-[#D1D1D1] shadow-xs">
                                {periods.length} {periods.length === 1 ? 'Run' : 'Runs'}
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#666666] mt-1">
                            Select a monthly period, calculate wages from confirmed attendance, review, lock, and record payouts.
                        </p>
                    </div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                        <Link
                            href={route('advances.index')}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] text-xs sm:text-sm font-bold px-4 py-2 rounded-xl border border-[#D1D1D1] shadow-xs transition active:scale-95"
                        >
                            <Wallet aria-hidden="true" className="w-4 h-4 text-[#666666]" />
                            <span>Salary Advances</span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => setShowRunModal(true)}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs sm:text-sm font-bold px-4 py-2 rounded-xl shadow-md shadow-[#DF0A14]/20 transition active:scale-95"
                        >
                            <Play aria-hidden="true" className="w-4 h-4 fill-current" />
                            <span>Run Monthly Payroll</span>
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Payroll Management" />

            <div className="space-y-6 animate-fade-in">
                {/* B. Payroll Overview Cards (full non-paginated dataset) */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 shadow-sm">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                            Total Payroll Runs
                        </span>
                        <div className="text-2xl font-black text-[#161616] mt-1 tabular-nums">
                            {summaryStats.total}
                        </div>
                        <span className="text-xs text-[#888888]">Monthly wage cycles</span>
                    </div>
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 shadow-sm">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                            Open / Pending Lock
                        </span>
                        <div className="text-2xl font-black text-amber-700 mt-1 tabular-nums">
                            {summaryStats.openCount}
                        </div>
                        <span className="text-xs text-[#888888]">Ready for review &amp; lock</span>
                    </div>
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 shadow-sm">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                            Locked Periods
                        </span>
                        <div className="text-2xl font-black text-purple-700 mt-1 tabular-nums">
                            {summaryStats.lockedCount}
                        </div>
                        <span className="text-xs text-[#888888]">Finalized against edits</span>
                    </div>
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 shadow-sm">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                            Fully Settled
                        </span>
                        <div className="text-2xl font-black text-emerald-700 mt-1 tabular-nums">
                            {summaryStats.settledCount}
                        </div>
                        <span className="text-xs text-[#888888]">Locked &amp; paid in full</span>
                    </div>
                </div>

                {/* C. Mobile Cards (< 768px) */}
                <div className="md:hidden space-y-4">
                    {periods.map((p) => (
                        <div
                            key={p.id}
                            className="rounded-2xl bg-[#FFFFFF] p-4 border border-[#D1D1D1] shadow-sm space-y-3"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <h2 className="font-bold text-base text-[#161616]">
                                        {p.period_name}
                                    </h2>
                                    <div className="text-xs text-[#666666] mt-0.5">
                                        {p.worker_count} workers ·{' '}
                                        {p.calculated_at
                                            ? `Calculated ${p.calculated_at}`
                                            : 'Uncalculated'}
                                    </div>
                                </div>
                                <span
                                    className={`px-2.5 py-0.5 text-xs rounded-full font-bold border shrink-0 ${getStatusBadge(
                                        p.status
                                    )}`}
                                >
                                    {p.status}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5E5E5] text-xs">
                                <div>
                                    <span className="text-[#666666] uppercase font-bold text-[10px]">
                                        Net Payable
                                    </span>
                                    <div className="font-extrabold text-[#161616] text-sm mt-0.5 tabular-nums truncate">
                                        {formatCurrency(p.total_net)}
                                    </div>
                                </div>
                                <div>
                                    <span className="text-[#666666] uppercase font-bold text-[10px]">
                                        Payouts Settled
                                    </span>
                                    <div className="font-extrabold text-emerald-700 text-sm mt-0.5 tabular-nums truncate">
                                        {formatCurrency(p.total_paid)}
                                    </div>
                                </div>
                            </div>

                            <Link
                                href={route('payroll.show', p.id)}
                                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs font-bold py-2.5 rounded-xl transition shadow-xs"
                            >
                                <span>Open Payroll Register</span>
                                <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                    ))}

                    {periods.length === 0 && (
                        <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-8 text-center space-y-3 shadow-sm">
                            <p className="text-sm font-semibold text-[#666666]">
                                No monthly payroll runs generated yet.
                            </p>
                            <button
                                type="button"
                                onClick={() => setShowRunModal(true)}
                                className="inline-flex items-center gap-1.5 min-h-[44px] bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs font-bold px-4 py-2 rounded-xl"
                            >
                                <Play aria-hidden="true" className="w-3.5 h-3.5 fill-current" />
                                <span>Run Monthly Payroll</span>
                            </button>
                        </div>
                    )}
                </div>

                {/* C. Desktop & Tablet Table (>= 768px) */}
                <div className="hidden md:block bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                            <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-bold tracking-wider">
                                <tr>
                                    <th className="px-5 py-3.5 text-left">Period</th>
                                    <th className="px-5 py-3.5 text-center">Status</th>
                                    <th className="px-5 py-3.5 text-center">Workers</th>
                                    <th className="px-5 py-3.5 text-right">Gross Earnings</th>
                                    <th className="px-5 py-3.5 text-right">Advances Applied</th>
                                    <th className="px-5 py-3.5 text-right">Net Payable</th>
                                    <th className="px-5 py-3.5 text-right">Payouts Settled</th>
                                    <th className="px-5 py-3.5 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E5E5]">
                                {periods.map((p) => (
                                    <tr
                                        key={p.id}
                                        className="hover:bg-[#F9F9F9] transition-colors group"
                                    >
                                        <td className="px-5 py-3.5 font-bold text-[#161616]">
                                            <Link
                                                href={route('payroll.show', p.id)}
                                                className="text-[#161616] hover:text-black hover:underline font-bold"
                                            >
                                                {p.period_name}
                                            </Link>
                                            <div className="text-xs text-[#666666] font-normal mt-0.5">
                                                {p.calculated_at
                                                    ? `Calculated: ${p.calculated_at}`
                                                    : 'Not yet calculated'}
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <span
                                                className={`px-2.5 py-0.5 text-xs rounded-full font-bold border ${getStatusBadge(
                                                    p.status
                                                )}`}
                                            >
                                                {p.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-center font-bold text-[#161616]">
                                            {p.worker_count}
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-bold text-[#161616] tabular-nums">
                                            {formatCurrency(p.total_gross)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-medium text-[#555555] tabular-nums">
                                            - {formatCurrency(p.total_advances)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-extrabold text-[#161616] tabular-nums">
                                            {formatCurrency(p.total_net)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-bold text-emerald-700 tabular-nums">
                                            {formatCurrency(p.total_paid)}
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <Link
                                                href={route('payroll.show', p.id)}
                                                className="inline-flex items-center gap-1 text-xs font-bold text-[#161616] hover:text-black transition-colors px-3 py-1.5 rounded-lg hover:bg-[#EBEBEB]"
                                            >
                                                <span>Open Register</span>
                                                <ArrowRight
                                                    aria-hidden="true"
                                                    className="w-3.5 h-3.5"
                                                />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {periods.length === 0 && (
                                    <tr>
                                        <td colSpan={8} className="py-12 text-center text-[#888888]">
                                            No monthly payroll runs generated yet. Click “Run Monthly Payroll” to calculate.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Stage 01 & 02 — Select Period & Calculate Payroll Modal */}
            <Modal
                show={showRunModal}
                maxWidth="md"
                closeable={!calcForm.processing}
                onClose={() => setShowRunModal(false)}
            >
                <div className="p-5 sm:p-6 space-y-4">
                    <div className="flex items-start justify-between gap-3 border-b border-[#E5E5E5] pb-3">
                        <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-xl bg-red-50 text-[#DF0A14] border border-red-200">
                                <Calculator aria-hidden="true" className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="text-base font-black text-[#161616]">
                                    Select Period &amp; Calculate Payroll
                                </h2>
                                <p className="text-xs text-[#666666]">
                                    Selected period: <strong>{selectedPeriodLabel}</strong>
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowRunModal(false)}
                            disabled={calcForm.processing}
                            aria-label="Close payroll calculation modal"
                            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg text-[#666666] hover:text-[#161616] hover:bg-[#F5F5F5] disabled:opacity-40"
                        >
                            <X aria-hidden="true" className="w-5 h-5" />
                        </button>
                    </div>

                    <form onSubmit={handleCalculate} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label
                                    htmlFor="payroll-month"
                                    className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider"
                                >
                                    Month *
                                </label>
                                <select
                                    id="payroll-month"
                                    value={calcForm.data.month}
                                    onChange={(e) =>
                                        calcForm.setData('month', parseInt(e.target.value, 10))
                                    }
                                    className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm font-bold text-[#161616] focus:ring-[#161616] focus:border-[#161616]"
                                >
                                    {MONTH_NAMES.map((name, idx) => (
                                        <option key={name} value={idx + 1}>
                                            {name}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={calcForm.errors.month} />
                            </div>
                            <div>
                                <label
                                    htmlFor="payroll-year"
                                    className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider"
                                >
                                    Year *
                                </label>
                                <input
                                    id="payroll-year"
                                    type="number"
                                    min={2020}
                                    value={calcForm.data.year}
                                    onChange={(e) =>
                                        calcForm.setData(
                                            'year',
                                            parseInt(e.target.value, 10) || defaultYear
                                        )
                                    }
                                    className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm font-bold text-[#161616] focus:ring-[#161616] focus:border-[#161616]"
                                />
                                <InputError message={calcForm.errors.year} />
                            </div>
                        </div>

                        {/* Contextual Period Status Guidance */}
                        {existingPeriodMatch?.status === 'Locked' ? (
                            <div className="rounded-xl border border-purple-200 bg-purple-50 p-3.5 text-xs text-purple-900 space-y-2">
                                <div className="flex items-start gap-2">
                                    <Lock aria-hidden="true" className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
                                    <div>
                                        <strong>{existingPeriodMatch.period_name} is already Locked.</strong>{' '}
                                        Locked payroll periods cannot be recalculated.
                                    </div>
                                </div>
                                <Link
                                    href={route('payroll.show', existingPeriodMatch.id)}
                                    className="inline-flex items-center gap-1 font-bold text-purple-800 hover:underline"
                                >
                                    <span>Open Locked Payroll Register</span>
                                    <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
                                </Link>
                            </div>
                        ) : existingPeriodMatch ? (
                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 space-y-2">
                                <div className="flex items-start gap-2">
                                    <AlertTriangle aria-hidden="true" className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                                    <div>
                                        <strong>An open run already exists for {existingPeriodMatch.period_name}.</strong>{' '}
                                        Recalculating will replace its current open earnings and project allocations using the latest confirmed attendance.
                                    </div>
                                </div>
                                <Link
                                    href={route('payroll.show', existingPeriodMatch.id)}
                                    className="inline-flex items-center gap-1 font-bold text-amber-900 hover:underline"
                                >
                                    <span>View Existing Run ({existingPeriodMatch.worker_count} workers)</span>
                                    <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
                                </Link>
                            </div>
                        ) : (
                            <div className="rounded-xl border border-[#E5E5E5] bg-[#F8F9FA] p-3.5 text-xs text-[#555555] space-y-1.5">
                                <div className="font-bold text-[#161616] flex items-center gap-1.5">
                                    <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5 text-emerald-700" />
                                    <span>Calculation Sources (Backend Authoritative)</span>
                                </div>
                                <ul className="list-disc pl-5 space-y-0.5">
                                    <li>Confirmed site attendance logs (Present, Half Day, Overtime)</li>
                                    <li>Worker rate cards (Daily, Hourly, and Monthly rates)</li>
                                    <li>Pending / partially applied salary advances up to month end</li>
                                    <li>Project labor cost splits based on logged hours</li>
                                </ul>
                            </div>
                        )}

                        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-3 border-t border-[#E5E5E5]">
                            <button
                                type="button"
                                onClick={() => setShowRunModal(false)}
                                disabled={calcForm.processing}
                                className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl border border-[#D1D1D1] text-sm font-semibold text-[#161616] hover:bg-[#F5F5F5] transition disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={
                                    calcForm.processing ||
                                    existingPeriodMatch?.status === 'Locked'
                                }
                                className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] px-5 py-2 rounded-xl text-sm font-bold shadow-md shadow-[#DF0A14]/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {calcForm.processing ? (
                                    <>
                                        <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                                        <span>Calculating...</span>
                                    </>
                                ) : (
                                    <span>
                                        {existingPeriodMatch
                                            ? 'Recalculate Payroll'
                                            : 'Calculate Payroll'}
                                    </span>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
