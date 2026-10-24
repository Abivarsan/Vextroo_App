import React from 'react';
import { formatCurrency } from '@/utils/formatters';
import { ProjectDetail } from '../Types/project.types';

interface Props {
    project: ProjectDetail;
}

export default function ProjectSummaryCards({ project }: Props) {
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
            <div className="rounded-2xl bg-[#FFFFFF] p-3.5 border border-[#D1D1D1] shadow-sm text-left">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">Revised Contract (RCV)</div>
                <div className="text-base sm:text-lg font-black text-[#161616] mt-1 tabular-nums truncate">
                    {formatCurrency(project.revised_contract_value)}
                </div>
            </div>
            <div className="rounded-2xl bg-[#FFFFFF] p-3.5 border border-[#D1D1D1] shadow-sm text-left">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">Materials &amp; Costs</div>
                <div className="text-base sm:text-lg font-bold text-[#161616] mt-1 tabular-nums truncate">
                    {formatCurrency(project.non_labour_incurred_cost)}
                </div>
            </div>
            <div className="rounded-2xl bg-[#FFFFFF] p-3.5 border border-[#D1D1D1] shadow-sm text-left">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">Labour Wages</div>
                <div className="text-base sm:text-lg font-bold text-[#161616] mt-1 tabular-nums truncate">
                    {formatCurrency(project.earned_labour_cost)}
                </div>
            </div>
            <div className="rounded-2xl bg-[#FFFFFF] p-3.5 border border-[#D1D1D1] shadow-sm text-left">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">Total Direct Cost</div>
                <div className="text-base sm:text-lg font-black text-[#161616] mt-1 tabular-nums truncate">
                    {formatCurrency(project.direct_cost)}
                </div>
            </div>
            <div className="rounded-2xl bg-emerald-50/50 p-3.5 border border-emerald-200 shadow-sm text-left">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Gross Margin</div>
                <div className="text-base sm:text-lg font-black text-emerald-700 mt-1 tabular-nums truncate">
                    {formatCurrency(project.indicative_profit)}
                </div>
            </div>
            <div className="rounded-2xl bg-amber-50/50 p-3.5 border border-amber-200 shadow-sm text-left">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Client Balance Due</div>
                <div className="text-base sm:text-lg font-black text-amber-700 mt-1 tabular-nums truncate">
                    {formatCurrency(project.contract_balance)}
                </div>
            </div>
        </div>
    );
}
