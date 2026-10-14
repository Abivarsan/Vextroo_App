import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';

interface Props {
    clients: Array<{ id: number; name: string; client_code: string }>;
    categories: Array<{ id: number; name: string }>;
    suggestedCode: string;
}

export default function Create({ clients, categories, suggestedCode }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        project_code: suggestedCode,
        client_id: clients[0]?.id ? String(clients[0].id) : '',
        title: '',
        category: 'Renovation',
        site_address: '',
        planned_start_date: new Date().toISOString().split('T')[0],
        planned_end_date: '',
        contract_amount: '',
        status: 'Draft',
        priority: 'Medium',
        internal_contact: '',
        description: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('projects.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Create New Project</h1>
                        <p className="text-sm text-slate-500">Initialize a construction, renovation, or fitting contract.</p>
                    </div>
                    <Link
                        href={route('projects.index')}
                        className="text-sm font-semibold text-slate-600 hover:text-slate-800"
                    >
                        &larr; Back to Directory
                    </Link>
                </div>
            }
        >
            <Head title="Create Project" />

            <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Project Code *</label>
                            <input
                                type="text"
                                value={data.project_code}
                                onChange={(e) => setData('project_code', e.target.value)}
                                className="w-full rounded-lg border-slate-300 text-sm font-mono focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                            {errors.project_code && <p className="text-xs text-red-600 mt-1">{errors.project_code}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Client *</label>
                            <select
                                value={data.client_id}
                                onChange={(e) => setData('client_id', e.target.value)}
                                className="w-full rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500"
                                required
                            >
                                <option value="">Select a Client</option>
                                {clients.map((c) => (
                                    <option key={c.id} value={c.id}>{c.name} ({c.client_code})</option>
                                ))}
                            </select>
                            {errors.client_id && <p className="text-xs text-red-600 mt-1">{errors.client_id}</p>}
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Project Title *</label>
                            <input
                                type="text"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                placeholder="e.g. 3-Storey Villa Interior Fitout & Electrical"
                                className="w-full rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                            {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Job Category</label>
                            <select
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                                className="w-full rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="Renovation">Renovation</option>
                                <option value="Construction">Construction</option>
                                <option value="Interior Fitting">Interior Fitting</option>
                                <option value="Commercial Fitout">Commercial Fitout</option>
                                <option value="Civil Works">Civil Works</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Contract Amount (LKR) *</label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={data.contract_amount}
                                onChange={(e) => setData('contract_amount', e.target.value)}
                                placeholder="e.g. 5000000.00"
                                className="w-full rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500 font-semibold"
                                required
                            />
                            {errors.contract_amount && <p className="text-xs text-red-600 mt-1">{errors.contract_amount}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Planned Start Date</label>
                            <input
                                type="date"
                                value={data.planned_start_date}
                                onChange={(e) => setData('planned_start_date', e.target.value)}
                                className="w-full rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Planned Completion Date</label>
                            <input
                                type="date"
                                value={data.planned_end_date}
                                onChange={(e) => setData('planned_end_date', e.target.value)}
                                className="w-full rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Initial Status</label>
                            <select
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                className="w-full rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="Draft">Draft</option>
                                <option value="Quoted">Quoted</option>
                                <option value="Approved">Approved</option>
                                <option value="Active">Active</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Priority</label>
                            <select
                                value={data.priority}
                                onChange={(e) => setData('priority', e.target.value)}
                                className="w-full rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Site Address</label>
                            <input
                                type="text"
                                value={data.site_address}
                                onChange={(e) => setData('site_address', e.target.value)}
                                placeholder="Site location, street, city"
                                className="w-full rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Internal Project Supervisor / Contact</label>
                            <input
                                type="text"
                                value={data.internal_contact}
                                onChange={(e) => setData('internal_contact', e.target.value)}
                                placeholder="Assigned site manager or engineer"
                                className="w-full rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Description / Scope of Work</label>
                            <textarea
                                rows={3}
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="Key deliverables, contractual scope, specifications..."
                                className="w-full rounded-lg border-slate-300 text-sm focus:ring-blue-500 focus:border-blue-500"
                            ></textarea>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200 flex justify-end space-x-3">
                        <Link
                            href={route('projects.index')}
                            className="px-5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-bold shadow-sm transition disabled:opacity-50"
                        >
                            {processing ? 'Creating...' : 'Create Project'}
                        </button>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
