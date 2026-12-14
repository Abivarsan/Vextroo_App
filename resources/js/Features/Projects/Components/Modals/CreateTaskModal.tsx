import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';

interface Props {
    projectId: number;
    isOpen: boolean;
    onClose: () => void;
    staffUsers?: Array<{ id: number; name: string }>;
}

export default function CreateTaskModal({ projectId, isOpen, onClose, staffUsers = [] }: Props) {
    const createTaskForm = useForm({
        name: '',
        description: '',
        due_date: '',
        assignee: '',
        status: 'Pending',
        progress_percent: 0,
    });

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !createTaskForm.processing) {
                onClose();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, createTaskForm.processing, onClose]);

    if (!isOpen) return null;

    const handleCreateTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (createTaskForm.processing) return;
        createTaskForm.post(route('projects.tasks.store', projectId), {
            preserveScroll: true,
            onSuccess: () => {
                createTaskForm.reset();
                onClose();
            },
        });
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Add Milestone or Task"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl shadow-2xl max-w-lg w-full p-6 animate-in fade-in zoom-in-95 duration-150 text-[#161616]">
                <div className="flex justify-between items-center mb-4 border-b border-[#E5E5E5] pb-3">
                    <h3 className="text-base font-bold text-[#161616]">Add Milestone / Task</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg text-[#666666] hover:text-[#161616] hover:bg-[#F5F5F5] text-lg font-bold"
                    >
                        ✕
                    </button>
                </div>
                <form onSubmit={handleCreateTask} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">
                            Task Name *
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="e.g. Foundation Inspection, Phase 1 Handover"
                            value={createTaskForm.data.name}
                            onChange={(e) => createTaskForm.setData('name', e.target.value)}
                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:border-[#161616] focus:ring-[#161616]"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">
                                Due Date
                            </label>
                            <input
                                type="date"
                                value={createTaskForm.data.due_date}
                                onChange={(e) => createTaskForm.setData('due_date', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:border-[#161616] focus:ring-[#161616]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">
                                Assignee
                            </label>
                            {staffUsers && staffUsers.length > 0 ? (
                                <select
                                    value={createTaskForm.data.assignee}
                                    onChange={(e) => createTaskForm.setData('assignee', e.target.value)}
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:border-[#161616] focus:ring-[#161616]"
                                >
                                    <option value="">Unassigned</option>
                                    {staffUsers.map((u) => (
                                        <option key={u.id} value={u.name}>
                                            {u.name}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    type="text"
                                    placeholder="Assignee name"
                                    value={createTaskForm.data.assignee}
                                    onChange={(e) => createTaskForm.setData('assignee', e.target.value)}
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:border-[#161616] focus:ring-[#161616]"
                                />
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">
                                Status
                            </label>
                            <select
                                value={createTaskForm.data.status}
                                onChange={(e) => {
                                    const newStatus = e.target.value;
                                    createTaskForm.setData({
                                        ...createTaskForm.data,
                                        status: newStatus,
                                        progress_percent: newStatus === 'Completed' ? 100 : createTaskForm.data.progress_percent,
                                    });
                                }}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:border-[#161616] focus:ring-[#161616]"
                            >
                                <option value="Pending">Pending</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                            </select>
                        </div>
                        <div>
                            <div className="flex justify-between items-center mb-1">
                                <label className="text-xs font-bold uppercase text-[#161616] tracking-wider">
                                    Progress
                                </label>
                                <span className="text-xs font-black text-[#161616]">
                                    {createTaskForm.data.progress_percent}%
                                </span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                step="5"
                                value={createTaskForm.data.progress_percent}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value, 10);
                                    createTaskForm.setData({
                                        ...createTaskForm.data,
                                        progress_percent: val,
                                        status: val === 100 ? 'Completed' : (val > 0 && createTaskForm.data.status === 'Pending' ? 'In Progress' : createTaskForm.data.status),
                                    });
                                }}
                                className="w-full accent-[#161616] cursor-pointer"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">
                            Progress Notes / Description (PRO-07)
                        </label>
                        <textarea
                            rows={3}
                            placeholder="Add task notes, milestone criteria, or initial progress remarks..."
                            value={createTaskForm.data.description}
                            onChange={(e) => createTaskForm.setData('description', e.target.value)}
                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:border-[#161616] focus:ring-[#161616]"
                        />
                    </div>

                    <div className="flex justify-end space-x-3 pt-3 border-t border-[#E5E5E5]">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl text-xs font-semibold text-[#161616] hover:bg-[#F5F5F5] border border-[#D1D1D1] transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={createTaskForm.processing}
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] shadow-md shadow-[#DF0A14]/20 transition"
                        >
                            Save Task
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
