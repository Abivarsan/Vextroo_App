import InputError from '@/Components/InputError';
import { ProjectDetail } from '../../Types/project.types';
import { useForm } from '@inertiajs/react';
import { CheckSquare } from 'lucide-react';
import React from 'react';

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

    const totalTasks = project.tasks.length;
    const completedTasks = project.tasks.filter((t) => t.status === 'Completed').length;

    const handleUpdateStatus = (e: React.FormEvent) => {
        e.preventDefault();
        if (statusForm.processing) return;
        statusForm.put(route('projects.update', project.id), {
            preserveScroll: true,
        });
    };

    return (
        <div
            id="project-overview-edit"
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in"
        >
            <div className="lg:col-span-2 bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-5 sm:p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-[#E5E5E5]">
                    <div>
                        <h2 className="text-base font-bold text-[#161616]">
                            Project Information &amp; Parameters
                        </h2>
                        <p className="text-xs text-[#666666] mt-0.5">
                            Update site status, completion progress, schedule dates, and scope details.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleUpdateStatus} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label
                                htmlFor="overview-status"
                                className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider"
                            >
                                Status
                            </label>
                            <select
                                id="overview-status"
                                value={statusForm.data.status}
                                onChange={(e) => statusForm.setData('status', e.target.value)}
                                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-bold focus:ring-[#161616] focus:border-[#161616]"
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
                            <InputError message={statusForm.errors.status} />
                        </div>

                        <div>
                            <label
                                htmlFor="overview-progress"
                                className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider"
                            >
                                Construction Progress ({statusForm.data.progress_percent}%)
                            </label>
                            <input
                                id="overview-progress"
                                type="range"
                                min="0"
                                max="100"
                                value={statusForm.data.progress_percent}
                                onChange={(e) =>
                                    statusForm.setData(
                                        'progress_percent',
                                        parseInt(e.target.value, 10)
                                    )
                                }
                                className="w-full mt-2 accent-[#161616] cursor-pointer"
                            />
                            <InputError message={statusForm.errors.progress_percent} />
                        </div>

                        <div>
                            <label
                                htmlFor="overview-start-date"
                                className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider"
                            >
                                Planned Start
                            </label>
                            <input
                                id="overview-start-date"
                                type="date"
                                value={statusForm.data.planned_start_date}
                                onChange={(e) =>
                                    statusForm.setData('planned_start_date', e.target.value)
                                }
                                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            />
                            <InputError message={statusForm.errors.planned_start_date} />
                        </div>

                        <div>
                            <label
                                htmlFor="overview-end-date"
                                className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider"
                            >
                                Planned Completion
                            </label>
                            <input
                                id="overview-end-date"
                                type="date"
                                value={statusForm.data.planned_end_date}
                                onChange={(e) =>
                                    statusForm.setData('planned_end_date', e.target.value)
                                }
                                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            />
                            <InputError message={statusForm.errors.planned_end_date} />
                        </div>

                        <div className="md:col-span-2">
                            <label
                                htmlFor="overview-contact"
                                className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider"
                            >
                                Site Supervisor / Contact
                            </label>
                            <input
                                id="overview-contact"
                                type="text"
                                value={statusForm.data.internal_contact}
                                onChange={(e) =>
                                    statusForm.setData('internal_contact', e.target.value)
                                }
                                placeholder="Assigned site manager or engineer"
                                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            />
                            <InputError message={statusForm.errors.internal_contact} />
                        </div>

                        <div className="md:col-span-2">
                            <label
                                htmlFor="overview-address"
                                className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider"
                            >
                                Site Address
                            </label>
                            <input
                                id="overview-address"
                                type="text"
                                value={statusForm.data.site_address}
                                onChange={(e) =>
                                    statusForm.setData('site_address', e.target.value)
                                }
                                placeholder="Site location, street, city"
                                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            />
                            <InputError message={statusForm.errors.site_address} />
                        </div>

                        <div className="md:col-span-2">
                            <label
                                htmlFor="overview-description"
                                className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider"
                            >
                                Project Description
                            </label>
                            <textarea
                                id="overview-description"
                                rows={3}
                                value={statusForm.data.description}
                                onChange={(e) =>
                                    statusForm.setData('description', e.target.value)
                                }
                                placeholder="Key deliverables, contractual scope, specifications..."
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                            />
                            <InputError message={statusForm.errors.description} />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={statusForm.processing}
                        className="inline-flex items-center justify-center min-h-[44px] sm:min-h-[40px] bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] px-5 py-2 rounded-xl text-sm font-bold shadow-md shadow-[#DF0A14]/20 transition disabled:opacity-60"
                    >
                        {statusForm.processing ? 'Saving...' : 'Save Changes'}
                    </button>
                </form>
            </div>

            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
                <div>
                    <h3 className="text-xs font-bold uppercase text-[#666666] mb-2.5 tracking-wider">
                        Client Contact
                    </h3>
                    <div className="text-base font-bold text-[#161616]">
                        {project.client?.name || 'Unspecified'}
                    </div>
                    <div className="text-sm text-[#666666] mt-1">
                        Phone: {project.client?.phone || '—'}
                    </div>
                    <div className="text-sm text-[#666666] break-all">
                        Email: {project.client?.email || '—'}
                    </div>
                </div>

                <div className="pt-4 border-t border-[#E5E5E5] grid grid-cols-2 gap-3">
                    <div>
                        <h3 className="text-xs font-bold uppercase text-[#666666] mb-2 tracking-wider">
                            Category
                        </h3>
                        <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-lg bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1]">
                            {project.category || 'Unspecified'}
                        </span>
                    </div>
                    <div>
                        <h3 className="text-xs font-bold uppercase text-[#666666] mb-2 tracking-wider">
                            Priority
                        </h3>
                        <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-lg bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1]">
                            {project.priority} Priority
                        </span>
                    </div>
                </div>

                {/* Explicit Task Completion Summary (separate from construction progress_percent) */}
                <div className="pt-4 border-t border-[#E5E5E5]">
                    <h3 className="text-xs font-bold uppercase text-[#666666] mb-2 tracking-wider">
                        Task Completion
                    </h3>
                    <div className="flex items-center gap-2 text-sm font-bold text-[#161616]">
                        <CheckSquare aria-hidden="true" className="w-4 h-4 text-[#666666] shrink-0" />
                        <span>
                            {totalTasks === 0
                                ? 'No tasks configured yet'
                                : `${completedTasks} of ${totalTasks} ${
                                      totalTasks === 1 ? 'task' : 'tasks'
                                  } completed`}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
