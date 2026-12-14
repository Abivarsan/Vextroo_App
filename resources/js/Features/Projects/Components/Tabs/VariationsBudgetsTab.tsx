import React from 'react';
import { useForm } from '@inertiajs/react';
import { formatCurrency, getLondonTodayDate } from '@/utils/formatters';
import { ProjectDetail } from '../../Types/project.types';

interface Props {
    project: ProjectDetail;
}

export default function VariationsBudgetsTab({ project }: Props) {
    const variationForm = useForm({
        description: '',
        variation_amount: '',
        state: 'Draft',
        decision_date: getLondonTodayDate(),
    });

    const handleAddVariation = (e: React.FormEvent) => {
        e.preventDefault();
        variationForm.post(route('projects.variations.store', project.id), {
            onSuccess: () => variationForm.reset(),
        });
    };

    const approvedVariationsTotal = project.variations
        .filter((v) => v.state === 'Approved')
        .reduce((sum, v) => sum + Number(v.variation_amount), 0);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
            {/* Variations List */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-bold text-[#161616]">Change Orders &amp; Variations</h2>
                    <span className="text-xs font-mono font-bold text-[#666666]">
                        {project.variations.length} Orders
                    </span>
                </div>
                <div className="space-y-3 mb-6 max-h-[380px] overflow-y-auto pr-1">
                    {project.variations.map((v) => (
                        <div key={v.id} className="p-3 rounded-xl border border-[#E5E5E5] bg-[#F9F9F9] flex justify-between items-center">
                            <div>
                                <div className="text-xs font-mono font-bold text-[#161616]">{v.variation_code}</div>
                                <div className="text-sm font-semibold text-[#161616]">{v.description}</div>
                                <div className="text-xs text-[#666666]">{v.decision_date}</div>
                            </div>
                            <div className="text-right">
                                <div className="text-sm font-bold text-[#161616]">{formatCurrency(v.variation_amount)}</div>
                                <span className={`text-xs px-2 py-0.5 rounded font-bold border ${
                                    v.state === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                    v.state === 'Rejected' ? 'bg-red-50 text-[#DF0A14] border-red-200' : 'bg-[#F5F5F5] text-[#555555] border-[#D1D1D1]'
                                }`}>
                                    {v.state}
                                </span>
                            </div>
                        </div>
                    ))}
                    {project.variations.length === 0 && (
                        <p className="text-sm text-[#888888] py-4 text-center">No variation orders recorded yet.</p>
                    )}
                </div>

                {/* Contract Adjustment Summary Card */}
                <div className="border-t border-[#E5E5E5] pt-4 grid grid-cols-2 gap-4 text-xs">
                    <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E5E5E5]">
                        <span className="text-[#666666] block">Original Contract</span>
                        <span className="text-sm font-bold text-[#161616]">{formatCurrency(project.contract_amount)}</span>
                    </div>
                    <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E5E5E5]">
                        <span className="text-[#666666] block">Approved Variations</span>
                        <span className={`text-sm font-bold ${approvedVariationsTotal >= 0 ? 'text-emerald-700' : 'text-[#DF0A14]'}`}>
                            {formatCurrency(approvedVariationsTotal)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Record New Variation Form */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm">
                <h2 className="text-base font-bold text-[#161616] mb-1">Record New Variation Order</h2>
                <p className="text-xs text-[#666666] mb-6">
                    Add formal contract scope additions or deductions with client approval status.
                </p>

                <form onSubmit={handleAddVariation} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold uppercase text-[#161616] mb-1.5 tracking-wider">
                            Scope / Description *
                        </label>
                        <input
                            type="text"
                            placeholder="e.g. Additional electrical conduit in corridor, plumbing re-routing..."
                            value={variationForm.data.description}
                            onChange={(e) => variationForm.setData('description', e.target.value)}
                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1.5 tracking-wider">
                                Amount (£) *
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={variationForm.data.variation_amount}
                                onChange={(e) => variationForm.setData('variation_amount', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm font-semibold focus:ring-[#161616] focus:border-[#161616]"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1.5 tracking-wider">
                                Approval State
                            </label>
                            <select
                                value={variationForm.data.state}
                                onChange={(e) => variationForm.setData('state', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-bold focus:ring-[#161616] focus:border-[#161616]"
                            >
                                <option value="Draft">Draft (Pending)</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase text-[#161616] mb-1.5 tracking-wider">
                            Decision / Effective Date
                        </label>
                        <input
                            type="date"
                            value={variationForm.data.decision_date}
                            onChange={(e) => variationForm.setData('decision_date', e.target.value)}
                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                        />
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={variationForm.processing}
                            className="w-full bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] py-2.5 rounded-xl text-xs font-bold shadow-md shadow-[#DF0A14]/20 transition active:scale-98"
                        >
                            Record Variation Order
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
