import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { ProjectDetail, TaskItem } from '../../Types/project.types';

interface Props {
    project: ProjectDetail;
    onOpenCreateModal: () => void;
    onOpenEditModal: (task: TaskItem) => void;
}

export default function TasksMilestonesTab({
    project,
    onOpenCreateModal,
    onOpenEditModal,
}: Props) {
    const [taskFilter, setTaskFilter] = useState<'all' | 'incomplete' | 'overdue' | 'completed'>('all');
    const [togglingTaskId, setTogglingTaskId] = useState<number | null>(null);

    const totalTasksCount = project.tasks.length;
    const completedTasksCount = project.tasks.filter((t) => t.status === 'Completed').length;
    const incompleteTasksCount = project.tasks.filter((t) => t.status !== 'Completed').length;
    const overdueTasksCount = project.tasks.filter((t) => t.is_overdue).length;

    const filteredTasks = project.tasks.filter((t) => {
        if (taskFilter === 'incomplete') return t.status !== 'Completed';
        if (taskFilter === 'overdue') return t.is_overdue;
        if (taskFilter === 'completed') return t.status === 'Completed';
        return true;
    });

    const handleToggleTaskComplete = (task: TaskItem) => {
        if (togglingTaskId === task.id) return;
        const isCompleted = task.status === 'Completed';
        setTogglingTaskId(task.id);
        router.put(
            route('projects.tasks.update', [project.id, task.id]),
            {
                status: isCompleted ? 'In Progress' : 'Completed',
                progress_percent: isCompleted ? 50 : 100,
            },
            {
                preserveScroll: true,
                onFinish: () => setTogglingTaskId(null),
            }
        );
    };

    const handleDeleteTask = (task: TaskItem) => {
        if (confirm(`Are you sure you want to delete task "${task.name}"?`)) {
            router.delete(route('projects.tasks.destroy', [project.id, task.id]), {
                preserveScroll: true,
            });
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* KPI Metric Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 shadow-sm">
                    <span className="text-xs uppercase tracking-wider font-semibold text-[#666666]">Total Milestones</span>
                    <div className="text-2xl font-black text-[#161616] mt-1">{totalTasksCount}</div>
                    <span className="text-xs text-[#888888] mt-0.5 block">Configured for project</span>
                </div>
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 shadow-sm">
                    <span className="text-xs uppercase tracking-wider font-semibold text-[#666666]">Incomplete Work</span>
                    <div className="text-2xl font-black text-amber-700 mt-1">{incompleteTasksCount}</div>
                    <span className="text-xs text-[#888888] mt-0.5 block">Pending &amp; in progress</span>
                </div>
                <div
                    className={`border rounded-2xl p-4 shadow-sm ${
                        overdueTasksCount > 0 ? 'bg-red-50 border-red-200' : 'bg-[#FFFFFF] border-[#D1D1D1]'
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span
                            className={`text-xs uppercase tracking-wider font-semibold ${
                                overdueTasksCount > 0 ? 'text-[#DF0A14] font-bold' : 'text-[#666666]'
                            }`}
                        >
                            Overdue Tasks
                        </span>
                        {overdueTasksCount > 0 && (
                            <span className="relative flex h-2.5 w-2.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#DF0A14]"></span>
                            </span>
                        )}
                    </div>
                    <div className={`text-2xl font-black mt-1 ${overdueTasksCount > 0 ? 'text-[#DF0A14]' : 'text-[#161616]'}`}>
                        {overdueTasksCount}
                    </div>
                    <span
                        className={`text-xs mt-0.5 block ${
                            overdueTasksCount > 0 ? 'text-red-700 font-medium' : 'text-[#888888]'
                        }`}
                    >
                        {overdueTasksCount > 0 ? 'Needs immediate attention' : 'All milestones on schedule'}
                    </span>
                </div>
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 shadow-sm">
                    <span className="text-xs uppercase tracking-wider font-semibold text-[#666666]">Completed Work</span>
                    <div className="text-2xl font-black text-emerald-700 mt-1">{completedTasksCount}</div>
                    <span className="text-xs text-[#888888] mt-0.5 block">Verified &amp; delivered</span>
                </div>
            </div>

            {/* Action Bar & Filter Pills */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div>
                        <h2 className="text-base font-bold text-[#161616]">Tasks, Milestones &amp; Deliverables</h2>
                        <p className="text-xs text-[#666666] mt-0.5">
                            Track deliverables, progress percentages, assignees, and completion logs.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onOpenCreateModal}
                        className="inline-flex items-center space-x-1.5 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] rounded-xl text-xs font-bold px-4 py-2.5 shadow-md shadow-[#DF0A14]/20 transition-colors"
                    >
                        <span>+</span>
                        <span>Add New Task</span>
                    </button>
                </div>

                {/* Filter Tabs */}
                <div className="flex flex-wrap gap-2 border-b border-[#E5E5E5] pb-4 mb-6">
                    <button
                        type="button"
                        onClick={() => setTaskFilter('all')}
                        className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-colors ${
                            taskFilter === 'all'
                                ? 'bg-[#161616] text-[#FFFFFF] shadow-sm'
                                : 'bg-[#FFFFFF] text-[#161616] border border-[#D1D1D1] hover:bg-[#F5F5F5]'
                        }`}
                    >
                        All ({totalTasksCount})
                    </button>
                    <button
                        type="button"
                        onClick={() => setTaskFilter('incomplete')}
                        className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-colors ${
                            taskFilter === 'incomplete'
                                ? 'bg-amber-600 text-white shadow-sm'
                                : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                        }`}
                    >
                        Incomplete ({incompleteTasksCount})
                    </button>
                    <button
                        type="button"
                        onClick={() => setTaskFilter('overdue')}
                        className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-colors ${
                            taskFilter === 'overdue'
                                ? 'bg-[#DF0A14] text-white shadow-sm'
                                : 'bg-red-50 text-[#DF0A14] border border-red-200 hover:bg-red-100'
                        }`}
                    >
                        Overdue ({overdueTasksCount})
                    </button>
                    <button
                        type="button"
                        onClick={() => setTaskFilter('completed')}
                        className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-colors ${
                            taskFilter === 'completed'
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                        }`}
                    >
                        Completed ({completedTasksCount})
                    </button>
                </div>

                {/* Tasks List */}
                <div className="space-y-3">
                    {filteredTasks.map((t) => (
                        <div
                            key={t.id}
                            className={`p-4 rounded-xl border transition-all ${
                                t.is_overdue
                                    ? 'bg-red-50/40 border-red-200 hover:border-red-300'
                                    : t.status === 'Completed'
                                    ? 'bg-[#F9F9F9] border-[#E5E5E5] hover:border-[#D1D1D1]'
                                    : 'bg-[#FFFFFF] border-[#D1D1D1] hover:border-[#B0B0B0]'
                            }`}
                        >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                {/* Left: Quick complete toggle + Task Info */}
                                <div className="flex items-start space-x-3 flex-1 min-w-0">
                                    <button
                                        type="button"
                                        disabled={togglingTaskId === t.id}
                                        onClick={() => handleToggleTaskComplete(t)}
                                        aria-label={t.status === 'Completed' ? `Mark ${t.name} incomplete` : `Mark ${t.name} completed`}
                                        title={t.status === 'Completed' ? 'Mark incomplete' : 'Mark completed'}
                                        className={`mt-0.5 h-7 w-7 rounded-full flex items-center justify-center border text-xs font-bold transition-colors shrink-0 disabled:opacity-50 ${
                                            t.status === 'Completed'
                                                ? 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
                                                : 'border-[#D1D1D1] hover:border-emerald-600 text-transparent hover:text-emerald-600'
                                        }`}
                                    >
                                        ✓
                                    </button>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span
                                                className={`text-sm font-bold truncate ${
                                                    t.status === 'Completed' ? 'text-[#888888] line-through' : 'text-[#161616]'
                                                }`}
                                            >
                                                {t.name}
                                            </span>

                                            {/* Overdue Badge */}
                                            {t.is_overdue && (
                                                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#DF0A14] text-white inline-flex items-center space-x-1">
                                                    <span>⚠️ Overdue</span>
                                                    {t.days_overdue > 0 && <span>({t.days_overdue}d)</span>}
                                                </span>
                                            )}

                                            {/* Status Badge */}
                                            <span
                                                className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                                                    t.status === 'Completed'
                                                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                                                        : t.status === 'In Progress'
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                        : 'bg-amber-50 text-amber-700 border-amber-200'
                                                }`}
                                            >
                                                {t.status}
                                            </span>
                                        </div>

                                        {/* Meta Info: Assignee & Due Date */}
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#666666] mt-1">
                                            <span>
                                                Assignee: <span className="font-semibold text-[#161616]">{t.assignee || 'Unassigned'}</span>
                                            </span>
                                            <span>•</span>
                                            <span className={t.is_overdue ? 'font-bold text-[#DF0A14]' : ''}>
                                                Due: {t.due_date || 'No due date'}
                                            </span>
                                        </div>

                                        {/* Description */}
                                        {t.description && (
                                            <p className="text-xs text-[#555555] mt-2 bg-[#F5F5F5] p-2.5 rounded-xl border border-[#E5E5E5] whitespace-pre-line">
                                                {t.description}
                                            </p>
                                        )}

                                        {/* Completed Metadata */}
                                        {t.status === 'Completed' && (
                                            <div className="text-[11px] text-emerald-700 font-medium mt-1.5 flex items-center space-x-1.5">
                                                <span>✓ Completed</span>
                                                {t.completed_at && <span>on {t.completed_at}</span>}
                                                {t.completed_by_name && <span>by {t.completed_by_name}</span>}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Right: Progress bar & Actions */}
                                <div className="flex items-center space-x-4 pt-2 md:pt-0 shrink-0">
                                    <div className="w-36">
                                        <div className="flex justify-between text-[11px] font-bold mb-1">
                                            <span className="text-[#666666]">Progress</span>
                                            <span className={t.progress_percent === 100 ? 'text-emerald-700' : 'text-[#161616]'}>
                                                {t.progress_percent}%
                                            </span>
                                        </div>
                                        <div className="w-full bg-[#E5E5E5] rounded-full h-2 overflow-hidden border border-[#D1D1D1]">
                                            <div
                                                className={`h-2 rounded-full transition-all duration-300 ${
                                                    t.progress_percent === 100
                                                        ? 'bg-emerald-600'
                                                        : t.progress_percent > 0
                                                        ? 'bg-[#DF0A14]'
                                                        : 'bg-transparent'
                                                }`}
                                                style={{ width: `${t.progress_percent}%` }}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-1">
                                        <button
                                            type="button"
                                            onClick={() => onOpenEditModal(t)}
                                            className="p-1.5 text-[#161616] hover:bg-[#F0F0F0] rounded-lg text-xs font-semibold transition"
                                            title="Edit Task"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteTask(t)}
                                            className="p-1.5 text-[#DF0A14] hover:bg-red-50 rounded-lg text-xs font-semibold transition"
                                            title="Delete Task"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    {filteredTasks.length === 0 && (
                        <div className="py-12 text-center text-[#888888] border border-dashed border-[#D1D1D1] rounded-2xl">
                            <p className="text-sm">No tasks matching the selected filter ({taskFilter}).</p>
                            <button
                                type="button"
                                onClick={onOpenCreateModal}
                                className="mt-3 text-xs font-bold text-[#161616] hover:underline"
                            >
                                + Add a new task now
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
