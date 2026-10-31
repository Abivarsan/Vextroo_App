import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { getLondonTodayDate } from '@/utils/formatters';
import { Plus, UserCheck, Users, Trash2 } from 'lucide-react';

interface WorkerOption {
    id: number;
    worker_code: string;
    name: string;
    contact?: string;
    rate_amount: number;
    rate_type: string;
}

interface Props {
    clients: Array<{ id: number; name: string; client_code: string }>;
    categories: Array<{ id: number; name: string }>;
    workers: WorkerOption[];
    suggestedCode: string;
}

interface AssignedWorkerRow {
    mode: 'existing' | 'new';
    worker_id: string;
    name: string;
    rate_amount: string | number;
    rate_type: string;
}

export default function Create({ clients, categories, workers, suggestedCode }: Props) {
    const [isNewClient, setIsNewClient] = useState(clients.length === 0);

    const { data, setData, post, processing, errors } = useForm({
        project_code: suggestedCode,
        client_id: clients[0]?.id ? String(clients[0].id) : '',
        new_client_name: '',
        title: '',
        category: 'Renovation',
        site_address: '',
        planned_start_date: getLondonTodayDate(),
        planned_end_date: '',
        contract_amount: '',
        status: 'Active',
        priority: 'Medium',
        internal_contact: '',
        description: '',
        workers: [] as AssignedWorkerRow[],
    });

    const toggleClientMode = () => {
        if (!isNewClient) {
            setIsNewClient(true);
            setData((prev) => ({ ...prev, client_id: '', new_client_name: '' }));
        } else {
            setIsNewClient(false);
            setData((prev) => ({
                ...prev,
                client_id: clients[0]?.id ? String(clients[0].id) : '',
                new_client_name: '',
            }));
        }
    };

    const addWorkerRow = () => {
        setData('workers', [
            ...data.workers,
            {
                mode: workers.length > 0 ? 'existing' : 'new',
                worker_id: '',
                name: '',
                rate_amount: '',
                rate_type: 'Daily',
            },
        ]);
    };

    const removeWorkerRow = (index: number) => {
        setData('workers', data.workers.filter((_, i) => i !== index));
    };

    const updateWorkerRow = (index: number, field: keyof AssignedWorkerRow, value: any) => {
        const updated = [...data.workers];
        updated[index] = { ...updated[index], [field]: value };

        // If selecting an existing worker, auto-fill default rate
        if (field === 'worker_id') {
            const found = workers.find((w) => String(w.id) === String(value));
            if (found) {
                updated[index].rate_amount = found.rate_amount || '';
                updated[index].rate_type = found.rate_type || 'Daily';
            }
        }

        setData('workers', updated);
    };

    const isWorkerNameDuplicate = (name: string, currentIndex: number) => {
        const trimmed = name.trim().toLowerCase();
        if (!trimmed) return false;
        // Check against existing workers in DB
        const existsInDb = workers.some((w) => w.name.trim().toLowerCase() === trimmed);
        if (existsInDb) return true;
        // Check against other new worker rows in this form
        const existsInOtherRow = data.workers.some(
            (row, idx) => idx !== currentIndex && row.mode === 'new' && row.name.trim().toLowerCase() === trimmed
        );
        return existsInOtherRow;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('projects.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-xl font-bold text-[#161616]">Create New Project</h1>
                        <p className="text-sm text-[#666666]">Initialize a construction, renovation, or fitting contract.</p>
                    </div>
                    <Link
                        href={route('projects.index')}
                        className="text-sm font-semibold text-[#666666] hover:text-[#161616] transition"
                    >
                        &larr; Back to Directory
                    </Link>
                </div>
            }
        >
            <Head title="Create Project" />

            <div className="max-w-4xl mx-auto bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-8 shadow-sm">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Project Code *</label>
                            <input
                                type="text"
                                value={data.project_code}
                                onChange={(e) => setData('project_code', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-mono focus:ring-[#161616] focus:border-[#161616]"
                                required
                            />
                            {errors.project_code && <p className="text-xs text-[#DF0A14] mt-1 font-semibold">{errors.project_code}</p>}
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <label className="block text-xs font-bold uppercase text-[#161616] tracking-wider">Client *</label>
                                <button
                                    type="button"
                                    onClick={toggleClientMode}
                                    className="inline-flex items-center gap-1 text-xs font-bold text-[#161616] hover:text-black hover:underline transition"
                                >
                                    {isNewClient ? (
                                        <>
                                            <UserCheck className="w-3.5 h-3.5" />
                                            Select Existing Client
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="w-3.5 h-3.5" />
                                            New Client
                                        </>
                                    )}
                                </button>
                            </div>
                            {isNewClient ? (
                                <div>
                                    <input
                                        type="text"
                                        value={data.new_client_name}
                                        onChange={(e) => setData('new_client_name', e.target.value)}
                                        placeholder="Enter new client or company name..."
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    />
                                    <p className="text-[11px] text-[#666666] mt-1">
                                        A new client record will be created automatically with this project.
                                    </p>
                                    {errors.new_client_name && <p className="text-xs text-[#DF0A14] mt-1 font-semibold">{errors.new_client_name}</p>}
                                </div>
                            ) : (
                                <div>
                                    <select
                                        value={data.client_id}
                                        onChange={(e) => setData('client_id', e.target.value)}
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    >
                                        <option value="">Select a Client</option>
                                        {clients.map((c) => (
                                            <option key={c.id} value={c.id}>{c.name} ({c.client_code})</option>
                                        ))}
                                    </select>
                                    {errors.client_id && <p className="text-xs text-[#DF0A14] mt-1 font-semibold">{errors.client_id}</p>}
                                </div>
                            )}
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Project Title *</label>
                            <input
                                type="text"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                placeholder="e.g. 3-Storey Villa Interior Fitout & Electrical"
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                required
                            />
                            {errors.title && <p className="text-xs text-[#DF0A14] mt-1 font-semibold">{errors.title}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Job Category</label>
                            <select
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            >
                                <option value="Renovation">Renovation</option>
                                <option value="Construction">Construction</option>
                                <option value="Interior Fitting">Interior Fitting</option>
                                <option value="Commercial Fitout">Commercial Fitout</option>
                                <option value="Civil Works">Civil Works</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Contract Amount (£) *</label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={data.contract_amount}
                                onChange={(e) => setData('contract_amount', e.target.value)}
                                placeholder="e.g. 50000.00"
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616] font-semibold"
                                required
                            />
                            {errors.contract_amount && <p className="text-xs text-[#DF0A14] mt-1 font-semibold">{errors.contract_amount}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Planned Start Date</label>
                            <input
                                type="date"
                                value={data.planned_start_date}
                                onChange={(e) => setData('planned_start_date', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Planned Completion Date</label>
                            <input
                                type="date"
                                value={data.planned_end_date}
                                onChange={(e) => setData('planned_end_date', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Initial Status</label>
                            <select
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            >
                                <option value="Draft">Draft</option>
                                <option value="Quoted">Quoted</option>
                                <option value="Approved">Approved</option>
                                <option value="Active">Active</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Priority</label>
                            <select
                                value={data.priority}
                                onChange={(e) => setData('priority', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Site Address</label>
                            <input
                                type="text"
                                value={data.site_address}
                                onChange={(e) => setData('site_address', e.target.value)}
                                placeholder="Site location, street, city"
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Internal Project Supervisor / Contact</label>
                            <input
                                type="text"
                                value={data.internal_contact}
                                onChange={(e) => setData('internal_contact', e.target.value)}
                                placeholder="Assigned site manager or engineer"
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Description / Scope of Work</label>
                            <textarea
                                rows={3}
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="Key deliverables, contractual scope, specifications..."
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            ></textarea>
                        </div>
                    </div>

                    {/* Assigned Site Workforce Section */}
                    <div className="pt-6 border-t border-[#E5E5E5] space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <h3 className="text-base font-bold text-[#161616] flex items-center gap-2">
                                    <Users className="w-4 h-4 text-[#161616]" />
                                    <span>Assign Site Workforce &amp; Salaries</span>
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#F5F5F5] text-[#666666] font-semibold border border-[#D1D1D1]">
                                        Optional · {data.workers.length} {data.workers.length === 1 ? 'Worker' : 'Workers'}
                                    </span>
                                </h3>
                                <p className="text-xs text-[#666666] mt-0.5">
                                    Assign existing site workers or add new workers with their project agreed salary / daily rate.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={addWorkerRow}
                                className="inline-flex items-center gap-1.5 bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs transition active:scale-95 self-start sm:self-auto"
                            >
                                <Plus className="w-3.5 h-3.5 text-[#161616]" />
                                Assign Worker
                            </button>
                        </div>

                        {data.workers.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-[#D1D1D1] bg-[#FAFAFA] p-6 text-center">
                                <p className="text-xs text-[#666666]">
                                    No workers assigned to this project yet. Click <strong className="text-[#161616]">"+ Assign Worker"</strong> above to assign workers and set salaries.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {data.workers.map((workerRow, idx) => {
                                    const nameDuplicate = workerRow.mode === 'new' && isWorkerNameDuplicate(workerRow.name, idx);
                                    return (
                                        <div
                                            key={idx}
                                            className="rounded-xl bg-[#F8F9FA] border border-[#E5E5E5] p-4 space-y-3 transition"
                                        >
                                            {/* Row Header with Mode Toggle & Remove */}
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-1 bg-[#FFFFFF] p-1 rounded-lg border border-[#D1D1D1]">
                                                    <button
                                                        type="button"
                                                        onClick={() => updateWorkerRow(idx, 'mode', 'existing')}
                                                        className={`text-xs font-bold px-2.5 py-1 rounded-md transition ${
                                                            workerRow.mode === 'existing'
                                                                ? 'bg-[#161616] text-[#FFFFFF]'
                                                                : 'text-[#666666] hover:text-[#161616]'
                                                        }`}
                                                    >
                                                        Select Existing Worker
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => updateWorkerRow(idx, 'mode', 'new')}
                                                        className={`text-xs font-bold px-2.5 py-1 rounded-md transition ${
                                                            workerRow.mode === 'new'
                                                                ? 'bg-[#161616] text-[#FFFFFF]'
                                                                : 'text-[#666666] hover:text-[#161616]'
                                                        }`}
                                                    >
                                                        + Add New Worker
                                                    </button>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => removeWorkerRow(idx)}
                                                    className="p-1.5 rounded-lg text-[#888888] hover:text-red-600 hover:bg-white transition"
                                                    title="Remove Worker"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>

                                            {/* Fields Grid */}
                                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                                                {/* Worker Identification */}
                                                <div className="sm:col-span-6">
                                                    {workerRow.mode === 'existing' ? (
                                                        <div>
                                                            <label className="block text-[11px] font-bold uppercase text-[#666666] mb-1 tracking-wider">
                                                                Select Worker *
                                                            </label>
                                                            <select
                                                                value={workerRow.worker_id}
                                                                onChange={(e) => updateWorkerRow(idx, 'worker_id', e.target.value)}
                                                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-xs sm:text-sm font-semibold focus:ring-[#161616] focus:border-[#161616] py-2 px-3"
                                                                required
                                                            >
                                                                <option value="">Choose a registered worker...</option>
                                                                {workers.map((w) => (
                                                                    <option key={w.id} value={w.id}>
                                                                        {w.name} ({w.worker_code}) — Standard: £{w.rate_amount}/{w.rate_type}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    ) : (
                                                        <div>
                                                            <label className="block text-[11px] font-bold uppercase text-[#666666] mb-1 tracking-wider">
                                                                New Worker Name *
                                                            </label>
                                                            <input
                                                                type="text"
                                                                placeholder="Enter worker full name"
                                                                value={workerRow.name}
                                                                onChange={(e) => updateWorkerRow(idx, 'name', e.target.value)}
                                                                className={`w-full bg-[#FFFFFF] border text-[#161616] rounded-xl text-xs sm:text-sm focus:ring-[#161616] focus:border-[#161616] py-2 px-3 ${
                                                                    nameDuplicate ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]' : 'border-[#D1D1D1]'
                                                                }`}
                                                                required
                                                            />
                                                            {nameDuplicate && (
                                                                <p className="text-[11px] text-[#DF0A14] font-semibold mt-1">
                                                                    A worker with this name already exists. Switch to "Select Existing Worker" instead.
                                                                </p>
                                                            )}
                                                            {errors[`workers.${idx}.name` as keyof typeof errors] && (
                                                                <p className="text-[11px] text-[#DF0A14] font-semibold mt-1">
                                                                    {errors[`workers.${idx}.name` as keyof typeof errors]}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Salary Rate Type */}
                                                <div className="sm:col-span-3">
                                                    <label className="block text-[11px] font-bold uppercase text-[#666666] mb-1 tracking-wider">
                                                        Salary Type
                                                    </label>
                                                    <select
                                                        value={workerRow.rate_type}
                                                        onChange={(e) => updateWorkerRow(idx, 'rate_type', e.target.value)}
                                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-xs sm:text-sm font-semibold focus:ring-[#161616] focus:border-[#161616] py-2 px-3"
                                                    >
                                                        <option value="Daily">Daily Rate</option>
                                                        <option value="Hourly">Hourly Rate</option>
                                                        <option value="Monthly">Monthly Salary</option>
                                                    </select>
                                                </div>

                                                {/* Salary Amount */}
                                                <div className="sm:col-span-3">
                                                    <label className="block text-[11px] font-bold uppercase text-[#666666] mb-1 tracking-wider">
                                                        Assigned Rate (£) *
                                                    </label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        placeholder="e.g. 150.00"
                                                        value={workerRow.rate_amount}
                                                        onChange={(e) => updateWorkerRow(idx, 'rate_amount', e.target.value)}
                                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-xs sm:text-sm font-semibold focus:ring-[#161616] focus:border-[#161616] py-2 px-3 tabular-nums"
                                                        required
                                                    />
                                                    {errors[`workers.${idx}.rate_amount` as keyof typeof errors] && (
                                                        <p className="text-[11px] text-[#DF0A14] font-semibold mt-1">
                                                            {errors[`workers.${idx}.rate_amount` as keyof typeof errors]}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}

                                <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-xl text-xs text-blue-900">
                                    <strong>Note:</strong> Workers added or assigned here will be linked to this project. You can provide additional information (contact phone, address, notes) anytime through the <strong>Workers</strong> tab.
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="pt-4 border-t border-[#E5E5E5] flex justify-end space-x-3">
                        <Link
                            href={route('projects.index')}
                            className="px-5 py-2.5 rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] text-sm font-semibold text-[#161616] hover:bg-[#F5F5F5] transition shadow-sm"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] px-6 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-[#DF0A14]/20 transition disabled:opacity-50"
                        >
                            {processing ? 'Creating...' : 'Create Project'}
                        </button>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
