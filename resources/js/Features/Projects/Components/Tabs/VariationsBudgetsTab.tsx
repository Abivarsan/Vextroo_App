import React from 'react';
import { useForm } from '@inertiajs/react';
import { formatCurrency, getLondonTodayDate } from '@/utils/formatters';
import { ProjectDetail } from '../../Types/project.types';

interface Props {
    project: ProjectDetail;
    categories: Array<{ id: number; name: string }>;
}

export default function VariationsBudgetsTab({ project, categories }: Props) {
    const variationForm = useForm({
        description: '',
        variation_amount: '',
        state: 'Draft',
        decision_date: getLondonTodayDate(),
    });

    const budgetForm = useForm({
        category_id: categories[0]?.id ? String(categories[0].id) : '',
        budget_amount: '',
    });

    const handleAddVariation = (e: React.FormEvent) => {
        e.preventDefault();
        variationForm.post(route('projects.variations.store', project.id), {
            onSuccess: () => variationForm.reset(),
        });
    };

    const handleAddBudget = (e: React.FormEvent) => {
        e.preventDefault();
        budgetForm.post(route('projects.budgets.store', project.id), {
            onSuccess: () => budgetForm.reset('budget_amount'),
        });
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
            {/* Variations */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm">
                <h2 className="text-base font-bold text-[#161616] mb-4">Change Orders &amp; Variations</h2>
                <div className="space-y-3 mb-6">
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
                        <p className="text-sm text-[#888888]">No variation orders recorded.</p>
                    )}
                </div>

                {/* Add Variation Form */}
                <form onSubmit={handleAddVariation} className="border-t border-[#E5E5E5] pt-4 space-y-3">
                    <h3 className="text-xs font-bold uppercase text-[#161616] tracking-wider">Record New Variation</h3>
                    <input
                        type="text"
                        placeholder="Description of variation / scope change"
                        value={variationForm.data.description}
                        onChange={(e) => variationForm.setData('description', e.target.value)}
                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                        required
                    />
                    <div className="grid grid-cols-2 gap-3">
                        <input
                            type="number"
                            step="0.01"
                            placeholder="Amount (£)"
                            value={variationForm.data.variation_amount}
                            onChange={(e) => variationForm.setData('variation_amount', e.target.value)}
                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm font-semibold focus:ring-[#161616] focus:border-[#161616]"
                            required
                        />
                        <select
                            value={variationForm.data.state}
                            onChange={(e) => variationForm.setData('state', e.target.value)}
                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-bold focus:ring-[#161616] focus:border-[#161616]"
                        >
                            <option value="Draft">Draft</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                    </div>
                    <button
                        type="submit"
                        disabled={variationForm.processing}
                        className="w-full bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] py-2 rounded-xl text-xs font-bold shadow-md shadow-[#DF0A14]/20 transition"
                    >
                        Record Variation Order
                    </button>
                </form>
            </div>

            {/* Category Budgets */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm">
                <h2 className="text-base font-bold text-[#161616] mb-4">Category Budgets</h2>
                <div className="space-y-3 mb-6">
                    {project.budgets.map((b) => (
                        <div key={b.id} className="p-3 rounded-xl border border-[#E5E5E5] bg-[#F9F9F9] flex justify-between items-center">
                            <div className="font-semibold text-[#161616] text-sm">{b.category?.name}</div>
                            <div className="font-bold text-[#161616] text-sm">{formatCurrency(b.budget_amount)}</div>
                        </div>
                    ))}
                    {project.budgets.length === 0 && (
                        <p className="text-sm text-[#888888]">No category budgets defined.</p>
                    )}
                </div>

                {/* Set Budget Form */}
                <form onSubmit={handleAddBudget} className="border-t border-[#E5E5E5] pt-4 space-y-3">
                    <h3 className="text-xs font-bold uppercase text-[#161616] tracking-wider">Set Category Budget</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <select
                            value={budgetForm.data.category_id}
                            onChange={(e) => budgetForm.setData('category_id', e.target.value)}
                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            required
                        >
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                        <input
                            type="number"
                            step="0.01"
                            placeholder="Budget Amount (£)"
                            value={budgetForm.data.budget_amount}
                            onChange={(e) => budgetForm.setData('budget_amount', e.target.value)}
                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm font-semibold focus:ring-[#161616] focus:border-[#161616]"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={budgetForm.processing}
                        className="w-full bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] py-2 rounded-xl text-xs font-bold shadow-md shadow-[#DF0A14]/20 transition"
                    >
                        Save Budget
                    </button>
                </form>
            </div>
        </div>
    );
}
