import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { formatCurrency } from '@/utils/formatters';
import { ProjectDetail } from '../../Types/project.types';
import { Receipt, Plus, Search } from 'lucide-react';

interface Props {
    project: ProjectDetail;
}

export default function ExpensesTab({ project }: Props) {
    const [search, setSearch] = useState('');

    const filteredAllocations = project.expense_allocations.filter((a) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        const vendor = (a.expense.vendor?.name ?? a.expense.vendor_name_adhoc ?? '').toLowerCase();
        const desc = (a.description || '').toLowerCase();
        const code = (a.expense.expense_code || '').toLowerCase();
        return vendor.includes(q) || desc.includes(q) || code.includes(q);
    });

    const filteredTotal = filteredAllocations.reduce(
        (sum, a) => sum + Number(a.line_total),
        0
    );

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Top Action & Summary Card */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E5E5]">
                    <div>
                        <h2 className="text-base sm:text-lg font-extrabold text-[#161616] flex items-center gap-2">
                            <Receipt className="w-5 h-5 text-[#161616]" />
                            <span>Direct Project Expenses ({project.expense_allocations.length})</span>
                        </h2>
                        <p className="text-xs text-[#666666] mt-0.5">
                            Materials, store purchases, fuel, and equipment bills allocated to {project.project_code}.
                        </p>
                    </div>

                    <Link
                        href={route('expenses.create', { project_id: project.id })}
                        className="inline-flex items-center gap-1.5 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-[#DF0A14]/20 transition active:scale-95 shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Log Expense for This Site</span>
                    </Link>
                </div>

                {/* Instant Search Bar */}
                <div className="pt-4 flex items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#888888]" />
                        <input
                            type="text"
                            placeholder="Filter by supplier, description, or voucher..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 bg-[#F8F9FA] border border-[#D1D1D1] rounded-xl text-xs text-[#161616] placeholder:text-[#888888] focus:bg-white focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                        />
                    </div>
                    <div className="text-xs text-[#666666] font-semibold">
                        Incurred Total: <span className="font-extrabold text-[#161616]">{formatCurrency(project.non_labour_incurred_cost)}</span>
                    </div>
                </div>
            </div>

            {/* Expenses Table */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                        <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-bold tracking-wider">
                            <tr>
                                <th className="py-3 px-4 text-left">Date</th>
                                <th className="py-3 px-4 text-left">Supplier / Store</th>
                                <th className="py-3 px-4 text-left">Item Description &amp; Details</th>
                                <th className="py-3 px-4 text-left">Voucher</th>
                                <th className="py-3 px-4 text-right">Amount</th>
                                <th className="py-3 px-4 text-center">State</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E5]">
                            {filteredAllocations.map((a) => (
                                <tr key={a.id} className="hover:bg-[#F9F9F9] transition-colors">
                                    <td className="py-3 px-4 font-mono text-xs text-[#555555] whitespace-nowrap">
                                        {a.expense.expense_date}
                                    </td>
                                    <td className="py-3 px-4 font-bold text-[#161616]">
                                        {a.expense.vendor?.name ?? a.expense.vendor_name_adhoc ?? 'Store / Cash'}
                                    </td>
                                    <td className="py-3 px-4 text-xs text-[#333333]">
                                        {a.description || 'General Site Expense'}
                                    </td>
                                    <td className="py-3 px-4 font-mono text-xs font-semibold text-[#161616]">
                                        <Link href={route('expenses.show', a.expense.id)} className="hover:underline">
                                            {a.expense.expense_code}
                                        </Link>
                                    </td>
                                    <td className="py-3 px-4 text-right font-extrabold text-[#161616] tabular-nums">
                                        {formatCurrency(a.line_total)}
                                    </td>
                                    <td className="py-3 px-4 text-center">
                                        <span
                                            className={`text-xs px-2 py-0.5 rounded-full font-bold border ${
                                                a.expense.state === 'Posted'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                    : 'bg-[#F5F5F5] text-[#555555] border-[#D1D1D1]'
                                            }`}
                                        >
                                            {a.expense.state}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {filteredAllocations.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="py-8 text-center text-[#888888]">
                                        No expenses matching the criteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        {filteredAllocations.length > 0 && (
                            <tfoot className="bg-[#F8F9FA] border-t-2 border-[#D1D1D1] font-extrabold text-[#161616]">
                                <tr>
                                    <td colSpan={4} className="py-3.5 px-4 text-right uppercase text-xs tracking-wider text-[#555555]">
                                        Total Shown Expenses:
                                    </td>
                                    <td className="py-3.5 px-4 text-right text-base text-[#161616] tabular-nums">
                                        {formatCurrency(filteredTotal)}
                                    </td>
                                    <td></td>
                                </tr>
                            </tfoot>
                        )}
                    </table>
                </div>
            </div>
        </div>
    );
}
