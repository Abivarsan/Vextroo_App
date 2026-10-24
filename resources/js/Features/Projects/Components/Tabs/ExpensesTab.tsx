import React from 'react';
import { Link } from '@inertiajs/react';
import { formatCurrency } from '@/utils/formatters';
import { ProjectDetail } from '../../Types/project.types';

interface Props {
    project: ProjectDetail;
}

export default function ExpensesTab({ project }: Props) {
    return (
        <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm animate-fade-in">
            <h2 className="text-base font-bold text-[#161616] mb-4">Direct Project Expenses</h2>
            <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-semibold tracking-wider">
                    <tr>
                        <th className="py-3 px-4 text-left">Code</th>
                        <th className="py-3 px-4 text-left">Date</th>
                        <th className="py-3 px-4 text-left">Vendor</th>
                        <th className="py-3 px-4 text-left">Category</th>
                        <th className="py-3 px-4 text-right">Line Total</th>
                        <th className="py-3 px-4 text-center">State</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                    {project.expense_allocations.map((a) => (
                        <tr key={a.id} className="hover:bg-[#F9F9F9] transition-colors">
                            <td className="py-3 px-4 font-semibold text-[#DF0A14]">
                                <Link href={route('expenses.show', a.expense.id)} className="hover:underline">
                                    {a.expense.expense_code}
                                </Link>
                            </td>
                            <td className="py-3 px-4 text-[#666666]">{a.expense.expense_date}</td>
                            <td className="py-3 px-4 text-[#161616]">{a.expense.vendor?.name ?? '—'}</td>
                            <td className="py-3 px-4 text-[#666666]">{a.category?.name}</td>
                            <td className="py-3 px-4 text-right font-bold text-[#161616]">{formatCurrency(a.line_total)}</td>
                            <td className="py-3 px-4 text-center">
                                <span
                                    className={`text-xs px-2 py-0.5 rounded font-bold border ${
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
                    {project.expense_allocations.length === 0 && (
                        <tr>
                            <td colSpan={6} className="py-6 text-center text-[#888888]">
                                No expenses allocated to this project yet.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
