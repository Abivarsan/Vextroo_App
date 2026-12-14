import CreateTaskModal from '@/Features/Projects/Components/Modals/CreateTaskModal';
import EditTaskModal from '@/Features/Projects/Components/Modals/EditTaskModal';
import {
    PROJECT_TABS,
    ProjectTabId,
    resolveProjectTab,
} from '@/Features/Projects/Components/projectTabs.config';
import ProjectStatusBadge from '@/Features/Projects/Components/ProjectStatusBadge';
import ProjectSummaryCards from '@/Features/Projects/Components/ProjectSummaryCards';
import BillingReceiptsTab from '@/Features/Projects/Components/Tabs/BillingReceiptsTab';
import ExpensesTab from '@/Features/Projects/Components/Tabs/ExpensesTab';
import FinancialsTab from '@/Features/Projects/Components/Tabs/FinancialsTab';
import OverviewTab from '@/Features/Projects/Components/Tabs/OverviewTab';
import TasksMilestonesTab from '@/Features/Projects/Components/Tabs/TasksMilestonesTab';
import VariationsBudgetsTab from '@/Features/Projects/Components/Tabs/VariationsBudgetsTab';
import WagesAttendanceTab from '@/Features/Projects/Components/Tabs/WagesAttendanceTab';
import { ProjectShowProps, TaskItem } from '@/Features/Projects/Types/project.types';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Building2,
    CalendarCheck,
    MapPin,
    Pencil,
    Plus,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type { TaskItem } from '@/Features/Projects/Types/project.types';

function readTabFromUrl(): ProjectTabId {
    if (typeof window === 'undefined') {
        return 'overview';
    }
    const params = new URLSearchParams(window.location.search);
    return resolveProjectTab(params.get('tab'));
}

export default function Show({ project, staffUsers = [] }: ProjectShowProps) {
    const [activeTab, setActiveTab] = useState<ProjectTabId>(() => readTabFromUrl());
    const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
    const tabRefs = useRef<Record<ProjectTabId, HTMLButtonElement | null>>({
        overview: null,
        expenses: null,
        workforce: null,
        tasks: null,
        billing: null,
    });

    // Sync active tab if browser Back/Forward changes URL query param
    useEffect(() => {
        const handlePopState = () => {
            setActiveTab(readTabFromUrl());
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    // Close project-scoped modals and re-read tab when switching between different projects
    useEffect(() => {
        setIsCreateTaskModalOpen(false);
        setEditingTask(null);
        setActiveTab(readTabFromUrl());
    }, [project.id]);

    const selectTab = useCallback((nextTab: ProjectTabId) => {
        setActiveTab(nextTab);

        if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            if (nextTab === 'overview') {
                url.searchParams.delete('tab');
            } else {
                url.searchParams.set('tab', nextTab);
            }
            window.history.replaceState(window.history.state, '', url.toString());
        }
    }, []);

    const handleTabKeyDown = (
        e: React.KeyboardEvent<HTMLButtonElement>,
        currentIndex: number
    ) => {
        let nextIndex: number | null = null;
        if (e.key === 'ArrowRight') {
            nextIndex = (currentIndex + 1) % PROJECT_TABS.length;
        } else if (e.key === 'ArrowLeft') {
            nextIndex = (currentIndex - 1 + PROJECT_TABS.length) % PROJECT_TABS.length;
        } else if (e.key === 'Home') {
            nextIndex = 0;
        } else if (e.key === 'End') {
            nextIndex = PROJECT_TABS.length - 1;
        }

        if (nextIndex !== null) {
            e.preventDefault();
            const targetTab = PROJECT_TABS[nextIndex].id;
            selectTab(targetTab);
            tabRefs.current[targetTab]?.focus();
        }
    };

    const handleEditProjectJump = () => {
        selectTab('overview');
        requestAnimationFrame(() => {
            const el = document.getElementById('project-overview-edit');
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                const firstInput = el.querySelector<HTMLElement>('select, input, textarea');
                firstInput?.focus({ preventScroll: true });
            }
        });
    };

    const workersCount = project.worker_wages_summary?.length ?? 0;

    const tabCounts: Record<ProjectTabId, number | null> = useMemo(
        () => ({
            overview: null,
            expenses: project.expense_allocations.length,
            workforce: workersCount,
            tasks: project.tasks.length,
            billing: project.invoices.length + project.receipts.length,
        }),
        [
            project.expense_allocations.length,
            workersCount,
            project.tasks.length,
            project.invoices.length,
            project.receipts.length,
        ]
    );

    return (
        <AuthenticatedLayout
            header={
                /* A. Project Header & C. Contextual Project Actions */
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                href={route('projects.index')}
                                className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] p-1.5 rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] text-[#666666] hover:text-[#161616] hover:bg-[#F5F5F5] transition shrink-0"
                                aria-label="Back to Projects Directory"
                                title="Back to Projects Directory"
                            >
                                <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                            </Link>
                            <span className="font-mono text-xs sm:text-sm px-2.5 py-1 rounded-lg bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] font-bold shrink-0">
                                {project.project_code}
                            </span>
                            <ProjectStatusBadge status={project.status} />
                            {project.category && (
                                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F8F8F8] text-[#555555] border border-[#E5E5E5]">
                                    {project.category}
                                </span>
                            )}
                        </div>

                        <h1 className="text-lg sm:text-2xl font-extrabold text-[#161616] leading-snug break-words">
                            {project.title}
                        </h1>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#666666]">
                            <span className="inline-flex items-center gap-1.5 min-w-0">
                                <Building2 aria-hidden="true" className="w-3.5 h-3.5 text-[#888888] shrink-0" />
                                <span>
                                    Client:{' '}
                                    <strong className="font-semibold text-[#161616]">
                                        {project.client?.name || 'Unspecified'}
                                    </strong>
                                </span>
                            </span>
                            <span className="inline-flex items-start gap-1.5 min-w-0 break-words">
                                <MapPin aria-hidden="true" className="w-3.5 h-3.5 text-[#888888] shrink-0 mt-0.5" />
                                <span className="break-words">
                                    {project.site_address || 'Site address unspecified'}
                                </span>
                            </span>
                        </div>
                    </div>

                    {/* Contextual Project Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={handleEditProjectJump}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs transition active:scale-95"
                        >
                            <Pencil aria-hidden="true" className="w-3.5 h-3.5 text-[#666666]" />
                            <span>Edit Project</span>
                        </button>
                        <Link
                            href={route('expenses.create', { project_id: project.id })}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs transition active:scale-95"
                        >
                            <Plus aria-hidden="true" className="w-3.5 h-3.5 text-[#161616]" />
                            <span>Log Expense</span>
                        </Link>
                        <Link
                            href={route('attendance.index', { project_id: project.id })}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs font-bold px-3.5 py-2 rounded-xl shadow-md shadow-[#DF0A14]/20 transition active:scale-95"
                        >
                            <CalendarCheck aria-hidden="true" className="w-3.5 h-3.5" />
                            <span>Mark Attendance</span>
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Project 360° - ${project.project_code}`} />

            {/* B. Preserved Project Summary Cards */}
            <ProjectSummaryCards project={project} />

            {/* D. Five Primary Navigation Tabs */}
            <div
                role="tablist"
                aria-label="Project sections"
                className="border-b border-[#D1D1D1] mb-6 overflow-x-auto scrollbar-none flex items-center gap-1.5 sm:gap-2 pb-2.5"
            >
                {PROJECT_TABS.map((tab, index) => {
                    const Icon = tab.icon;
                    const isSelected = activeTab === tab.id;
                    const count = tabCounts[tab.id];

                    return (
                        <button
                            key={tab.id}
                            ref={(el) => {
                                tabRefs.current[tab.id] = el;
                            }}
                            id={`project-tab-${tab.id}`}
                            role="tab"
                            type="button"
                            aria-selected={isSelected}
                            aria-controls={`project-tabpanel-${tab.id}`}
                            tabIndex={isSelected ? 0 : -1}
                            onClick={() => selectTab(tab.id)}
                            onKeyDown={(e) => handleTabKeyDown(e, index)}
                            className={`inline-flex items-center gap-2 whitespace-nowrap min-h-[44px] sm:min-h-[40px] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF0A14] ${
                                isSelected
                                    ? 'bg-[#161616] text-[#FFFFFF] shadow-sm'
                                    : 'bg-[#FFFFFF] border border-[#D1D1D1] text-[#555555] hover:text-[#161616] hover:bg-[#F5F5F5]'
                            }`}
                        >
                            <Icon aria-hidden="true" className="w-4 h-4 shrink-0" />
                            <span>{tab.label}</span>
                            {count !== null && (
                                <span
                                    className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${
                                        isSelected
                                            ? 'bg-[#FFFFFF]/15 text-[#FFFFFF]'
                                            : 'bg-[#F0F0F0] text-[#555555]'
                                    }`}
                                >
                                    {count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* E. Active Tab Content */}
            <div
                key={`${project.id}-${activeTab}`}
                id={`project-tabpanel-${activeTab}`}
                role="tabpanel"
                aria-labelledby={`project-tab-${activeTab}`}
            >
                {activeTab === 'overview' && (
                    <div className="space-y-6 animate-fade-in">
                        <OverviewTab key={project.id} project={project} />
                        <FinancialsTab project={project} />
                        <VariationsBudgetsTab key={project.id} project={project} />
                    </div>
                )}

                {activeTab === 'expenses' && <ExpensesTab key={project.id} project={project} />}

                {activeTab === 'workforce' && (
                    <WagesAttendanceTab key={project.id} project={project} />
                )}

                {activeTab === 'tasks' && (
                    <TasksMilestonesTab
                        key={project.id}
                        project={project}
                        onOpenCreateModal={() => setIsCreateTaskModalOpen(true)}
                        onOpenEditModal={(t) => setEditingTask(t)}
                    />
                )}

                {activeTab === 'billing' && (
                    <BillingReceiptsTab key={project.id} project={project} />
                )}
            </div>

            {/* Modals */}
            <CreateTaskModal
                key={`create-task-${project.id}`}
                projectId={project.id}
                isOpen={isCreateTaskModalOpen}
                staffUsers={staffUsers}
                onClose={() => setIsCreateTaskModalOpen(false)}
            />

            <EditTaskModal
                key={`edit-task-${project.id}-${editingTask?.id ?? 'none'}`}
                projectId={project.id}
                task={editingTask}
                staffUsers={staffUsers}
                onClose={() => setEditingTask(null)}
            />
        </AuthenticatedLayout>
    );
}
