import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { PageProps } from '@/types';

interface CategoryItem {
    id: number;
    name: string;
    description: string | null;
    status: string;
    allocations_count?: number;
    budgets_count?: number;
}

interface TradeItem {
    id: number;
    name: string;
    description: string | null;
    status: string;
    workers_count?: number;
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
    const { auth } = usePage<PageProps>().props;
    const isAdmin = auth.user?.role?.toLowerCase() === 'admin';
    const [showCatModal, setShowCatModal] = useState(false);
    const [showTradeModal, setShowTradeModal] = useState(false);

    const handleToggleCategoryStatus = (category: CategoryItem) => {
        const nextStatus = category.status === 'active' ? 'inactive' : 'active';
        if (confirm(`Are you sure you want to change status for category "${category.name}" to ${nextStatus}?`)) {
            router.post(route('settings.categories.status', category.id));
        }
    };

    const handleDeleteCategory = (category: CategoryItem) => {
        const linkedTotal = (category.allocations_count || 0) + (category.budgets_count || 0);
        const warning = linkedTotal > 0
            ? `Expense category "${category.name}" has ${category.allocations_count || 0} linked expense allocation(s) and ${category.budgets_count || 0} budget(s).\n\nAre you sure you want to delete this category? Historical allocations and reports will persist in the database.`
            : `Are you sure you want to delete expense category "${category.name}"?`;

        if (confirm(warning)) {
            router.delete(route('settings.categories.destroy', category.id));
        }
    };

    const handleToggleTradeStatus = (trade: TradeItem) => {
        const nextStatus = trade.status === 'active' ? 'inactive' : 'active';
        if (confirm(`Are you sure you want to change status for trade "${trade.name}" to ${nextStatus}?`)) {
            router.post(route('settings.trades.status', trade.id));
        }
    };

    const handleDeleteTrade = (trade: TradeItem) => {
        const warning = (trade.workers_count || 0) > 0
            ? `Trade "${trade.name}" is assigned to ${trade.workers_count} worker(s).\n\nAre you sure you want to delete this trade? Historical worker profiles and attendance work logs will persist in the database.`
            : `Are you sure you want to delete trade "${trade.name}"?`;

        if (confirm(warning)) {
            router.delete(route('settings.trades.destroy', trade.id));
        }
    };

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
                    <div className="flex items-center space-x-2 text-xs text-[#666666] mb-1">
                        <span className="font-medium text-[#161616]">Configuration</span>
                        <span>/</span>
                        <span>Master Parameters</span>
                    </div>
                    <h1 className="text-xl font-bold text-[#161616] tracking-tight">System & Operational Settings</h1>
                    <p className="text-sm text-[#666666]">Configure global workday standards, overtime multipliers, expense categories, and workforce trades.</p>
                </div>
            }
        >
            <Head title="Operational Settings" />

            <div className="space-y-6 animate-fade-in">
                {/* 1. Global Operational Rules Card */}
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl p-6 shadow-sm">
                    <h2 className="text-base font-bold text-[#161616] mb-1">Operational & Labor Baseline (D01, D07, D12)</h2>
                    <p className="text-xs text-[#666666] mb-6">These parameters govern daily attendance duration thresholds and overtime wage rate calculations across all project sites.</p>

                    <form onSubmit={handleUpdateSettings} className="space-y-4 max-w-2xl">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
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
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                        required
                                    />
                                    <span className="ml-2 text-sm text-[#666666] font-medium">hrs</span>
                                </div>
                                <span className="text-xs text-[#666666] mt-1 block">Default: 8.0 hours standard working day</span>
                                {opForm.errors.standard_hours_per_day && (
                                    <p className="text-xs text-[#DF0A14] mt-1">{opForm.errors.standard_hours_per_day}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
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
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                        required
                                    />
                                    <span className="ml-2 text-sm text-[#666666] font-medium">&times;</span>
                                </div>
                                <span className="text-xs text-[#666666] mt-1 block">Formula: Overtime Wage = Base Hourly Rate &times; {opForm.data.overtime_multiplier}</span>
                                {opForm.errors.overtime_multiplier && (
                                    <p className="text-xs text-[#DF0A14] mt-1">{opForm.errors.overtime_multiplier}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Reporting Currency
                                </label>
                                <input
                                    type="text"
                                    value={settings.currency}
                                    disabled
                                    className="w-full bg-[#F5F5F5] border border-[#D1D1D1] rounded-lg text-sm text-[#666666] cursor-not-allowed font-mono"
                                />
                                <span className="text-xs text-[#666666] mt-1 block">British Pound Sterling (GBP, £)</span>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    System Timezone
                                </label>
                                <input
                                    type="text"
                                    value={settings.timezone}
                                    disabled
                                    className="w-full bg-[#F5F5F5] border border-[#D1D1D1] rounded-lg text-sm text-[#666666] cursor-not-allowed font-mono"
                                />
                                <span className="text-xs text-[#666666] mt-1 block">Europe/London (GMT/BST - Automatic Daylight Saving Time)</span>
                            </div>
                        </div>

                        <div className="pt-3">
                            <button
                                type="submit"
                                disabled={opForm.processing}
                                className="px-5 py-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] rounded-lg text-sm font-bold shadow-sm transition-colors disabled:opacity-50"
                            >
                                {opForm.processing ? 'Saving...' : 'Update Operational Baselines'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* 2. Expense Categories & Trades Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Expense Categories */}
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-[#D1D1D1] bg-[#FAFAFA] flex justify-between items-center">
                            <div>
                                <h3 className="font-bold text-[#161616]">Cost & Expense Categories</h3>
                                <p className="text-xs text-[#666666]">Categories used for invoice itemization & cost allocation</p>
                            </div>
                            {isAdmin && (
                                <button
                                    onClick={() => setShowCatModal(true)}
                                    className="px-3 py-1.5 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs font-bold rounded-lg transition-colors shadow-sm"
                                >
                                    + Add Category
                                </button>
                            )}
                        </div>
                        <div className="divide-y divide-[#EBEBEB] max-h-96 overflow-y-auto">
                            {categories.map((c) => (
                                <div key={c.id} className="p-3 hover:bg-[#F9F9F9] flex justify-between items-center transition-colors">
                                    <div>
                                        <div className="font-semibold text-sm text-[#161616]">{c.name}</div>
                                        {c.description && <div className="text-xs text-[#666666]">{c.description}</div>}
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <span className={`text-xs px-2 py-0.5 rounded font-bold uppercase border ${
                                            c.status === 'active'
                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                : 'bg-[#F5F5F5] text-[#666666] border border-[#D1D1D1]'
                                        }`}>
                                            {c.status === 'active' ? 'Active' : 'Inactive'}
                                        </span>
                                        {isAdmin && (
                                            <>
                                                <button
                                                    onClick={() => handleToggleCategoryStatus(c)}
                                                    className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors ${
                                                        c.status === 'active'
                                                            ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                                                            : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                                    }`}
                                                >
                                                    {c.status === 'active' ? 'Deactivate' : 'Activate'}
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteCategory(c)}
                                                    className="px-2.5 py-1 text-xs font-semibold rounded-md border border-red-200 bg-red-50 text-[#DF0A14] hover:bg-red-100 transition-colors"
                                                >
                                                    Delete
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Trades */}
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-[#D1D1D1] bg-[#FAFAFA] flex justify-between items-center">
                            <div>
                                <h3 className="font-bold text-[#161616]">Workforce Trades & Classifications</h3>
                                <p className="text-xs text-[#666666]">Skill sets assigned to field labor and salary tiers</p>
                            </div>
                            {isAdmin && (
                                <button
                                    onClick={() => setShowTradeModal(true)}
                                    className="px-3 py-1.5 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs font-bold rounded-lg transition-colors shadow-sm"
                                >
                                    + Add Trade
                                </button>
                            )}
                        </div>
                        <div className="divide-y divide-[#EBEBEB] max-h-96 overflow-y-auto">
                            {trades.map((t) => (
                                <div key={t.id} className="p-3 hover:bg-[#F9F9F9] flex justify-between items-center transition-colors">
                                    <div>
                                        <div className="font-semibold text-sm text-[#161616]">{t.name}</div>
                                        {t.description && <div className="text-xs text-[#666666]">{t.description}</div>}
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <span className={`text-xs px-2 py-0.5 rounded font-bold uppercase border ${
                                            t.status === 'active'
                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                : 'bg-[#F5F5F5] text-[#666666] border border-[#D1D1D1]'
                                        }`}>
                                            {t.status === 'active' ? 'Active' : 'Inactive'}
                                        </span>
                                        {isAdmin && (
                                            <>
                                                <button
                                                    onClick={() => handleToggleTradeStatus(t)}
                                                    className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors ${
                                                        t.status === 'active'
                                                            ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                                                            : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                                    }`}
                                                >
                                                    {t.status === 'active' ? 'Deactivate' : 'Activate'}
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteTrade(t)}
                                                    className="px-2.5 py-1 text-xs font-semibold rounded-md border border-red-200 bg-red-50 text-[#DF0A14] hover:bg-red-100 transition-colors"
                                                >
                                                    Delete
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal: Add Category */}
            {showCatModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl shadow-2xl w-full max-w-md p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#D1D1D1]">
                            <h3 className="text-lg font-bold text-[#161616]">Add Expense Category</h3>
                            <button
                                onClick={() => setShowCatModal(false)}
                                className="text-[#888888] hover:text-[#161616] text-xl font-bold transition-colors"
                            >
                                &times;
                            </button>
                        </div>
                        <form onSubmit={handleStoreCategory} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Category Name *
                                </label>
                                <input
                                    type="text"
                                    value={catForm.data.name}
                                    onChange={(e) => catForm.setData('name', e.target.value)}
                                    placeholder="e.g. Scaffolding & Formwork"
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    required
                                />
                                {catForm.errors.name && <p className="text-xs text-[#DF0A14] mt-1">{catForm.errors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Description
                                </label>
                                <textarea
                                    rows={2}
                                    value={catForm.data.description}
                                    onChange={(e) => catForm.setData('description', e.target.value)}
                                    placeholder="Brief explanation of costs mapped here..."
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                />
                            </div>
                            <div className="flex justify-end space-x-3 pt-3 border-t border-[#D1D1D1]">
                                <button
                                    type="button"
                                    onClick={() => setShowCatModal(false)}
                                    className="px-4 py-2 border border-[#D1D1D1] text-[#161616] rounded-lg text-sm font-semibold hover:bg-[#F5F5F5] transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={catForm.processing}
                                    className="px-5 py-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] rounded-lg text-sm font-bold shadow-sm transition-colors disabled:opacity-50"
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
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl shadow-2xl w-full max-w-md p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#D1D1D1]">
                            <h3 className="text-lg font-bold text-[#161616]">Add Workforce Trade</h3>
                            <button
                                onClick={() => setShowTradeModal(false)}
                                className="text-[#888888] hover:text-[#161616] text-xl font-bold transition-colors"
                            >
                                &times;
                            </button>
                        </div>
                        <form onSubmit={handleStoreTrade} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Trade Name *
                                </label>
                                <input
                                    type="text"
                                    value={tradeForm.data.name}
                                    onChange={(e) => tradeForm.setData('name', e.target.value)}
                                    placeholder="e.g. Scaffolder / Tile Mason"
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                    required
                                />
                                {tradeForm.errors.name && <p className="text-xs text-[#DF0A14] mt-1">{tradeForm.errors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    Description
                                </label>
                                <textarea
                                    rows={2}
                                    value={tradeForm.data.description}
                                    onChange={(e) => tradeForm.setData('description', e.target.value)}
                                    placeholder="Skill duties, tools utilized..."
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                />
                            </div>
                            <div className="flex justify-end space-x-3 pt-3 border-t border-[#D1D1D1]">
                                <button
                                    type="button"
                                    onClick={() => setShowTradeModal(false)}
                                    className="px-4 py-2 border border-[#D1D1D1] text-[#161616] rounded-lg text-sm font-semibold hover:bg-[#F5F5F5] transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={tradeForm.processing}
                                    className="px-5 py-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] rounded-lg text-sm font-bold shadow-sm transition-colors disabled:opacity-50"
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
