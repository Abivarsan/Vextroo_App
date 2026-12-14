import InputError from '@/Components/InputError';
import Modal from '@/Components/Modal';
import { formatCurrency } from '@/utils/formatters';
import { AlertTriangle, CheckCircle2, Loader2, Lock, X } from 'lucide-react';

interface LockPayrollModalProps {
    show: boolean;
    processing: boolean;
    periodName: string;
    workerCount: number;
    totalGross: number;
    totalAdvances: number;
    totalNet: number;
    onClose: () => void;
    onConfirm: () => void;
}

export function LockPayrollModal({
    show,
    processing,
    periodName,
    workerCount,
    totalGross,
    totalAdvances,
    totalNet,
    onClose,
    onConfirm,
}: LockPayrollModalProps) {
    return (
        <Modal show={show} maxWidth="md" closeable={!processing} onClose={onClose}>
            <div className="p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3 border-b border-[#E5E5E5] pb-3">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-200">
                            <Lock aria-hidden="true" className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-base font-extrabold text-[#161616]">
                                Confirm Payroll Period Lock
                            </h3>
                            <p className="text-xs text-[#666666]">{periodName}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        aria-label="Close lock confirmation modal"
                        className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg text-[#666666] hover:text-[#161616] hover:bg-[#F5F5F5] disabled:opacity-40"
                    >
                        <X aria-hidden="true" className="w-5 h-5" />
                    </button>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                    <AlertTriangle
                        aria-hidden="true"
                        className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                    />
                    <div>
                        <strong className="font-bold">Permanent Action:</strong> Locking{' '}
                        <strong>{periodName}</strong> prevents any future recalculation of this
                        monthly payroll run. There is no unlock action.
                    </div>
                </div>

                <div className="rounded-xl border border-[#D1D1D1] bg-[#F8F9FA] p-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                        <span className="text-[#666666]">Workers Included</span>
                        <span className="font-bold text-[#161616]">{workerCount}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-[#666666]">Gross Wages Incurred</span>
                        <span className="font-bold text-[#161616] tabular-nums">
                            {formatCurrency(totalGross)}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-[#666666]">Salary Advances Deducted</span>
                        <span className="font-semibold text-[#555555] tabular-nums">
                            - {formatCurrency(totalAdvances)}
                        </span>
                    </div>
                    <div className="flex justify-between text-sm font-extrabold text-[#161616] border-t border-[#D1D1D1] pt-2">
                        <span>Net Payable Cash</span>
                        <span className="text-[#DF0A14] tabular-nums">
                            {formatCurrency(totalNet)}
                        </span>
                    </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-sm font-semibold text-[#161616] transition disabled:opacity-50"
                    >
                        Return to Review
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={processing}
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-[#DF0A14] hover:bg-[#B80810] text-sm font-bold text-[#FFFFFF] shadow-md shadow-[#DF0A14]/20 transition disabled:opacity-60"
                    >
                        {processing ? (
                            <>
                                <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                                <span>Locking Period...</span>
                            </>
                        ) : (
                            <>
                                <Lock aria-hidden="true" className="w-4 h-4" />
                                <span>Confirm &amp; Lock Payroll</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </Modal>
    );
}

export interface SettlePayoutFormValues {
    worker_id: string;
    payment_date: string;
    amount: string;
    method: string;
    reference: string;
    notes: string;
}

interface SettlePayoutModalProps {
    show: boolean;
    processing: boolean;
    periodName: string;
    periodStatus: string;
    workerName: string;
    workerCode: string;
    outstandingDue: number;
    values: SettlePayoutFormValues;
    errors: Record<string, string | undefined>;
    onChange: (field: keyof SettlePayoutFormValues, value: string) => void;
    onClose: () => void;
    onSubmit: (e: React.FormEvent) => void;
}

export function SettlePayoutModal({
    show,
    processing,
    periodName,
    periodStatus,
    workerName,
    workerCode,
    outstandingDue,
    values,
    errors,
    onChange,
    onClose,
    onSubmit,
}: SettlePayoutModalProps) {
    return (
        <Modal show={show} maxWidth="md" closeable={!processing} onClose={onClose}>
            <div className="p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3 border-b border-[#E5E5E5] pb-3">
                    <div>
                        <h3 className="text-base font-extrabold text-[#161616]">
                            Record Wage Payout Settlement
                        </h3>
                        <p className="text-xs text-[#666666] mt-0.5">
                            {workerName} ({workerCode}) · {periodName} ({periodStatus})
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        aria-label="Close payout modal"
                        className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg text-[#666666] hover:text-[#161616] hover:bg-[#F5F5F5] disabled:opacity-40"
                    >
                        <X aria-hidden="true" className="w-5 h-5" />
                    </button>
                </div>

                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-900">
                    Recording this payout logs a manual disbursement in the payroll ledger and reduces
                    the worker’s outstanding balance (<strong>{formatCurrency(outstandingDue)}</strong>).
                    It does not initiate an automated bank transfer.
                </div>

                <form onSubmit={onSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label
                                htmlFor="settle-date"
                                className="block text-xs font-bold uppercase text-[#161616] mb-1"
                            >
                                Payout Date *
                            </label>
                            <input
                                id="settle-date"
                                type="date"
                                value={values.payment_date}
                                onChange={(e) => onChange('payment_date', e.target.value)}
                                required
                                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] focus:ring-[#161616] focus:border-[#161616]"
                            />
                            <InputError message={errors.payment_date} />
                        </div>

                        <div>
                            <label
                                htmlFor="settle-amount"
                                className="block text-xs font-bold uppercase text-[#161616] mb-1"
                            >
                                Disbursed Amount (£) *
                            </label>
                            <input
                                id="settle-amount"
                                type="number"
                                inputMode="decimal"
                                step="0.01"
                                min="0.01"
                                max={outstandingDue}
                                value={values.amount}
                                onChange={(e) => onChange('amount', e.target.value)}
                                required
                                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm font-bold text-[#161616] tabular-nums focus:ring-[#161616] focus:border-[#161616]"
                            />
                            <InputError message={errors.amount} />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label
                                htmlFor="settle-method"
                                className="block text-xs font-bold uppercase text-[#161616] mb-1"
                            >
                                Disbursement Method *
                            </label>
                            <select
                                id="settle-method"
                                value={values.method}
                                onChange={(e) => onChange('method', e.target.value)}
                                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm font-semibold text-[#161616] focus:ring-[#161616] focus:border-[#161616]"
                            >
                                <option value="Cash">Cash Handout</option>
                                <option value="Bank Transfer">Bank Transfer</option>
                                <option value="Cheque">Cheque</option>
                            </select>
                            <InputError message={errors.method} />
                        </div>

                        <div>
                            <label
                                htmlFor="settle-reference"
                                className="block text-xs font-bold uppercase text-[#161616] mb-1"
                            >
                                Voucher / Transfer Ref
                            </label>
                            <input
                                id="settle-reference"
                                type="text"
                                placeholder="Voucher # or bank ref"
                                value={values.reference}
                                onChange={(e) => onChange('reference', e.target.value)}
                                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] placeholder:text-[#888888] focus:ring-[#161616] focus:border-[#161616]"
                            />
                            <InputError message={errors.reference} />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="settle-notes"
                            className="block text-xs font-bold uppercase text-[#161616] mb-1"
                        >
                            Notes (Optional)
                        </label>
                        <textarea
                            id="settle-notes"
                            rows={2}
                            placeholder="Optional payout remark..."
                            value={values.notes}
                            onChange={(e) => onChange('notes', e.target.value)}
                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl text-sm text-[#161616] placeholder:text-[#888888] focus:ring-[#161616] focus:border-[#161616]"
                        />
                        <InputError message={errors.notes} />
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-3 border-t border-[#E5E5E5]">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={processing}
                            className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-sm font-semibold text-[#161616] transition disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-sm font-bold text-[#FFFFFF] shadow-md shadow-emerald-600/20 transition disabled:opacity-60"
                        >
                            {processing ? (
                                <>
                                    <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                                    <span>Recording...</span>
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 aria-hidden="true" className="w-4 h-4" />
                                    <span>Confirm Payout Record</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </Modal>
    );
}
