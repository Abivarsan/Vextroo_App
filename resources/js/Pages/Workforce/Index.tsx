import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { formatCurrency, getLondonTodayDate } from '@/utils/formatters';
import { HardHat, Plus, CalendarCheck, Phone, DollarSign, X, Pencil, User } from 'lucide-react';

interface WorkerItem {
    id: number;
    worker_code: string;
    name: string;
    contact?: string;
    status: string;
    join_date?: string;
    payment_details?: string;
    notes?: string;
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
    suggestedCode: string;
    filters: {
        status?: string;
        search?: string;
    };
}

export default function Index({ workers, suggestedCode, filters }: Props) {
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingWorker, setEditingWorker] = useState<WorkerItem | null>(null);

    // Register Worker Form
    const workerForm = useForm({
        worker_code: suggestedCode,
        name: '',
        contact: '',
        join_date: getLondonTodayDate(),
        rate_type: 'Daily',
        rate_amount: '',
        payment_details: '',
        notes: '',
    });

    // Edit Worker Form
    const editForm = useForm({
        name: '',
        contact: '',
        join_date: '',
        rate_type: 'Daily',
        rate_amount: '',
        payment_details: '',
        notes: '',
    });

    const handleCreateWorker = (e: React.FormEvent) => {
        e.preventDefault();
        workerForm.post(route('workforce.store'), {
            onSuccess: () => {
                setShowAddModal(false);
                workerForm.reset();
            },
        });
    };

    const handleOpenEdit = (worker: WorkerItem) => {
        setEditingWorker(worker);
        editForm.setData({
            name: worker.name,
            contact: worker.contact || '',
            join_date: worker.join_date || getLondonTodayDate(),
            rate_type: worker.latest_rate?.rate_type || 'Daily',
            rate_amount: worker.latest_rate?.rate_amount ? String(worker.latest_rate.rate_amount) : '',
            payment_details: worker.payment_details || '',
            notes: worker.notes || '',
        });
    };

    const handleUpdateWorker = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingWorker) return;
        editForm.put(route('workforce.update', editingWorker.id), {
            onSuccess: () => {
                setEditingWorker(null);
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
                            <h1 className="text-xl sm:text-2xl font-black text-[#161616] tracking-tight">Workforce Directory</h1>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFFFFF] text-[#161616] border border-[#D1D1D1] shadow-sm">
                                {workers.total} Workers
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#666666] mt-1">Manage site workers, contact details, daily/hourly salaries, and profiles.</p>
                    </div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                        <Link
                            href={route('attendance.index')}
                            className="inline-flex items-center gap-1.5 bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition active:scale-95"
                        >
                            <CalendarCheck className="w-4 h-4 text-[#666666]" />
                            Daily Attendance Matrix &rarr;
                        </Link>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="inline-flex items-center gap-1.5 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-[#DF0A14]/20 transition active:scale-95"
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
                {/* Mobile View: Cards for screens < 768px */}
                <div className="md:hidden space-y-4">
                    {workers.data.map((w) => (
                        <div
                            key={w.id}
                            className="rounded-2xl bg-[#FFFFFF] p-4 border border-[#D1D1D1] shadow-sm card-interactive space-y-3"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] font-bold">
                                        {w.worker_code}
                                    </span>
                                    <h3 className="font-bold text-base text-[#161616] mt-1.5">
                                        {w.name}
                                    </h3>
                                    {w.contact && (
                                        <div className="flex items-center gap-1.5 text-xs text-[#666666] mt-0.5">
                                            <Phone className="w-3.5 h-3.5 text-[#666666]" />
                                            <span>{w.contact}</span>
                                        </div>
                                    )}
                                </div>
                                <span className={`px-2.5 py-0.5 text-xs rounded-full font-bold border ${
                                    w.status === 'active'
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        : 'bg-[#F5F5F5] text-[#888888] border-[#D1D1D1]'
                                }`}>
                                    {w.status}
                                </span>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-[#E5E5E5] text-xs">
                                <div>
                                    <span className="text-[#666666] uppercase font-bold text-[10px]">Salary / Rate</span>
                                    {w.latest_rate ? (
                                        <div className="font-extrabold text-[#161616] text-sm mt-0.5">
                                            {formatCurrency(w.latest_rate.rate_amount)}
                                            <span className="text-xs text-[#666666] ml-1 font-normal">/ {w.latest_rate.rate_type}</span>
                                        </div>
                                    ) : (
                                        <div className="text-[#888888] text-xs">No rate card</div>
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => handleOpenEdit(w)}
                                        className="min-h-[40px] text-xs font-bold px-3.5 py-2 rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] transition active:scale-95 inline-flex items-center gap-1"
                                    >
                                        <Pencil className="w-3.5 h-3.5" />
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleToggleStatus(w)}
                                        className={`min-h-[40px] text-xs font-bold px-3.5 py-2 rounded-xl border transition active:scale-95 ${
                                            w.status === 'active'
                                                ? 'text-amber-700 bg-amber-50 hover:bg-amber-100 border-amber-200'
                                                : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border-emerald-200'
                                        }`}
                                    >
                                        {w.status === 'active' ? 'Deactivate' : 'Activate'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}

                    {workers.data.length === 0 && (
                        <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-8 text-center text-[#888888] shadow-sm">
                            No workers registered yet.
                        </div>
                    )}
                </div>

                {/* Desktop & Tablet Table (>= 768px) */}
                <div className="hidden md:block bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                            <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-bold tracking-wider">
                                <tr>
                                    <th className="px-5 py-3.5 text-left">Worker Code</th>
                                    <th className="px-5 py-3.5 text-left">Worker Name</th>
                                    <th className="px-5 py-3.5 text-left">Contact #</th>
                                    <th className="px-5 py-3.5 text-right">Standard Rate / Salary</th>
                                    <th className="px-5 py-3.5 text-center">Status</th>
                                    <th className="px-5 py-3.5 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E5E5]">
                                {workers.data.map((w) => (
                                    <tr key={w.id} className="hover:bg-[#F9F9F9] transition-colors">
                                        <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#161616]">{w.worker_code}</td>
                                        <td className="px-5 py-3.5 font-bold text-[#161616]">{w.name}</td>
                                        <td className="px-5 py-3.5 text-[#666666]">{w.contact || '—'}</td>
                                        <td className="px-5 py-3.5 text-right tabular-nums">
                                            {w.latest_rate ? (
                                                <div>
                                                    <span className="font-extrabold text-[#161616]">{formatCurrency(w.latest_rate.rate_amount)}</span>
                                                    <span className="text-xs text-[#666666] ml-1">/ {w.latest_rate.rate_type}</span>
                                                </div>
                                            ) : (
                                                <span className="text-[#888888]">No rate card</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <span className={`px-2.5 py-0.5 text-xs rounded-full font-bold border ${
                                                w.status === 'active'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                    : 'bg-[#F5F5F5] text-[#888888] border-[#D1D1D1]'
                                            }`}>
                                                {w.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenEdit(w)}
                                                    className="text-xs font-bold px-3 py-1.5 rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] transition active:scale-95 inline-flex items-center gap-1 shadow-xs"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleStatus(w)}
                                                    className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition active:scale-95 ${
                                                        w.status === 'active'
                                                            ? 'text-amber-700 bg-amber-50 hover:bg-amber-100 border-amber-200'
                                                            : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border-emerald-200'
                                                    }`}
                                                >
                                                    {w.status === 'active' ? 'Deactivate' : 'Activate'}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {workers.data.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-[#888888]">No workers registered yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Register Worker Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl max-w-lg w-full p-6 shadow-2xl text-[#161616] animate-scale-in">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-lg font-black text-[#161616]">Register Worker Profile</h3>
                            <button
                                onClick={() => setShowAddModal(false)}
                                className="p-1 rounded-lg text-[#666666] hover:text-[#161616] hover:bg-[#F5F5F5] transition"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <p className="text-xs text-[#666666] mb-5">
                            Site workers are recorded for project allocations, daily attendance logs, and payroll runs.
                        </p>
                        <form onSubmit={handleCreateWorker} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Worker Code *</label>
                                    <input
                                        type="text"
                                        value={workerForm.data.worker_code}
                                        onChange={(e) => workerForm.setData('worker_code', e.target.value)}
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-mono font-bold focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2.5 px-3"
                                        required
                                    />
                                    {workerForm.errors.worker_code && (
                                        <p className="text-xs text-[#DF0A14] mt-1 font-semibold">{workerForm.errors.worker_code}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Full Name *</label>
                                    <input
                                        type="text"
                                        placeholder="Worker name"
                                        value={workerForm.data.name}
                                        onChange={(e) => workerForm.setData('name', e.target.value)}
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2.5 px-3"
                                        required
                                    />
                                    {workerForm.errors.name && (
                                        <p className="text-xs text-[#DF0A14] mt-1 font-semibold">{workerForm.errors.name}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Contact Phone</label>
                                    <input
                                        type="text"
                                        placeholder="+44 7XXX XXXXXX"
                                        value={workerForm.data.contact}
                                        onChange={(e) => workerForm.setData('contact', e.target.value)}
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2.5 px-3"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Join Date</label>
                                    <input
                                        type="date"
                                        value={workerForm.data.join_date}
                                        onChange={(e) => workerForm.setData('join_date', e.target.value)}
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2.5 px-3"
                                    />
                                </div>
                            </div>

                            {/* Wage Rate Card */}
                            <div className="p-4 bg-[#F9F9F9] border border-[#E5E5E5] rounded-xl">
                                <h4 className="text-xs font-bold uppercase text-[#555555] mb-3 tracking-wider">Salary &amp; Wage Rate Structure</h4>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-[#666666] mb-1">Rate Type</label>
                                        <select
                                            value={workerForm.data.rate_type}
                                            onChange={(e) => workerForm.setData('rate_type', e.target.value)}
                                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-bold focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2.5 px-3"
                                        >
                                            <option value="Daily">Daily Rate (e.g. 150 / day)</option>
                                            <option value="Hourly">Hourly Rate (e.g. 20 / hr)</option>
                                            <option value="Monthly">Monthly Salary (e.g. 3,000 / mo)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[#666666] mb-1">Rate Amount (£) *</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            placeholder="Rate in £"
                                            value={workerForm.data.rate_amount}
                                            onChange={(e) => workerForm.setData('rate_amount', e.target.value)}
                                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm font-bold focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2.5 px-3"
                                            required
                                        />
                                        {workerForm.errors.rate_amount && (
                                            <p className="text-xs text-[#DF0A14] mt-1 font-semibold">{workerForm.errors.rate_amount}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Payment Details (Optional)</label>
                                <input
                                    type="text"
                                    placeholder="Bank Name, Sort Code, Account Number..."
                                    value={workerForm.data.payment_details}
                                    onChange={(e) => workerForm.setData('payment_details', e.target.value)}
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2.5 px-3"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Notes / Remarks</label>
                                <textarea
                                    rows={2}
                                    placeholder="Any additional background, skills, or emergency contact..."
                                    value={workerForm.data.notes}
                                    onChange={(e) => workerForm.setData('notes', e.target.value)}
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2.5 px-3"
                                />
                            </div>

                            <div className="flex justify-end space-x-2 pt-3 border-t border-[#E5E5E5]">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="px-4 py-2.5 rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] text-sm font-semibold text-[#161616] hover:bg-[#F5F5F5] transition active:scale-95"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={workerForm.processing}
                                    className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] px-5 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-[#DF0A14]/20 transition active:scale-95 disabled:opacity-50"
                                >
                                    {workerForm.processing ? 'Registering...' : 'Register Worker'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Worker Modal */}
            {editingWorker && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl max-w-lg w-full p-6 shadow-2xl text-[#161616] animate-scale-in">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <h3 className="text-lg font-black text-[#161616]">Edit Worker Profile</h3>
                                <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] font-bold">
                                    {editingWorker.worker_code}
                                </span>
                            </div>
                            <button
                                onClick={() => setEditingWorker(null)}
                                className="p-1 rounded-lg text-[#666666] hover:text-[#161616] hover:bg-[#F5F5F5] transition"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <p className="text-xs text-[#666666] mb-5">
                            Update worker contact details, assigned salary rates, and background notes.
                        </p>
                        <form onSubmit={handleUpdateWorker} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Full Name *</label>
                                <input
                                    type="text"
                                    value={editForm.data.name}
                                    onChange={(e) => editForm.setData('name', e.target.value)}
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2.5 px-3"
                                    required
                                />
                                {editForm.errors.name && (
                                    <p className="text-xs text-[#DF0A14] mt-1 font-semibold">{editForm.errors.name}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Contact Phone</label>
                                    <input
                                        type="text"
                                        placeholder="+44 7XXX XXXXXX"
                                        value={editForm.data.contact}
                                        onChange={(e) => editForm.setData('contact', e.target.value)}
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2.5 px-3"
                                    />
                                    {editForm.errors.contact && (
                                        <p className="text-xs text-[#DF0A14] mt-1 font-semibold">{editForm.errors.contact}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Join Date</label>
                                    <input
                                        type="date"
                                        value={editForm.data.join_date}
                                        onChange={(e) => editForm.setData('join_date', e.target.value)}
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2.5 px-3"
                                    />
                                </div>
                            </div>

                            {/* Wage Rate Card */}
                            <div className="p-4 bg-[#F9F9F9] border border-[#E5E5E5] rounded-xl">
                                <h4 className="text-xs font-bold uppercase text-[#555555] mb-3 tracking-wider">Salary &amp; Wage Rate Structure</h4>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-[#666666] mb-1">Rate Type</label>
                                        <select
                                            value={editForm.data.rate_type}
                                            onChange={(e) => editForm.setData('rate_type', e.target.value)}
                                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-bold focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2.5 px-3"
                                        >
                                            <option value="Daily">Daily Rate (e.g. 150 / day)</option>
                                            <option value="Hourly">Hourly Rate (e.g. 20 / hr)</option>
                                            <option value="Monthly">Monthly Salary (e.g. 3,000 / mo)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[#666666] mb-1">Rate Amount (£) *</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            placeholder="Rate in £"
                                            value={editForm.data.rate_amount}
                                            onChange={(e) => editForm.setData('rate_amount', e.target.value)}
                                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm font-bold focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2.5 px-3"
                                            required
                                        />
                                        {editForm.errors.rate_amount && (
                                            <p className="text-xs text-[#DF0A14] mt-1 font-semibold">{editForm.errors.rate_amount}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Payment Details (Optional)</label>
                                <input
                                    type="text"
                                    placeholder="Bank Name, Sort Code, Account Number..."
                                    value={editForm.data.payment_details}
                                    onChange={(e) => editForm.setData('payment_details', e.target.value)}
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2.5 px-3"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Notes / Remarks</label>
                                <textarea
                                    rows={2}
                                    placeholder="Any additional background, skills, or emergency contact..."
                                    value={editForm.data.notes}
                                    onChange={(e) => editForm.setData('notes', e.target.value)}
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2.5 px-3"
                                />
                            </div>

                            <div className="flex justify-end space-x-2 pt-3 border-t border-[#E5E5E5]">
                                <button
                                    type="button"
                                    onClick={() => setEditingWorker(null)}
                                    className="px-4 py-2.5 rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] text-sm font-semibold text-[#161616] hover:bg-[#F5F5F5] transition active:scale-95"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] px-5 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-[#DF0A14]/20 transition active:scale-95 disabled:opacity-50"
                                >
                                    {editForm.processing ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
