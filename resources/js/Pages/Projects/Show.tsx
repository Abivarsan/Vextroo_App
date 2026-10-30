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
import WagesAttendanceTab from '@/Features/Projects/Components/Tabs/WagesAttendanceTab';
import BillingReceiptsTab from '@/Features/Projects/Components/Tabs/BillingReceiptsTab';
import CreateTaskModal from '@/Features/Projects/Components/Modals/CreateTaskModal';
import EditTaskModal from '@/Features/Projects/Components/Modals/EditTaskModal';
import { ArrowLeft, Plus, CalendarCheck } from 'lucide-react';

export type { TaskItem } from '@/Features/Projects/Types/project.types';

export default function Show({ project, categories, staffUsers = [] }: ProjectShowProps) {
    const [activeTab, setActiveTab] = useState<'summary' | 'expenses' | 'wages' | 'tasks_billing'>('summary');
    const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

    const workersCount = project.worker_wages_summary?.length ?? 0;

    const tabs = [
        { key: 'summary', label: 'Summary & Financials' },
        { key: 'expenses', label: `Expenses (${project.expense_allocations.length})` },
        { key: 'wages', label: `Wages & Attendance (${workersCount})` },
        { key: 'tasks_billing', label: `Tasks & Client Billing (${project.tasks.length + project.receipts.length})` },
    ] as const;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap justify-between items-center gap-4">
                    <div>
                        <div className="flex items-center space-x-3">
                            <Link
                                href={route('projects.index')}
                                className="inline-flex items-center justify-center p-1.5 rounded-lg border border-[#D1D1D1] bg-[#FFFFFF] text-[#666666] hover:text-[#161616] hover:bg-[#F5F5F5] transition"
                                title="Back to Projects Directory"
                            >
                                <ArrowLeft className="w-4 h-4" />
                            </Link>
                            <span className="font-mono text-sm px-2.5 py-1 rounded bg-[#DF0A14]/10 text-[#DF0A14] border border-[#DF0A14]/20 font-bold">
                                {project.project_code}
                            </span>
                            <h1 className="text-xl font-extrabold text-[#161616]">{project.title}</h1>
                            <ProjectStatusBadge status={project.status} />
                        </div>
                        <p className="text-xs text-[#666666] mt-1.5">
                            Client: <span className="font-semibold text-[#161616]">{project.client?.name}</span> • Site: {project.site_address || 'Unspecified'}
                        </p>
                    </div>

                    <div className="flex items-center space-x-2">
                        <Link
                            href={route('expenses.create', { project_id: project.id })}
                            className="inline-flex items-center gap-1.5 bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs font-bold px-3.5 py-2 rounded-xl shadow-sm transition active:scale-95"
                        >
                            <Plus className="w-3.5 h-3.5 text-[#DF0A14]" />
                            <span>Log Expense</span>
                        </Link>
                        <Link
                            href={route('attendance.index', { project_id: project.id })}
                            className="inline-flex items-center gap-1.5 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs font-bold px-3.5 py-2 rounded-xl shadow-md shadow-[#DF0A14]/20 transition active:scale-95"
                        >
                            <CalendarCheck className="w-3.5 h-3.5" />
                            <span>Mark Attendance</span>
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Project 360° - ${project.project_code}`} />

            {/* Quick Financial Summary Strip */}
            <ProjectSummaryCards project={project} />

            {/* Streamlined 4-Tab 360° Navigation */}
            <div className="border-b border-[#D1D1D1] mb-6 overflow-x-auto scrollbar-none flex space-x-1.5 sm:space-x-2 pb-2">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`whitespace-nowrap px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all duration-200 ${
                            activeTab === tab.key
                                ? 'bg-[#DF0A14] text-[#FFFFFF] shadow-sm shadow-[#DF0A14]/25'
                                : 'bg-[#FFFFFF] border border-[#D1D1D1] text-[#555555] hover:text-[#161616] hover:bg-[#F5F5F5]'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab 1: Unified Summary, Financials & Variations */}
            {activeTab === 'summary' && (
                <div className="space-y-8 animate-fade-in">
                    <OverviewTab project={project} />
                    <FinancialsTab project={project} />
                    <VariationsBudgetsTab project={project} categories={categories} />
                </div>
            )}

            {/* Tab 2: Direct Project Expenses */}
            {activeTab === 'expenses' && <ExpensesTab project={project} />}

            {/* Tab 3: Site Workforce, Wages & Attendance */}
            {activeTab === 'wages' && <WagesAttendanceTab project={project} />}

            {/* Tab 4: Tasks, Milestones & Client Billing */}
            {activeTab === 'tasks_billing' && (
                <div className="space-y-8 animate-fade-in">
                    <TasksMilestonesTab
                        project={project}
                        onOpenCreateModal={() => setIsCreateTaskModalOpen(true)}
                        onOpenEditModal={(t) => setEditingTask(t)}
                    />
                    <BillingReceiptsTab project={project} />
                </div>
            )}

            {/* Modals */}
            <CreateTaskModal
                projectId={project.id}
                isOpen={isCreateTaskModalOpen}
                staffUsers={staffUsers}
                onClose={() => setIsCreateTaskModalOpen(false)}
            />

            <EditTaskModal
                projectId={project.id}
                task={editingTask}
                staffUsers={staffUsers}
                onClose={() => setEditingTask(null)}
            />
        </AuthenticatedLayout>
    );
}
