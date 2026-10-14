import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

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

    const handleToggleStatus = (workerId: number) => {
        useForm().post(route('workforce.status', workerId));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Workforce & Rate Cards</h1>
                        <p className="text-sm text-slate-500">Manage site workers, daily/hourly/monthly wage models, and profiles.</p>
                    </div>
                    <div className="flex space-x-2">
                        <Link
                            href={route('attendance.index')}
                            className="bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm"
                        >
                            Daily Attendance Matrix &rarr;
                        </Link>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm"
                        >
                            + Register Worker
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Workforce Management" />

            {/* Workers Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">Worker Code</th>
                                <th className="px-4 py-3 text-left">Worker Name</th>
                                <th className="px-4 py-3 text-left">Trade</th>
                                <th className="px-4 py-3 text-left">Contact #</th>
                                <th className="px-4 py-3 text-right">Wage Rate Card</th>
                                <th className="px-4 py-3 text-center">Status</th>
                                <th className="px-4 py-3 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {workers.data.map((w) => (
                                <tr key={w.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-4 py-3 font-mono font-bold text-blue-600">{w.worker_code}</td>
                                    <td className="px-4 py-3 font-medium text-slate-900">{w.name}</td>
                                    <td className="px-4 py-3 text-slate-600">
                                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-semibold">
                                            {w.trade ?? 'General'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-slate-600">{w.contact || '—'}</td>
                                    <td className="px-4 py-3 text-right">
                                        {w.latest_rate ? (
                                            <div>
                                                <span className="font-bold text-slate-900">{formatCurrency(w.latest_rate.rate_amount)}</span>
                                                <span className="text-xs text-slate-400 ml-1">/ {w.latest_rate.rate_type}</span>
                                            </div>
                                        ) : (
                                            <span className="text-slate-400">No rate card</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`px-2 py-0.5 text-xs rounded font-bold border ${
                                            w.status === 'active'
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                : 'bg-slate-100 text-slate-500 border-slate-200'
                                        }`}>
                                            {w.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <button
                                            onClick={() => handleToggleStatus(w.id)}
                                            className={`text-xs font-semibold ${
                                                w.status === 'active' ? 'text-amber-600 hover:text-amber-800' : 'text-emerald-600 hover:text-emerald-800'
                                            }`}
                                        >
                                            {w.status === 'active' ? 'Deactivate' : 'Activate'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {workers.data.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="py-8 text-center text-slate-400">No workers registered yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Register Worker Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl">
                        <h3 className="text-lg font-bold text-slate-900 mb-2">Register Worker Profile</h3>
                        <p className="text-xs text-slate-500 mb-4">
                            Site workers are non-login records maintained for attendance logs and wage payroll runs.
                        </p>
                        <form onSubmit={handleCreateWorker} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Worker Code *</label>
                                    <input
                                        type="text"
                                        value={workerForm.data.worker_code}
                                        onChange={(e) => workerForm.setData('worker_code', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm font-mono font-bold"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Full Name *</label>
                                    <input
                                        type="text"
                                        placeholder="Worker name"
                                        value={workerForm.data.name}
                                        onChange={(e) => workerForm.setData('name', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Trade / Specialization</label>
                                    <select
                                        value={workerForm.data.trade_id}
                                        onChange={(e) => workerForm.setData('trade_id', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                    >
                                        <option value="">General</option>
                                        {trades.map((t) => (
                                            <option key={t.id} value={t.id}>{t.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Contact Phone</label>
                                    <input
                                        type="text"
                                        placeholder="+94 7X XXX XXXX"
                                        value={workerForm.data.contact}
                                        onChange={(e) => workerForm.setData('contact', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                    />
                                </div>
                            </div>

                            {/* Wage Rate Card */}
                            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                                <h4 className="text-xs font-bold uppercase text-blue-800 mb-2">Wage Rate Structure</h4>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Rate Type</label>
                                        <select
                                            value={workerForm.data.rate_type}
                                            onChange={(e) => workerForm.setData('rate_type', e.target.value)}
                                            className="w-full rounded-lg border-slate-300 text-sm font-bold"
                                        >
                                            <option value="Daily">Daily Rate (e.g. 6,000 / day)</option>
                                            <option value="Hourly">Hourly Rate (e.g. 750 / hr)</option>
                                            <option value="Monthly">Monthly Salary (e.g. 90,000 / mo)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Rate Amount (LKR) *</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            placeholder="Rate in LKR"
                                            value={workerForm.data.rate_amount}
                                            onChange={(e) => workerForm.setData('rate_amount', e.target.value)}
                                            className="w-full rounded-lg border-slate-300 text-sm font-bold"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end space-x-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-600"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={workerForm.processing}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-bold"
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
