import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { TaskItem } from '../../Types/project.types';

interface Props {
    projectId: number;
    task: TaskItem | null;
    onClose: () => void;
    staffUsers?: Array<{ id: number; name: string }>;
}

export default function EditTaskModal({ projectId, task, onClose, staffUsers = [] }: Props) {
    if (!task) return null;

    const editTaskForm = useForm({
        name: task.name,
        description: task.description || '',
        due_date: task.due_date || '',
        assignee: task.assignee || '',
        status: task.status,
        progress_percent: task.progress_percent,
    });

    useEffect(() => {
        if (!task) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !editTaskForm.processing) {
                onClose();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [task, editTaskForm.processing, onClose]);

    const handleUpdateTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (editTaskForm.processing) return;
        editTaskForm.put(route('projects.tasks.update', [projectId, task.id]), {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
            },
        });
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Edit Task or Milestone"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl shadow-2xl max-w-lg w-full p-6 animate-in fade-in zoom-in-95 duration-150 text-[#161616]">
                <div className="flex justify-between items-center mb-4 border-b border-[#E5E5E5] pb-3">
                    <h3 className="text-base font-bold text-[#161616]">Edit Task / Milestone</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg text-[#666666] hover:text-[#161616] hover:bg-[#F5F5F5] text-lg font-bold"
                    >
                        ✕
                    </button>
                </div>
                <form onSubmit={handleUpdateTask} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">
                            Task Name *
                        </label>
                        <input
                            type="text"
                            required
                            value={editTaskForm.data.name}
                            onChange={(e) => editTaskForm.setData('name', e.target.value)}
                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:border-[#161616] focus:ring-[#161616]"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">
                                Due Date
                            </label>
                            <input
                                type="date"
                                value={editTaskForm.data.due_date}
                                onChange={(e) => editTaskForm.setData('due_date', e.target.value)}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:border-[#161616] focus:ring-[#161616]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-[#161616] mb-1 tracking-wider">
                                Assignee
                            </label>
                            {staffUsers && staffUsers.length > 0 ? (
                                <select
                                    value={editTaskForm.data.assignee}
                                    onChange={(e) => editTaskForm.setData('assignee', e.target.value)}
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
                                    value={editTaskForm.data.assignee}
                                    onChange={(e) => editTaskForm.setData('assignee', e.target.value)}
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
                                value={editTaskForm.data.status}
                                onChange={(e) => {
                                    const newStatus = e.target.value;
                                    editTaskForm.setData({
                                        ...editTaskForm.data,
                                        status: newStatus as any,
                                        progress_percent: newStatus === 'Completed' ? 100 : (editTaskForm.data.progress_percent === 100 ? 50 : editTaskForm.data.progress_percent),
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
                                    {editTaskForm.data.progress_percent}%
                                </span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                step="5"
                                value={editTaskForm.data.progress_percent}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value, 10);
                                    editTaskForm.setData({
                                        ...editTaskForm.data,
                                        progress_percent: val,
                                        status: val === 100 ? 'Completed' : (val > 0 && editTaskForm.data.status === 'Pending' ? 'In Progress' : (val < 100 && editTaskForm.data.status === 'Completed' ? 'In Progress' : editTaskForm.data.status)),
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
                            placeholder="Add dated notes or progress remarks..."
                            value={editTaskForm.data.description}
                            onChange={(e) => editTaskForm.setData('description', e.target.value)}
                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:border-[#161616] focus:ring-[#161616]"
                        />
                    </div>

                    {task.status === 'Completed' && (
                        <div className="text-xs bg-emerald-50 text-emerald-700 p-2.5 rounded-xl border border-emerald-200">
                            <strong>Completion Record:</strong> Completed {task.completed_at ? `on ${task.completed_at}` : ''} {task.completed_by_name ? `by ${task.completed_by_name}` : ''}
                        </div>
                    )}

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
                            disabled={editTaskForm.processing}
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] shadow-md shadow-[#DF0A14]/20 transition"
                        >
                            Update Task
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
