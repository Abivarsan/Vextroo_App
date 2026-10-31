import React from 'react';
import { formatCurrency } from '@/utils/formatters';
import { ProjectDetail } from '../../Types/project.types';

interface Props {
    project: ProjectDetail;
}

export default function FinancialsTab({ project }: Props) {
    const approvedVariationsTotal = project.variations
        .filter((v) => v.state === 'Approved')
        .reduce((acc, v) => acc + Number(v.variation_amount), 0);

    return (
        <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm max-w-4xl animate-fade-in">
            <h2 className="text-base font-bold text-[#161616] mb-4">Project Financial Statement (Formula Definition)</h2>
            <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                <tbody className="divide-y divide-[#E5E5E5]">
                    <tr>
                        <td className="py-3 text-[#666666] font-medium">Original Approved Contract Amount</td>
                        <td className="py-3 text-right font-bold text-[#161616]">{formatCurrency(project.contract_amount)}</td>
                    </tr>
                    <tr>
                        <td className="py-3 text-[#666666]">Approved Variations (Change Orders)</td>
                        <td className="py-3 text-right font-medium text-[#161616]">
                            + {formatCurrency(approvedVariationsTotal)}
                        </td>
                    </tr>
                    <tr className="bg-[#F5F5F5] font-bold">
                        <td className="py-3 px-3 text-[#161616]">Revised Contract Value (RCV)</td>
                        <td className="py-3 px-3 text-right text-[#161616]">{formatCurrency(project.revised_contract_value)}</td>
                    </tr>
                    <tr>
                        <td className="py-3 text-[#666666] pl-4">• Posted Non-Labour Direct Expenses (Materials/Equipment)</td>
                        <td className="py-3 text-right text-[#666666]">{formatCurrency(project.non_labour_incurred_cost)}</td>
                    </tr>
                    <tr>
                        <td className="py-3 text-[#666666] pl-4">• Earned Internal Labour Wages (Recognized Work Logs)</td>
                        <td className="py-3 text-right text-[#666666]">{formatCurrency(project.earned_labour_cost)}</td>
                    </tr>
                    <tr className="bg-[#F5F5F5] font-bold">
                        <td className="py-3 px-3 text-[#161616]">Total Project Direct Cost (Incurred)</td>
                        <td className="py-3 px-3 text-right text-[#161616]">{formatCurrency(project.direct_cost)}</td>
                    </tr>
                    <tr className="bg-emerald-50 font-bold text-base">
                        <td className="py-3 px-3 text-emerald-800">Indicative Gross Profit (RCV - Direct Cost)</td>
                        <td className="py-3 px-3 text-right text-emerald-800">{formatCurrency(project.indicative_profit)}</td>
                    </tr>
                    <tr>
                        <td className="py-3 text-[#666666] font-medium">Indicative Gross Margin %</td>
                        <td className="py-3 text-right font-bold text-emerald-800">
                            {project.margin_percent !== null ? `${project.margin_percent}%` : 'N/A'}
                        </td>
                    </tr>
                    <tr className="border-t-2 border-[#D1D1D1]">
                        <td className="py-3 text-[#666666] font-medium">Cash Received from Client (Confirmed Receipts)</td>
                        <td className="py-3 text-right font-bold text-[#161616]">{formatCurrency(project.total_receipts)}</td>
                    </tr>
                    <tr className="bg-amber-50 font-bold">
                        <td className="py-3 px-3 text-amber-800">Client Contract Balance Remaining Due</td>
                        <td className="py-3 px-3 text-right text-amber-800">{formatCurrency(project.contract_balance)}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    );
}
