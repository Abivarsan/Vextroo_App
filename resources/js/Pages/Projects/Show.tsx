import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ProjectShowProps, TaskItem } from '@/Features/Projects/Types/project.types';
import ProjectStatusBadge from '@/Features/Projects/Components/ProjectStatusBadge';
import ProjectSummaryCards from '@/Features/Projects/Components/ProjectSummaryCards';
import OverviewTab from '@/Features/Projects/Components/Tabs/OverviewTab';
import FinancialsTab from '@/Features/Projects/Components/Tabs/FinancialsTab';
import VariationsBudgetsTab from '@/Features/Projects/Components/Tabs/VariationsBudgetsTab';
import TasksMilestonesTab from '@/Features/Projects/Components/Tabs/TasksMilestonesTab';
import ExpensesTab from '@/Features/Projects/Components/Tabs/ExpensesTab';
import BillingReceiptsTab from '@/Features/Projects/Components/Tabs/BillingReceiptsTab';
import CreateTaskModal from '@/Features/Projects/Components/Modals/CreateTaskModal';
import EditTaskModal from '@/Features/Projects/Components/Modals/EditTaskModal';

export type { TaskItem } from '@/Features/Projects/Types/project.types';

export default function Show({ project, categories, staffUsers = [] }: ProjectShowProps) {
    const [activeTab, setActiveTab] = useState<'overview' | 'financials' | 'variations' | 'tasks' | 'expenses' | 'billing'>('overview');
    const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

    const tabs = [
        { key: 'overview', label: 'Overview & Status' },
        { key: 'financials', label: 'Financial Statement' },
        { key: 'variations', label: 'Variations & Budgets' },
        { key: 'tasks', label: `Tasks (${project.tasks.length})` },
        { key: 'expenses', label: `Expenses (${project.expense_allocations.length})` },
        { key: 'billing', label: `Billing & Receipts (${project.receipts.length})` },
    ] as const;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap justify-between items-center gap-4">
                    <div>
                        <div className="flex items-center space-x-3">
                            <span className="font-mono text-sm px-2.5 py-1 rounded bg-[#DF0A14]/10 text-[#DF0A14] border border-[#DF0A14]/20 font-bold">
                                {project.project_code}
                            </span>
                            <h1 className="text-xl font-extrabold text-[#161616]">{project.title}</h1>
                            <ProjectStatusBadge status={project.status} />
                        </div>
                        <p className="text-xs text-[#666666] mt-1">
                            Client: <span className="font-semibold text-[#161616]">{project.client?.name}</span> • Site: {project.site_address || 'Unspecified'}
                        </p>
                    </div>

                    <div className="flex items-center space-x-2">
                        <Link
                            href={route('expenses.create')}
                            className="bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs font-bold px-3 py-2 rounded-xl shadow-sm transition"
                        >
                            + Allocate Expense
                        </Link>
                        <Link
                            href={route('attendance.index', { project_id: project.id })}
                            className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs font-bold px-3 py-2 rounded-xl shadow-md shadow-[#DF0A14]/20 transition"
                        >
                            Log Attendance
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Project 360° - ${project.project_code}`} />

            {/* Quick Financial Summary Strip */}
            <ProjectSummaryCards project={project} />

            {/* 360° Navigation Tabs */}
            <div className="border-b border-[#D1D1D1] mb-6 overflow-x-auto scrollbar-none flex space-x-1 sm:space-x-2 pb-1">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`whitespace-nowrap px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all duration-200 ${
                            activeTab === tab.key
                                ? 'bg-[#DF0A14] text-[#FFFFFF] shadow-sm shadow-[#DF0A14]/25'
                                : 'text-[#666666] hover:text-[#161616] hover:bg-[#F0F0F0]'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Views */}
            {activeTab === 'overview' && <OverviewTab project={project} />}
            {activeTab === 'financials' && <FinancialsTab project={project} />}
            {activeTab === 'variations' && <VariationsBudgetsTab project={project} categories={categories} />}
            {activeTab === 'tasks' && (
                <TasksMilestonesTab
                    project={project}
                    onOpenCreateModal={() => setIsCreateTaskModalOpen(true)}
                    onOpenEditModal={(t) => setEditingTask(t)}
                />
            )}
            {activeTab === 'expenses' && <ExpensesTab project={project} />}
            {activeTab === 'billing' && <BillingReceiptsTab project={project} />}

            {/* Modals */}
            <CreateTaskModal
                projectId={project.id}
                isOpen={isCreateTaskModalOpen}
                onClose={() => setIsCreateTaskModalOpen(false)}
                staffUsers={staffUsers}
            />

            <EditTaskModal
                projectId={project.id}
                task={editingTask}
                onClose={() => setEditingTask(null)}
                staffUsers={staffUsers}
            />
        </AuthenticatedLayout>
    );
}
