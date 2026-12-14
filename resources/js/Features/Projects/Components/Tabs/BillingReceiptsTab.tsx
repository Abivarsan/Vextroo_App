import { formatCurrency } from '@/utils/formatters';
import { Link } from '@inertiajs/react';
import { ProjectDetail } from '../../Types/project.types';

interface Props {
    project: ProjectDetail;
}

export default function BillingReceiptsTab({ project }: Props) {
    const totalInvoiced = project.invoices.reduce(
        (sum, inv) => sum + Number(inv.amount || 0),
        0
    );

    return (
        <div className="space-y-6 animate-fade-in">
            {/* A. Billing Summary (strictly backend-provided values + invoice sum) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 shadow-sm">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#666666]">
                        Total Invoiced ({project.invoices.length})
                    </span>
                    <div className="text-xl sm:text-2xl font-black text-[#161616] mt-1 tabular-nums">
                        {formatCurrency(totalInvoiced)}
                    </div>
                    <span className="text-xs text-[#888888] mt-0.5 block">
                        Revised Contract: {formatCurrency(project.revised_contract_value)}
                    </span>
                </div>

                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 shadow-sm">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#666666]">
                        Total Received ({project.receipts.length})
                    </span>
                    <div className="text-xl sm:text-2xl font-black text-emerald-700 mt-1 tabular-nums">
                        {formatCurrency(project.total_receipts)}
                    </div>
                    <span className="text-xs text-[#888888] mt-0.5 block">
                        Confirmed client receipts
                    </span>
                </div>

                <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-4 shadow-sm">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                        Outstanding Balance
                    </span>
                    <div className="text-xl sm:text-2xl font-black text-amber-800 mt-1 tabular-nums">
                        {formatCurrency(project.contract_balance)}
                    </div>
                    <span className="text-xs text-amber-700 mt-0.5 block">
                        Contract balance remaining due
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* B. Client Invoices */}
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-5 sm:p-6 shadow-sm">
                    <div className="flex justify-between items-center gap-2 mb-4 pb-3 border-b border-[#E5E5E5]">
                        <h2 className="text-base font-bold text-[#161616]">
                            Client Invoices / Requests
                        </h2>
                        <Link
                            href={route('finance.invoices')}
                            className="inline-flex items-center min-h-[36px] px-3 py-1 rounded-lg bg-[#F5F5F5] hover:bg-[#EAEAEA] text-xs text-[#161616] font-bold transition shrink-0"
                        >
                            + Issue Invoice
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {project.invoices.map((inv) => (
                            <div
                                key={inv.id}
                                className="p-3.5 rounded-xl border border-[#E5E5E5] bg-[#F9F9F9] flex justify-between items-center gap-3"
                            >
                                <div className="min-w-0">
                                    <div className="font-mono font-bold text-[#161616] text-xs">
                                        {inv.invoice_number}
                                    </div>
                                    <div className="text-xs text-[#666666]">
                                        Issued: {inv.issue_date}
                                    </div>
                                </div>
                                <div className="text-right shrink-0">
                                    <div className="font-bold text-sm text-[#161616] tabular-nums">
                                        {formatCurrency(inv.amount)}
                                    </div>
                                    <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-bold">
                                        {inv.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {project.invoices.length === 0 && (
                            <div className="py-8 text-center rounded-xl border border-dashed border-[#D1D1D1] text-sm text-[#888888]">
                                No invoices generated for this project yet.
                            </div>
                        )}
                    </div>
                </div>

                {/* C. Client Receipts */}
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-5 sm:p-6 shadow-sm">
                    <div className="flex justify-between items-center gap-2 mb-4 pb-3 border-b border-[#E5E5E5]">
                        <h2 className="text-base font-bold text-[#161616]">
                            Client Cash Receipts
                        </h2>
                        <Link
                            href={route('finance.receipts')}
                            className="inline-flex items-center min-h-[36px] px-3 py-1 rounded-lg bg-[#F5F5F5] hover:bg-[#EAEAEA] text-xs text-[#161616] font-bold transition shrink-0"
                        >
                            + Record Receipt
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {project.receipts.map((r) => (
                            <div
                                key={r.id}
                                className="p-3.5 rounded-xl border border-[#E5E5E5] bg-[#F9F9F9] flex justify-between items-center gap-3"
                            >
                                <div className="min-w-0">
                                    <div className="text-xs text-[#666666]">
                                        {r.receipt_date} • {r.method}
                                    </div>
                                    <div className="text-xs font-semibold text-[#161616] truncate">
                                        Ref: {r.reference || '—'}
                                    </div>
                                </div>
                                <div className="text-right shrink-0">
                                    <div className="font-bold text-sm text-emerald-700 tabular-nums">
                                        {formatCurrency(r.amount)}
                                    </div>
                                    <span className="text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                                        {r.state}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {project.receipts.length === 0 && (
                            <div className="py-8 text-center rounded-xl border border-dashed border-[#D1D1D1] text-sm text-[#888888]">
                                No cash receipts recorded for this project yet.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
