import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { getLondonTodayDate } from '@/utils/formatters';
import { Plus, UserCheck } from 'lucide-react';

interface Props {
    clients: Array<{ id: number; name: string; client_code: string }>;
    categories: Array<{ id: number; name: string }>;
    suggestedCode: string;
}

export default function Create({ clients, categories, suggestedCode }: Props) {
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
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-mono focus:ring-[#DF0A14] focus:border-[#DF0A14]"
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
                                    className="inline-flex items-center gap-1 text-xs font-bold text-[#DF0A14] hover:text-[#B80810] transition"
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
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14]"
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
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14]"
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
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                required
                            />
                            {errors.title && <p className="text-xs text-[#DF0A14] mt-1 font-semibold">{errors.title}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Job Category</label>
                            <select
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14]"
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
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14] font-semibold"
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
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Planned Completion Date</label>
                            <input
                                type="date"
                                value={data.planned_end_date}
                                onChange={(e) => setData('planned_end_date', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Initial Status</label>
                            <select
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14]"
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
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14]"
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
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Internal Project Supervisor / Contact</label>
                            <input
                                type="text"
                                value={data.internal_contact}
                                onChange={(e) => setData('internal_contact', e.target.value)}
                                placeholder="Assigned site manager or engineer"
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Description / Scope of Work</label>
                            <textarea
                                rows={3}
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="Key deliverables, contractual scope, specifications..."
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                            ></textarea>
                        </div>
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
