import React from 'react';
import { Link } from '@inertiajs/react';
import { formatCurrency } from '@/utils/formatters';
import { ProjectDetail } from '../../Types/project.types';

interface Props {
    project: ProjectDetail;
}

export default function BillingReceiptsTab({ project }: Props) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
            {/* Invoices */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-base font-bold text-[#161616]">Client Invoices / Requests</h2>
                    <Link href={route('finance.invoices')} className="text-xs text-[#161616] font-bold hover:underline">
                        + Issue Invoice
                    </Link>
                </div>
                <div className="space-y-3">
                    {project.invoices.map((inv) => (
                        <div
                            key={inv.id}
                            className="p-3 rounded-xl border border-[#E5E5E5] bg-[#F9F9F9] flex justify-between items-center"
                        >
                            <div>
                                <div className="font-mono font-bold text-[#161616] text-xs">{inv.invoice_number}</div>
                                <div className="text-xs text-[#666666]">Issued: {inv.issue_date}</div>
                            </div>
                            <div className="text-right">
                                <div className="font-bold text-sm text-[#161616]">{formatCurrency(inv.amount)}</div>
                                <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-bold">
                                    {inv.status}
                                </span>
                            </div>
                        </div>
                    ))}
                    {project.invoices.length === 0 && (
                        <p className="text-sm text-[#888888]">No invoices generated yet.</p>
                    )}
                </div>
            </div>

            {/* Receipts */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-base font-bold text-[#161616]">Client Cash Receipts</h2>
                    <Link href={route('finance.receipts')} className="text-xs text-[#161616] font-bold hover:underline">
                        + Record Receipt
                    </Link>
                </div>
                <div className="space-y-3">
                    {project.receipts.map((r) => (
                        <div
                            key={r.id}
                            className="p-3 rounded-xl border border-[#E5E5E5] bg-[#F9F9F9] flex justify-between items-center"
                        >
                            <div>
                                <div className="text-xs text-[#666666]">
                                    {r.receipt_date} • {r.method}
                                </div>
                                <div className="text-xs font-semibold text-[#161616]">Ref: {r.reference || '—'}</div>
                            </div>
                            <div className="text-right">
                                <div className="font-bold text-sm text-emerald-700">{formatCurrency(r.amount)}</div>
                                <span className="text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                                    {r.state}
                                </span>
                            </div>
                        </div>
                    ))}
                    {project.receipts.length === 0 && (
                        <p className="text-sm text-[#888888]">No cash receipts recorded yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
