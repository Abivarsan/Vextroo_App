import React from 'react';
import { useForm } from '@inertiajs/react';
import { ProjectDetail } from '../../Types/project.types';

interface Props {
    project: ProjectDetail;
}

export default function OverviewTab({ project }: Props) {
    const statusForm = useForm({
        title: project.title,
        category: project.category || '',
        site_address: project.site_address || '',
        planned_start_date: project.planned_start_date || '',
        planned_end_date: project.planned_end_date || '',
        contract_amount: project.contract_amount,
        status: project.status,
        priority: project.priority,
        progress_percent: project.progress_percent,
        internal_contact: project.internal_contact || '',
        description: project.description || '',
    });

    const handleUpdateStatus = (e: React.FormEvent) => {
        e.preventDefault();
        statusForm.put(route('projects.update', project.id));
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            <div className="lg:col-span-2 bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm">
                <h2 className="text-base font-bold text-[#161616] mb-4">Project Parameters &amp; Progress</h2>
                <form onSubmit={handleUpdateStatus} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Status</label>
                            <select
                                value={statusForm.data.status}
                                onChange={(e) => statusForm.setData('status', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-bold focus:ring-[#161616] focus:border-[#161616]"
                            >
                                <option value="Draft">Draft</option>
                                <option value="Quoted">Quoted</option>
                                <option value="Approved">Approved</option>
                                <option value="Active">Active</option>
                                <option value="On Hold">On Hold</option>
                                <option value="Completed">Completed</option>
                                <option value="Closed">Closed</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">
                                Completion Progress ({statusForm.data.progress_percent}%)
                            </label>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={statusForm.data.progress_percent}
                                onChange={(e) => statusForm.setData('progress_percent', parseInt(e.target.value, 10))}
                                className="w-full mt-2 accent-[#161616] cursor-pointer"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Planned Start</label>
                            <input
                                type="date"
                                value={statusForm.data.planned_start_date}
                                onChange={(e) => statusForm.setData('planned_start_date', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Planned Completion</label>
                            <input
                                type="date"
                                value={statusForm.data.planned_end_date}
                                onChange={(e) => statusForm.setData('planned_end_date', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Site Supervisor / Contact</label>
                            <input
                                type="text"
                                value={statusForm.data.internal_contact}
                                onChange={(e) => statusForm.setData('internal_contact', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Site Address</label>
                            <input
                                type="text"
                                value={statusForm.data.site_address}
                                onChange={(e) => statusForm.setData('site_address', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">Project Description</label>
                            <textarea
                                rows={3}
                                value={statusForm.data.description}
                                onChange={(e) => statusForm.setData('description', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={statusForm.processing}
                        className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] px-5 py-2 rounded-xl text-sm font-bold shadow-md shadow-[#DF0A14]/20 transition"
                    >
                        Save Changes
                    </button>
                </form>
            </div>

            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm space-y-6">
                <div>
                    <h3 className="text-sm font-bold uppercase text-[#666666] mb-3 tracking-wider">Client Contact</h3>
                    <div className="text-base font-bold text-[#161616]">{project.client?.name}</div>
                    <div className="text-sm text-[#666666] mt-1">Phone: {project.client?.phone || '—'}</div>
                    <div className="text-sm text-[#666666]">Email: {project.client?.email || '—'}</div>
                </div>

                <div className="pt-4 border-t border-[#E5E5E5]">
                    <h3 className="text-sm font-bold uppercase text-[#666666] mb-3 tracking-wider">Priority</h3>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1]">
                        {project.priority} Priority
                    </span>
                </div>
            </div>
        </div>
    );
}
