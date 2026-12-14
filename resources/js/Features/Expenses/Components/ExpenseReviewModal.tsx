import Modal from '@/Components/Modal';
import { formatCurrency } from '@/utils/formatters';
import {
    AlertCircle,
    CheckCircle2,
    FileText,
    Loader2,
    Paperclip,
    X,
} from 'lucide-react';

export interface ReviewExpenseLine {
    uid: string;
    allocationLabel: string;
    description: string;
    quantity: string;
    unitPrice: string;
    lineSubtotal: number;
}

interface ExpenseReviewModalProps {
    show: boolean;
    processing: boolean;
    expenseCode: string;
    expenseDate: string;
    vendorDisplay: string;
    allocationSummary: string;
    state: string;
    invoiceNo: string;
    notes: string;
    lines: ReviewExpenseLine[];
    subtotal: number;
    taxAmount: number;
    totalAmount: number;
    receiptFile: File | null;
    onClose: () => void;
    onConfirm: () => void;
}

export default function ExpenseReviewModal({
    show,
    processing,
    expenseCode,
    expenseDate,
    vendorDisplay,
    allocationSummary,
    state,
    invoiceNo,
    notes,
    lines,
    subtotal,
    taxAmount,
    totalAmount,
    receiptFile,
    onClose,
    onConfirm,
}: ExpenseReviewModalProps) {
    const isPosted = state === 'Posted';

    return (
        <Modal
            show={show}
            maxWidth="xl"
            closeable={!processing}
            onClose={onClose}
        >
            <div className="flex flex-col max-h-[88vh]">
                {/* Header */}
                <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6 border-b border-[#E5E5E5] bg-[#FAFAFA]">
                    <div>
                        <h2 className="text-base sm:text-lg font-extrabold text-[#161616]">
                            Review Expense Before Saving
                        </h2>
                        <p className="text-xs text-[#666666] mt-0.5">
                            Verify amounts, allocation, and voucher state. Nothing has been saved yet.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        aria-label="Close review modal"
                        className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] rounded-lg text-[#666666] hover:text-[#161616] hover:bg-[#EAEAEA] transition disabled:opacity-40"
                    >
                        <X aria-hidden="true" className="w-5 h-5" />
                    </button>
                </div>

                {/* Scrollable Body */}
                <div className="overflow-y-auto px-5 py-4 sm:px-6 space-y-4">
                    {/* Intended State Callout */}
                    <div
                        className={`rounded-xl border px-3.5 py-2.5 flex items-start gap-2.5 text-xs ${
                            isPosted
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                : 'bg-amber-50 border-amber-200 text-amber-900'
                        }`}
                    >
                        {isPosted ? (
                            <CheckCircle2
                                aria-hidden="true"
                                className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                            />
                        ) : (
                            <AlertCircle
                                aria-hidden="true"
                                className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                            />
                        )}
                        <div>
                            <strong className="font-bold">
                                Intended State: {state}
                            </strong>{' '}
                            —{' '}
                            {isPosted
                                ? 'This expense will be posted immediately and included in project cost totals.'
                                : 'This expense will be saved as a Draft and held out of project costs until posted.'}
                        </div>
                    </div>

                    {/* Context Summary Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#F8F9FA] rounded-xl border border-[#E5E5E5] p-3.5">
                        <div>
                            <span className="uppercase font-bold text-[#666666] block text-[10px]">
                                Expense Code
                            </span>
                            <span className="font-mono font-bold text-sm text-[#161616]">
                                {expenseCode || '—'}
                            </span>
                        </div>
                        <div>
                            <span className="uppercase font-bold text-[#666666] block text-[10px]">
                                Expense Date
                            </span>
                            <span className="font-semibold text-sm text-[#161616]">
                                {expenseDate || '—'}
                            </span>
                        </div>
                        <div>
                            <span className="uppercase font-bold text-[#666666] block text-[10px]">
                                Allocation
                            </span>
                            <span className="font-semibold text-sm text-[#161616]">
                                {allocationSummary}
                            </span>
                        </div>
                        <div>
                            <span className="uppercase font-bold text-[#666666] block text-[10px]">
                                Vendor / Supplier
                            </span>
                            <span className="font-semibold text-sm text-[#161616]">
                                {vendorDisplay}
                            </span>
                        </div>
                        {invoiceNo.trim() && (
                            <div>
                                <span className="uppercase font-bold text-[#666666] block text-[10px]">
                                    Supplier Invoice #
                                </span>
                                <span className="font-mono font-semibold text-sm text-[#161616]">
                                    {invoiceNo}
                                </span>
                            </div>
                        )}
                        <div>
                            <span className="uppercase font-bold text-[#666666] block text-[10px]">
                                Receipt Attachment
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold text-sm text-[#161616]">
                                {receiptFile ? (
                                    <>
                                        <Paperclip aria-hidden="true" className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                        <span className="truncate max-w-[200px]">
                                            {receiptFile.name}
                                        </span>
                                    </>
                                ) : (
                                    <span className="text-[#666666] font-normal">
                                        No receipt attached
                                    </span>
                                )}
                            </span>
                        </div>
                    </div>

                    {/* Lines Breakdown */}
                    <div className="space-y-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#555555]">
                            Expense Lines ({lines.length})
                        </h3>
                        <div className="divide-y divide-[#E5E5E5] rounded-xl border border-[#D1D1D1] overflow-hidden">
                            {lines.map((line, idx) => (
                                <div
                                    key={line.uid}
                                    className="px-3.5 py-2.5 bg-[#FFFFFF] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                                >
                                    <div className="min-w-0">
                                        <div className="font-bold text-[#161616]">
                                            {line.description.trim() || `Line ${idx + 1} — General Expense`}
                                        </div>
                                        <div className="text-[#666666] mt-0.5">
                                            {line.allocationLabel} · Qty{' '}
                                            <span className="font-semibold text-[#161616]">
                                                {line.quantity || '0'}
                                            </span>{' '}
                                            × {formatCurrency(line.unitPrice || 0)}
                                        </div>
                                    </div>
                                    <div className="font-extrabold text-sm text-[#161616] tabular-nums shrink-0 sm:text-right">
                                        {formatCurrency(line.lineSubtotal)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {notes.trim() && (
                        <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-xs">
                            <span className="inline-flex items-center gap-1 font-bold uppercase text-[10px] text-[#666666] mb-1">
                                <FileText aria-hidden="true" className="w-3 h-3" />
                                Notes
                            </span>
                            <p className="text-[#333333] whitespace-pre-line">{notes}</p>
                        </div>
                    )}

                    {/* Financial Totals */}
                    <div className="rounded-xl border border-[#D1D1D1] bg-[#F8F9FA] p-4 space-y-1.5 text-sm">
                        <div className="flex justify-between text-[#555555]">
                            <span>Subtotal</span>
                            <span className="font-semibold text-[#161616] tabular-nums">
                                {formatCurrency(subtotal)}
                            </span>
                        </div>
                        <div className="flex justify-between text-[#555555]">
                            <span>Tax / VAT</span>
                            <span className="font-semibold text-[#161616] tabular-nums">
                                {formatCurrency(taxAmount)}
                            </span>
                        </div>
                        <div className="flex justify-between text-base font-extrabold text-[#161616] border-t border-[#D1D1D1] pt-2 mt-1">
                            <span>Total Expense</span>
                            <span className="text-[#DF0A14] tabular-nums">
                                {formatCurrency(totalAmount)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="px-5 py-4 sm:px-6 border-t border-[#E5E5E5] bg-[#FAFAFA] flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-sm font-semibold text-[#161616] transition disabled:opacity-50"
                    >
                        Continue Editing
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={processing}
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#DF0A14] hover:bg-[#B80810] text-sm font-bold text-[#FFFFFF] shadow-md shadow-[#DF0A14]/20 transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {processing ? (
                            <>
                                <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                                <span>{isPosted ? 'Posting Expense...' : 'Saving Draft...'}</span>
                            </>
                        ) : (
                            <>
                                <CheckCircle2 aria-hidden="true" className="w-4 h-4" />
                                <span>
                                    {isPosted ? 'Confirm & Post Expense' : 'Confirm & Save Draft'}
                                </span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
