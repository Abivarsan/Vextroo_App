import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import React from 'react';

interface SettingsData {
    currency: string;
    timezone: string;
    standard_hours_per_day: number;
    overtime_multiplier: number;
}

interface Props {
    settings: SettingsData;
}

export default function Settings({ settings }: Props) {
    // Operational parameters form
    const opForm = useForm({
        standard_hours_per_day: settings.standard_hours_per_day || 8.0,
        overtime_multiplier: settings.overtime_multiplier || 1.5,
    });

    const handleUpdateSettings = (e: React.FormEvent) => {
        e.preventDefault();
        opForm.post(route('settings.update'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <div className="flex items-center space-x-2 text-xs text-[#666666] mb-1">
                        <span className="font-medium text-[#161616]">Manage</span>
                        <span>/</span>
                        <span>Operational &amp; Labor Baseline</span>
                    </div>
                    <h1 className="text-xl font-bold text-[#161616] tracking-tight">
                        Operational &amp; Labor Baseline
                    </h1>
                    <p className="text-sm text-[#666666]">
                        Configure global workday standards, overtime multipliers, and labor calculation baselines across all project sites.
                    </p>
                </div>
            }
        >
            <Head title="Operational & Labor Baseline" />

            <div className="space-y-6 animate-fade-in">
                {/* Global Operational Rules Card */}
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl p-6 sm:p-8 shadow-sm max-w-4xl">
                    <div className="border-b border-[#E5E5E5] pb-4 mb-6">
                        <h2 className="text-base font-bold text-[#161616] mb-1">
                            Operational &amp; Labor Baseline
                        </h2>
                        <p className="text-xs text-[#666666]">
                            These parameters govern daily attendance duration thresholds and overtime wage rate calculations across all project sites.
                        </p>
                    </div>

                    <form onSubmit={handleUpdateSettings} className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1.5">
                                    Base Standard Hours / Day
                                </label>
                                <div className="flex items-center">
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        step="0.5"
                                        min="1"
                                        max="24"
                                        value={opForm.data.standard_hours_per_day}
                                        onChange={(e) =>
                                            opForm.setData(
                                                'standard_hours_per_day',
                                                parseFloat(e.target.value) || 0
                                            )
                                        }
                                        className="w-full min-h-[44px] sm:min-h-0 bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-base sm:text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2 px-3"
                                        required
                                    />
                                    <span className="ml-2.5 text-sm text-[#666666] font-medium shrink-0">
                                        hrs
                                    </span>
                                </div>
                                <span className="text-xs text-[#666666] mt-1.5 block">
                                    Standard shift duration threshold (Default: 8.0 hours)
                                </span>
                                {opForm.errors.standard_hours_per_day && (
                                    <p className="text-xs text-[#DF0A14] mt-1 font-medium">
                                        {opForm.errors.standard_hours_per_day}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1.5">
                                    Overtime Pay Multiplier
                                </label>
                                <div className="flex items-center">
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        step="0.05"
                                        min="1"
                                        max="5"
                                        value={opForm.data.overtime_multiplier}
                                        onChange={(e) =>
                                            opForm.setData(
                                                'overtime_multiplier',
                                                parseFloat(e.target.value) || 0
                                            )
                                        }
                                        className="w-full min-h-[44px] sm:min-h-0 bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-base sm:text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2 px-3"
                                        required
                                    />
                                    <span className="ml-2.5 text-sm text-[#666666] font-medium shrink-0">
                                        &times;
                                    </span>
                                </div>
                                <span className="text-xs text-[#666666] mt-1.5 block">
                                    Formula: Overtime Wage = Base Hourly Rate &times;{' '}
                                    {opForm.data.overtime_multiplier}
                                </span>
                                {opForm.errors.overtime_multiplier && (
                                    <p className="text-xs text-[#DF0A14] mt-1 font-medium">
                                        {opForm.errors.overtime_multiplier}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-[#F0F0F0]">
                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1.5">
                                    Reporting Currency
                                </label>
                                <input
                                    type="text"
                                    value={settings.currency}
                                    disabled
                                    className="w-full min-h-[44px] sm:min-h-0 bg-[#F5F5F5] border border-[#D1D1D1] rounded-lg text-base sm:text-sm text-[#666666] cursor-not-allowed font-mono py-2 px-3"
                                />
                                <span className="text-xs text-[#666666] mt-1.5 block">
                                    British Pound Sterling (GBP, £)
                                </span>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1.5">
                                    System Timezone
                                </label>
                                <input
                                    type="text"
                                    value={settings.timezone}
                                    disabled
                                    className="w-full min-h-[44px] sm:min-h-0 bg-[#F5F5F5] border border-[#D1D1D1] rounded-lg text-base sm:text-sm text-[#666666] cursor-not-allowed font-mono py-2 px-3"
                                />
                                <span className="text-xs text-[#666666] mt-1.5 block">
                                    Europe/London (GMT/BST - Automatic Daylight Saving Time)
                                </span>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-[#E5E5E5] flex justify-end">
                            <button
                                type="submit"
                                disabled={opForm.processing}
                                className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] rounded-lg text-sm font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50"
                            >
                                {opForm.processing ? 'Saving...' : 'Update Operational Baselines'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
