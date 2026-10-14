import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

interface CategoryItem {
    id: number;
    name: string;
    description: string | null;
}

interface TradeItem {
    id: number;
    name: string;
    description: string | null;
}

interface SettingsData {
    currency: string;
    timezone: string;
    standard_hours_per_day: number;
    overtime_multiplier: number;
}

interface Props {
    categories: CategoryItem[];
    trades: TradeItem[];
    settings: SettingsData;
}

export default function Settings({ categories, trades, settings }: Props) {
    const [showCatModal, setShowCatModal] = useState(false);
    const [showTradeModal, setShowTradeModal] = useState(false);

    // Operational parameters form
    const opForm = useForm({
        standard_hours_per_day: settings.standard_hours_per_day || 8.0,
        overtime_multiplier: settings.overtime_multiplier || 1.5,
    });

    // Category form
    const catForm = useForm({
        name: '',
        description: '',
    });

    // Trade form
    const tradeForm = useForm({
        name: '',
        description: '',
    });

    const handleUpdateSettings = (e: React.FormEvent) => {
        e.preventDefault();
        opForm.post(route('settings.update'));
    };

    const handleStoreCategory = (e: React.FormEvent) => {
        e.preventDefault();
        catForm.post(route('settings.categories.store'), {
            onSuccess: () => {
                catForm.reset();
                setShowCatModal(false);
            },
        });
    };

    const handleStoreTrade = (e: React.FormEvent) => {
        e.preventDefault();
        tradeForm.post(route('settings.trades.store'), {
            onSuccess: () => {
                tradeForm.reset();
                setShowTradeModal(false);
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <div className="flex items-center space-x-2 text-xs text-slate-500 mb-1">
                        <span className="font-medium text-slate-700">Configuration</span>
                        <span>/</span>
                        <span>Master Parameters</span>
                    </div>
                    <h1 className="text-xl font-bold text-slate-900">System & Operational Settings</h1>
                    <p className="text-sm text-slate-500">Configure global workday standards, overtime multipliers, expense categories, and workforce trades.</p>
                </div>
            }
        >
            <Head title="Operational Settings" />

            <div className="space-y-6">
                {/* 1. Global Operational Rules Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                    <h2 className="text-base font-bold text-slate-900 mb-1">Operational & Labor Baseline (D01, D07, D12)</h2>
                    <p className="text-xs text-slate-500 mb-6">These parameters govern daily attendance duration thresholds and overtime wage rate calculations across all project sites.</p>

                    <form onSubmit={handleUpdateSettings} className="space-y-4 max-w-2xl">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Base Standard Hours / Day
                                </label>
                                <div className="flex items-center">
                                    <input
                                        type="number"
                                        step="0.5"
                                        min="1"
                                        max="24"
                                        value={opForm.data.standard_hours_per_day}
                                        onChange={(e) => opForm.setData('standard_hours_per_day', parseFloat(e.target.value) || 0)}
                                        className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    />
                                    <span className="ml-2 text-sm text-slate-500 font-medium">hrs</span>
                                </div>
                                <span className="text-xs text-slate-400 mt-1 block">Default: 8.0 hours standard working day</span>
                                {opForm.errors.standard_hours_per_day && (
                                    <p className="text-xs text-rose-500 mt-1">{opForm.errors.standard_hours_per_day}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Overtime Pay Multiplier
                                </label>
                                <div className="flex items-center">
                                    <input
                                        type="number"
                                        step="0.05"
                                        min="1"
                                        max="5"
                                        value={opForm.data.overtime_multiplier}
                                        onChange={(e) => opForm.setData('overtime_multiplier', parseFloat(e.target.value) || 0)}
                                        className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    />
                                    <span className="ml-2 text-sm text-slate-500 font-medium">&times;</span>
                                </div>
                                <span className="text-xs text-slate-400 mt-1 block">Formula: Overtime Wage = Base Hourly Rate &times; {opForm.data.overtime_multiplier}</span>
                                {opForm.errors.overtime_multiplier && (
                                    <p className="text-xs text-rose-500 mt-1">{opForm.errors.overtime_multiplier}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Reporting Currency
                                </label>
                                <input
                                    type="text"
                                    value={settings.currency}
                                    disabled
                                    className="w-full bg-slate-100 border-slate-300 rounded-lg text-sm text-slate-600 cursor-not-allowed font-mono"
                                />
                                <span className="text-xs text-slate-400 mt-1 block">Fixed to Sri Lankan Rupee (LKR) per FRS</span>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    System Timezone
                                </label>
                                <input
                                    type="text"
                                    value={settings.timezone}
                                    disabled
                                    className="w-full bg-slate-100 border-slate-300 rounded-lg text-sm text-slate-600 cursor-not-allowed font-mono"
                                />
                                <span className="text-xs text-slate-400 mt-1 block">Asia/Colombo (UTC+05:30) per D15</span>
                            </div>
                        </div>

                        <div className="pt-3">
                            <button
                                type="submit"
                                disabled={opForm.processing}
                                className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
                            >
                                {opForm.processing ? 'Saving...' : 'Update Operational Baselines'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* 2. Expense Categories & Trades Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Expense Categories */}
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                            <div>
                                <h3 className="font-bold text-slate-900">Cost & Expense Categories</h3>
                                <p className="text-xs text-slate-500">Categories used for invoice itemization & cost allocation</p>
                            </div>
                            <button
                                onClick={() => setShowCatModal(true)}
                                className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700"
                            >
                                + Add Category
                            </button>
                        </div>
                        <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
                            {categories.map((c) => (
                                <div key={c.id} className="p-3 hover:bg-slate-50 flex justify-between items-center">
                                    <div>
                                        <div className="font-semibold text-sm text-slate-900">{c.name}</div>
                                        {c.description && <div className="text-xs text-slate-500">{c.description}</div>}
                                    </div>
                                    <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">
                                        Active
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Trades */}
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                            <div>
                                <h3 className="font-bold text-slate-900">Workforce Trades & Classifications</h3>
                                <p className="text-xs text-slate-500">Skill sets assigned to field labor and salary tiers</p>
                            </div>
                            <button
                                onClick={() => setShowTradeModal(true)}
                                className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700"
                            >
                                + Add Trade
                            </button>
                        </div>
                        <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
                            {trades.map((t) => (
                                <div key={t.id} className="p-3 hover:bg-slate-50 flex justify-between items-center">
                                    <div>
                                        <div className="font-semibold text-sm text-slate-900">{t.name}</div>
                                        {t.description && <div className="text-xs text-slate-500">{t.description}</div>}
                                    </div>
                                    <span className="text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
                                        Skill Class
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal: Add Category */}
            {showCatModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-200">
                            <h3 className="text-lg font-bold text-slate-900">Add Expense Category</h3>
                            <button
                                onClick={() => setShowCatModal(false)}
                                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>
                        <form onSubmit={handleStoreCategory} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Category Name *
                                </label>
                                <input
                                    type="text"
                                    value={catForm.data.name}
                                    onChange={(e) => catForm.setData('name', e.target.value)}
                                    placeholder="e.g. Scaffolding & Formwork"
                                    className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                                {catForm.errors.name && <p className="text-xs text-rose-500 mt-1">{catForm.errors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    rows={2}
                                    value={catForm.data.description}
                                    onChange={(e) => catForm.setData('description', e.target.value)}
                                    placeholder="Brief explanation of costs mapped here..."
                                    className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setShowCatModal(false)}
                                    className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={catForm.processing}
                                    className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700"
                                >
                                    Save Category
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Add Trade */}
            {showTradeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-200">
                            <h3 className="text-lg font-bold text-slate-900">Add Workforce Trade</h3>
                            <button
                                onClick={() => setShowTradeModal(false)}
                                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
                            >
                                &times;
                            </button>
                        </div>
                        <form onSubmit={handleStoreTrade} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Trade Name *
                                </label>
                                <input
                                    type="text"
                                    value={tradeForm.data.name}
                                    onChange={(e) => tradeForm.setData('name', e.target.value)}
                                    placeholder="e.g. Scaffolder / Tile Mason"
                                    className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                                {tradeForm.errors.name && <p className="text-xs text-rose-500 mt-1">{tradeForm.errors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    rows={2}
                                    value={tradeForm.data.description}
                                    onChange={(e) => tradeForm.setData('description', e.target.value)}
                                    placeholder="Skill duties, tools utilized..."
                                    className="w-full border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setShowTradeModal(false)}
                                    className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={tradeForm.processing}
                                    className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700"
                                >
                                    Save Trade
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
