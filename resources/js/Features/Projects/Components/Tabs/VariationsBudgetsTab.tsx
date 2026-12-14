import InputError from '@/Components/InputError';
import { formatCurrency, getLondonTodayDate } from '@/utils/formatters';
import { ProjectDetail } from '../../Types/project.types';
import { useForm } from '@inertiajs/react';
import { ChevronDown, Plus } from 'lucide-react';
import React, { useEffect, useState } from 'react';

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

    const hasVariationErrors = Object.keys(variationForm.errors).length > 0;
    const [showCreateVariation, setShowCreateVariation] = useState(
        project.variations.length === 0 || hasVariationErrors
    );

    useEffect(() => {
        if (hasVariationErrors) {
            setShowCreateVariation(true);
        }
    }, [hasVariationErrors]);

    const handleAddVariation = (e: React.FormEvent) => {
        e.preventDefault();
        if (variationForm.processing) return;
        variationForm.post(route('projects.variations.store', project.id), {
            preserveScroll: true,
            onSuccess: () => variationForm.reset(),
        });
    };

    const approvedVariationsTotal = project.variations
        .filter((v) => v.state === 'Approved')
        .reduce((sum, v) => sum + Number(v.variation_amount), 0);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
            {/* Variations List */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-5 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-bold text-[#161616]">
                        Change Orders &amp; Variations
                    </h2>
                    <span className="text-xs font-mono font-bold text-[#666666]">
                        {project.variations.length} Orders
                    </span>
                </div>
                <div className="space-y-3 mb-6 max-h-[380px] overflow-y-auto pr-1">
                    {project.variations.map((v) => (
                        <div
                            key={v.id}
                            className="p-3 rounded-xl border border-[#E5E5E5] bg-[#F9F9F9] flex justify-between items-center gap-3"
                        >
                            <div className="min-w-0">
                                <div className="text-xs font-mono font-bold text-[#161616]">
                                    {v.variation_code}
                                </div>
                                <div className="text-sm font-semibold text-[#161616] break-words">
                                    {v.description}
                                </div>
                                <div className="text-xs text-[#666666]">{v.decision_date}</div>
                            </div>
                            <div className="text-right shrink-0">
                                <div className="text-sm font-bold text-[#161616] tabular-nums">
                                    {formatCurrency(v.variation_amount)}
                                </div>
                                <span
                                    className={`text-xs px-2 py-0.5 rounded font-bold border ${
                                        v.state === 'Approved'
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            : v.state === 'Rejected'
                                              ? 'bg-red-50 text-[#DF0A14] border-red-200'
                                              : 'bg-[#F5F5F5] text-[#555555] border-[#D1D1D1]'
                                    }`}
                                >
                                    {v.state}
                                </span>
                            </div>
                        </div>
                    ))}
                    {project.variations.length === 0 && (
                        <p className="text-sm text-[#888888] py-4 text-center">
                            No variation orders recorded yet.
                        </p>
                    )}
                </div>

                {/* Contract Adjustment Summary Card */}
                <div className="border-t border-[#E5E5E5] pt-4 grid grid-cols-2 gap-4 text-xs">
                    <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E5E5E5]">
                        <span className="text-[#666666] block">Original Contract</span>
                        <span className="text-sm font-bold text-[#161616] tabular-nums">
                            {formatCurrency(project.contract_amount)}
                        </span>
                    </div>
                    <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E5E5E5]">
                        <span className="text-[#666666] block">Approved Variations</span>
                        <span
                            className={`text-sm font-bold tabular-nums ${
                                approvedVariationsTotal >= 0
                                    ? 'text-emerald-700'
                                    : 'text-[#DF0A14]'
                            }`}
                        >
                            {formatCurrency(approvedVariationsTotal)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Collapsible Record New Variation Form */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl shadow-sm self-start">
                <button
                    type="button"
                    onClick={() => setShowCreateVariation((prev) => !prev)}
                    aria-expanded={showCreateVariation}
                    aria-controls="record-variation-panel"
                    className="flex w-full items-center justify-between gap-3 p-5 sm:p-6 text-left rounded-2xl hover:bg-[#FAFAFA] transition-colors"
                >
                    <div>
                        <h2 className="text-base font-bold text-[#161616] flex items-center gap-2">
                            <Plus aria-hidden="true" className="w-4 h-4 text-[#DF0A14]" />
                            <span>Record New Variation Order</span>
                        </h2>
                        <p className="text-xs text-[#666666] mt-0.5">
                            Add formal contract scope additions or deductions with client approval status.
                        </p>
                    </div>
                    <ChevronDown
                        aria-hidden="true"
                        className={`w-5 h-5 text-[#666666] shrink-0 transition-transform duration-150 ${
                            showCreateVariation ? 'rotate-180 text-[#161616]' : ''
                        }`}
                    />
                </button>

                <div
                    id="record-variation-panel"
                    hidden={!showCreateVariation}
                    className="px-5 pb-5 pt-2 sm:px-6 sm:pb-6 border-t border-[#E5E5E5]"
                >
                    <form onSubmit={handleAddVariation} className="space-y-4 pt-2">
                        <div>
                            <label
                                htmlFor="variation-desc"
                                className="block text-xs font-bold uppercase text-[#161616] mb-1.5 tracking-wider"
                            >
                                Scope / Description *
                            </label>
                            <input
                                id="variation-desc"
                                type="text"
                                placeholder="e.g. Additional electrical conduit in corridor..."
                                value={variationForm.data.description}
                                onChange={(e) =>
                                    variationForm.setData('description', e.target.value)
                                }
                                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                required
                            />
                            <InputError message={variationForm.errors.description} />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label
                                    htmlFor="variation-amount"
                                    className="block text-xs font-bold uppercase text-[#161616] mb-1.5 tracking-wider"
                                >
                                    Amount (£) *
                                </label>
                                <input
                                    id="variation-amount"
                                    type="number"
                                    step="0.01"
                                    placeholder="0.00"
                                    value={variationForm.data.variation_amount}
                                    onChange={(e) =>
                                        variationForm.setData('variation_amount', e.target.value)
                                    }
                                    className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm font-semibold focus:ring-[#161616] focus:border-[#161616]"
                                    required
                                />
                                <InputError message={variationForm.errors.variation_amount} />
                            </div>
                            <div>
                                <label
                                    htmlFor="variation-state"
                                    className="block text-xs font-bold uppercase text-[#161616] mb-1.5 tracking-wider"
                                >
                                    Approval State
                                </label>
                                <select
                                    id="variation-state"
                                    value={variationForm.data.state}
                                    onChange={(e) =>
                                        variationForm.setData('state', e.target.value)
                                    }
                                    className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-bold focus:ring-[#161616] focus:border-[#161616]"
                                >
                                    <option value="Draft">Draft (Pending)</option>
                                    <option value="Approved">Approved</option>
                                    <option value="Rejected">Rejected</option>
                                </select>
                                <InputError message={variationForm.errors.state} />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="variation-date"
                                className="block text-xs font-bold uppercase text-[#161616] mb-1.5 tracking-wider"
                            >
                                Decision / Effective Date
                            </label>
                            <input
                                id="variation-date"
                                type="date"
                                value={variationForm.data.decision_date}
                                onChange={(e) =>
                                    variationForm.setData('decision_date', e.target.value)
                                }
                                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            />
                            <InputError message={variationForm.errors.decision_date} />
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={variationForm.processing}
                                className="w-full min-h-[44px] bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] py-2.5 rounded-xl text-xs font-bold shadow-md shadow-[#DF0A14]/20 transition disabled:opacity-60"
                            >
                                {variationForm.processing
                                    ? 'Recording Variation...'
                                    : 'Record Variation Order'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
