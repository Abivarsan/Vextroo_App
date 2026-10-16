import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { HardHat, Plus, CalendarCheck, Phone, DollarSign, X } from 'lucide-react';

interface WorkerItem {
    id: number;
    worker_code: string;
    name: string;
    contact?: string;
    trade?: string;
    status: string;
    join_date?: string;
    latest_rate?: {
        rate_type: string;
        rate_amount: number;
    };
}

interface Props {
    workers: {
        data: WorkerItem[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        total: number;
    };
    trades: Array<{ id: number; name: string }>;
    suggestedCode: string;
    filters: {
        trade_id?: string;
        status?: string;
        search?: string;
    };
}

export default function Index({ workers, trades, suggestedCode, filters }: Props) {
    const [showAddModal, setShowAddModal] = useState(false);

    const workerForm = useForm({
        worker_code: suggestedCode,
        name: '',
        contact: '',
        trade_id: trades[0]?.id ? String(trades[0].id) : '',
        join_date: new Date().toISOString().split('T')[0],
        rate_type: 'Daily',
        rate_amount: '',
        payment_details: '',
        notes: '',
    });

    const formatCurrency = (val: number) => {
        return 'LKR ' + Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const handleCreateWorker = (e: React.FormEvent) => {
        e.preventDefault();
        workerForm.post(route('workforce.store'), {
            onSuccess: () => {
                setShowAddModal(false);
                workerForm.reset();
            },
        });
    };

    const handleToggleStatus = (worker: WorkerItem) => {
        const nextStatus = worker.status === 'active' ? 'inactive' : 'active';
        if (confirm(`Are you sure you want to change status for "${worker.name}" to ${nextStatus}?`)) {
            router.post(route('workforce.status', worker.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-xl sm:text-2xl font-black text-[#FFFFFF] tracking-tight">Workforce & Rate Cards</h1>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#242424] text-[#E0E0E0] border border-[#383838]">
                                {workers.total} Workers
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#8A8A8A] mt-1">Manage site workers, daily/hourly/monthly wage models, and profiles.</p>
                    </div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                        <Link
                            href={route('attendance.index')}
                            className="inline-flex items-center gap-1.5 bg-[#202020] hover:bg-[#2A2A2A] text-[#FFFFFF] border border-[#383838] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition active:scale-95"
                        >
                            <CalendarCheck className="w-4 h-4 text-[#8A8A8A]" />
                            Daily Attendance Matrix &rarr;
                        </Link>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="inline-flex items-center gap-1.5 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-[#DF0A14]/20 transition active:scale-95"
                        >
                            <Plus className="w-4 h-4" />
                            Register Worker
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Workforce Management" />

            <div className="space-y-6 animate-fade-in">
                {/* Mobile View: High-density cards for screens < 768px */}
                <div className="md:hidden space-y-4">
                    {workers.data.map((w) => (
                        <div
                            key={w.id}
                            className="rounded-2xl bg-gradient-to-b from-[#202020] to-[#181818] p-4 border border-[#2E2E2E] shadow-lg card-interactive space-y-3"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#DF0A14]/15 text-[#DF0A14] border border-[#DF0A14]/30 font-bold">
                                            {w.worker_code}
                                        </span>
                                        <span className="px-2 py-0.5 rounded bg-[#242424] text-[#E0E0E0] border border-[#3E3E3E] text-xs font-semibold">
                                            {w.trade ?? 'General'}
                                        </span>
                                    </div>
                                    <h3 className="font-bold text-base text-[#FFFFFF] mt-1.5">
                                        {w.name}
                                    </h3>
                                    {w.contact && (
                                        <div className="flex items-center gap-1.5 text-xs text-[#8A8A8A] mt-0.5">
                                            <Phone className="w-3.5 h-3.5 text-[#8A8A8A]" />
                                            <span>{w.contact}</span>
                                        </div>
                                    )}
                                </div>
                                <span className={`px-2.5 py-0.5 text-xs rounded-full font-bold border ${
                                    w.status === 'active'
                                        ? 'bg-emerald-950/70 text-emerald-400 border-emerald-700/60'
                                        : 'bg-[#282828] text-[#8A8A8A] border-[#3E3E3E]'
                                }`}>
                                    {w.status}
                                </span>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-[#2A2A2A] text-xs">
                                <div>
                                    <span className="text-[#8A8A8A] uppercase font-bold text-[10px]">Wage Rate Card</span>
                                    {w.latest_rate ? (
                                        <div className="font-extrabold text-[#FFFFFF] text-sm mt-0.5">
                                            {formatCurrency(w.latest_rate.rate_amount)}
                                            <span className="text-xs text-[#8A8A8A] ml-1 font-normal">/ {w.latest_rate.rate_type}</span>
                                        </div>
                                    ) : (
                                        <div className="text-[#8A8A8A] text-xs">No rate card</div>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleToggleStatus(w)}
                                    className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition active:scale-95 ${
                                        w.status === 'active'
                                            ? 'text-amber-400 bg-amber-950/60 hover:bg-amber-900/60 border-amber-800/60'
                                            : 'text-emerald-400 bg-emerald-950/60 hover:bg-emerald-900/60 border-emerald-800/60'
                                    }`}
                                >
                                    {w.status === 'active' ? 'Deactivate' : 'Activate'}
                                </button>
                            </div>
                        </div>
                    ))}

                    {workers.data.length === 0 && (
                        <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-2xl p-8 text-center text-[#8A8A8A]">
                            No workers registered yet.
                        </div>
                    )}
                </div>

                {/* Desktop & Tablet Table (>= 768px) */}
                <div className="hidden md:block bg-[#1E1E1E] border border-[#2E2E2E] rounded-2xl shadow-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#282828] text-sm">
                            <thead className="bg-[#242424] text-[#8A8A8A] uppercase text-xs font-bold tracking-wider">
                                <tr>
                                    <th className="px-5 py-3.5 text-left">Worker Code</th>
                                    <th className="px-5 py-3.5 text-left">Worker Name</th>
                                    <th className="px-5 py-3.5 text-left">Trade</th>
                                    <th className="px-5 py-3.5 text-left">Contact #</th>
                                    <th className="px-5 py-3.5 text-right">Wage Rate Card</th>
                                    <th className="px-5 py-3.5 text-center">Status</th>
                                    <th className="px-5 py-3.5 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#242424]">
                                {workers.data.map((w) => (
                                    <tr key={w.id} className="hover:bg-[#242424]/70 transition-colors">
                                        <td className="px-5 py-3.5 font-mono font-bold text-[#DF0A14]">{w.worker_code}</td>
                                        <td className="px-5 py-3.5 font-bold text-[#FFFFFF]">{w.name}</td>
                                        <td className="px-5 py-3.5 text-[#E0E0E0]">
                                            <span className="px-2.5 py-1 rounded-lg bg-[#242424] text-[#E0E0E0] border border-[#3E3E3E] text-xs font-semibold">
                                                {w.trade ?? 'General'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-[#E0E0E0]">{w.contact || '—'}</td>
                                        <td className="px-5 py-3.5 text-right tabular-nums">
                                            {w.latest_rate ? (
                                                <div>
                                                    <span className="font-extrabold text-[#FFFFFF]">{formatCurrency(w.latest_rate.rate_amount)}</span>
                                                    <span className="text-xs text-[#8A8A8A] ml-1">/ {w.latest_rate.rate_type}</span>
                                                </div>
                                            ) : (
                                                <span className="text-[#8A8A8A]">No rate card</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <span className={`px-2.5 py-0.5 text-xs rounded-full font-bold border ${
                                                w.status === 'active'
                                                    ? 'bg-emerald-950/70 text-emerald-400 border-emerald-700/60'
                                                    : 'bg-[#282828] text-[#8A8A8A] border-[#3E3E3E]'
                                            }`}>
                                                {w.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleStatus(w)}
                                                className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition active:scale-95 ${
                                                    w.status === 'active'
                                                        ? 'text-amber-400 bg-amber-950/60 hover:bg-amber-900/60 border-amber-800/60'
                                                        : 'text-emerald-400 bg-emerald-950/60 hover:bg-emerald-900/60 border-emerald-800/60'
                                                }`}
                                            >
                                                {w.status === 'active' ? 'Deactivate' : 'Activate'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {workers.data.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="py-12 text-center text-[#8A8A8A]">No workers registered yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Register Worker Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
                    <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-2xl max-w-lg w-full p-6 shadow-2xl text-[#FFFFFF] animate-scale-in">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-lg font-black text-[#FFFFFF]">Register Worker Profile</h3>
                            <button
                                onClick={() => setShowAddModal(false)}
                                className="p-1 rounded-lg text-[#8A8A8A] hover:text-[#FFFFFF] hover:bg-[#282828] transition"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <p className="text-xs text-[#8A8A8A] mb-5">
                            Site workers are non-login records maintained for attendance logs and wage payroll runs.
                        </p>
                        <form onSubmit={handleCreateWorker} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-[#8A8A8A] mb-1 tracking-wider">Worker Code *</label>
                                    <input
                                        type="text"
                                        value={workerForm.data.worker_code}
                                        onChange={(e) => workerForm.setData('worker_code', e.target.value)}
                                        className="w-full bg-[#161616] border border-[#383838] text-[#FFFFFF] rounded-xl text-sm font-mono font-bold focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] py-2.5 px-3"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-[#8A8A8A] mb-1 tracking-wider">Full Name *</label>
                                    <input
                                        type="text"
                                        placeholder="Worker name"
                                        value={workerForm.data.name}
                                        onChange={(e) => workerForm.setData('name', e.target.value)}
                                        className="w-full bg-[#161616] border border-[#383838] text-[#FFFFFF] placeholder:text-neutral-500 rounded-xl text-sm focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] py-2.5 px-3"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-[#8A8A8A] mb-1 tracking-wider">Trade / Specialization</label>
                                    <select
                                        value={workerForm.data.trade_id}
                                        onChange={(e) => workerForm.setData('trade_id', e.target.value)}
                                        className="w-full bg-[#161616] border border-[#383838] text-[#FFFFFF] rounded-xl text-sm focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] py-2.5 px-3"
                                    >
                                        <option value="">General</option>
                                        {trades.map((t) => (
                                            <option key={t.id} value={t.id}>{t.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-[#8A8A8A] mb-1 tracking-wider">Contact Phone</label>
                                    <input
                                        type="text"
                                        placeholder="+94 7X XXX XXXX"
                                        value={workerForm.data.contact}
                                        onChange={(e) => workerForm.setData('contact', e.target.value)}
                                        className="w-full bg-[#161616] border border-[#383838] text-[#FFFFFF] placeholder:text-neutral-500 rounded-xl text-sm focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] py-2.5 px-3"
                                    />
                                </div>
                            </div>

                            {/* Wage Rate Card */}
                            <div className="p-4 bg-[#181818] border border-[#2E2E2E] rounded-xl">
                                <h4 className="text-xs font-bold uppercase text-[#DF0A14] mb-3 tracking-wider">Wage Rate Structure</h4>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-[#8A8A8A] mb-1">Rate Type</label>
                                        <select
                                            value={workerForm.data.rate_type}
                                            onChange={(e) => workerForm.setData('rate_type', e.target.value)}
                                            className="w-full bg-[#161616] border border-[#383838] text-[#FFFFFF] rounded-xl text-sm font-bold focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] py-2.5 px-3"
                                        >
                                            <option value="Daily">Daily Rate (e.g. 6,000 / day)</option>
                                            <option value="Hourly">Hourly Rate (e.g. 750 / hr)</option>
                                            <option value="Monthly">Monthly Salary (e.g. 90,000 / mo)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[#8A8A8A] mb-1">Rate Amount (LKR) *</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            placeholder="Rate in LKR"
                                            value={workerForm.data.rate_amount}
                                            onChange={(e) => workerForm.setData('rate_amount', e.target.value)}
                                            className="w-full bg-[#161616] border border-[#383838] text-[#FFFFFF] placeholder:text-neutral-500 rounded-xl text-sm font-bold focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] py-2.5 px-3"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end space-x-2 pt-3 border-t border-[#2A2A2A]">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="px-4 py-2.5 rounded-xl border border-[#383838] bg-[#222222] text-sm font-semibold text-[#E0E0E0] hover:bg-[#2A2A2A] hover:text-[#FFFFFF] transition active:scale-95"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={workerForm.processing}
                                    className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] px-5 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-[#DF0A14]/25 transition active:scale-95"
                                >
                                    Register Worker
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
