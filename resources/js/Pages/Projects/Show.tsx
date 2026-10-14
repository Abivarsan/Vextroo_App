import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

export interface TaskItem {
    id: number;
    name: string;
    description?: string;
    due_date?: string;
    status: 'Pending' | 'In Progress' | 'Completed';
    progress_percent: number;
    assignee?: string;
    is_overdue: boolean;
    days_overdue: number;
    completed_at?: string;
    completed_by_name?: string;
}

interface Props {
    project: {
        id: number;
        project_code: string;
        title: string;
        category?: string;
        site_address?: string;
        planned_start_date?: string;
        planned_end_date?: string;
        actual_start_date?: string;
        actual_end_date?: string;
        contract_amount: number;
        revised_contract_value: number;
        non_labour_incurred_cost: number;
        earned_labour_cost: number;
        direct_cost: number;
        indicative_profit: number;
        margin_percent: number | null;
        total_receipts: number;
        contract_balance: number;
        status: string;
        priority: string;
        progress_percent: number;
        internal_contact?: string;
        description?: string;
        closure_notes?: string;
        client: { id: number; name: string; phone?: string; email?: string } | null;
        budgets: Array<{ id: number; category_id: number; budget_amount: number; category: { name: string } }>;
        variations: Array<{ id: number; variation_code: string; description: string; variation_amount: number; state: string; decision_date?: string }>;
        tasks: TaskItem[];
        expense_allocations: Array<{ id: number; description?: string; line_total: number; category: { name: string }; expense: { id: number; expense_code: string; state: string; expense_date: string; vendor?: { name: string } } }>;
        invoices: Array<{ id: number; invoice_number: string; issue_date: string; amount: number; status: string }>;
        receipts: Array<{ id: number; receipt_date: string; amount: number; method: string; reference?: string; state: string }>;
    };
    categories: Array<{ id: number; name: string }>;
    staffUsers?: Array<{ id: number; name: string }>;
}

export default function Show({ project, categories, staffUsers = [] }: Props) {
    const [activeTab, setActiveTab] = useState<'overview' | 'financials' | 'variations' | 'tasks' | 'expenses' | 'billing'>('overview');

    // Forms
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

    const variationForm = useForm({
        description: '',
        variation_amount: '',
        state: 'Draft',
        decision_date: new Date().toISOString().split('T')[0],
    });

    const budgetForm = useForm({
        category_id: categories[0]?.id ? String(categories[0].id) : '',
        budget_amount: '',
    });

    const [taskFilter, setTaskFilter] = useState<'all' | 'incomplete' | 'overdue' | 'completed'>('all');
    const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

    const createTaskForm = useForm({
        name: '',
        description: '',
        due_date: '',
        assignee: '',
        status: 'Pending',
        progress_percent: 0,
    });

    const editTaskForm = useForm({
        name: '',
        description: '',
        due_date: '',
        assignee: '',
        status: 'Pending',
        progress_percent: 0,
    });

    const formatCurrency = (val: number) => {
        return 'LKR ' + Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const handleUpdateStatus = (e: React.FormEvent) => {
        e.preventDefault();
        statusForm.put(route('projects.update', project.id));
    };

    const handleAddVariation = (e: React.FormEvent) => {
        e.preventDefault();
        variationForm.post(route('projects.variations.store', project.id), {
            onSuccess: () => variationForm.reset(),
        });
    };

    const handleAddBudget = (e: React.FormEvent) => {
        e.preventDefault();
        budgetForm.post(route('projects.budgets.store', project.id), {
            onSuccess: () => budgetForm.reset('budget_amount'),
        });
    };

    const openEditTaskModal = (task: TaskItem) => {
        setEditingTask(task);
        editTaskForm.setData({
            name: task.name,
            description: task.description || '',
            due_date: task.due_date || '',
            assignee: task.assignee || '',
            status: task.status,
            progress_percent: task.progress_percent,
        });
    };

    const handleCreateTask = (e: React.FormEvent) => {
        e.preventDefault();
        createTaskForm.post(route('projects.tasks.store', project.id), {
            onSuccess: () => {
                createTaskForm.reset();
                setIsCreateTaskModalOpen(false);
            },
        });
    };

    const handleUpdateTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingTask) return;
        editTaskForm.put(route('projects.tasks.update', [project.id, editingTask.id]), {
            onSuccess: () => {
                setEditingTask(null);
            },
        });
    };

    const handleToggleTaskComplete = (task: TaskItem) => {
        const isCompleted = task.status === 'Completed';
        router.put(route('projects.tasks.update', [project.id, task.id]), {
            status: isCompleted ? 'In Progress' : 'Completed',
            progress_percent: isCompleted ? 50 : 100,
        }, {
            preserveScroll: true,
        });
    };

    const handleDeleteTask = (task: TaskItem) => {
        if (confirm(`Are you sure you want to delete task "${task.name}"?`)) {
            router.delete(route('projects.tasks.destroy', [project.id, task.id]), {
                preserveScroll: true,
            });
        }
    };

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

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap justify-between items-center gap-4">
                    <div>
                        <div className="flex items-center space-x-3">
                            <span className="font-mono text-sm px-2.5 py-1 rounded bg-blue-100 text-blue-800 font-bold">
                                {project.project_code}
                            </span>
                            <h1 className="text-xl font-extrabold text-slate-900">{project.title}</h1>
                            <span className="text-xs px-2.5 py-0.5 rounded-full border font-semibold bg-emerald-50 text-emerald-700 border-emerald-200">
                                {project.status}
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Client: <span className="font-semibold text-slate-700">{project.client?.name}</span> • Site: {project.site_address || 'Unspecified'}</p>
                    </div>

                    <div className="flex items-center space-x-2">
                        <Link
                            href={route('expenses.create')}
                            className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-3 py-2 rounded-lg shadow-sm"
                        >
                            + Allocate Expense
                        </Link>
                        <Link
                            href={route('attendance.index', { project_id: project.id })}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-2 rounded-lg shadow-sm"
                        >
                            Log Attendance
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Project 360° - ${project.project_code}`} />

            {/* Quick Financial Summary Strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6 bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
                <div>
                    <div className="text-xs text-slate-400 font-bold uppercase">Revised Contract (RCV)</div>
                    <div className="text-sm font-extrabold text-blue-700 mt-1">{formatCurrency(project.revised_contract_value)}</div>
                </div>
                <div>
                    <div className="text-xs text-slate-400 font-bold uppercase">Materials / Non-Labour</div>
                    <div className="text-sm font-bold text-slate-800 mt-1">{formatCurrency(project.non_labour_incurred_cost)}</div>
                </div>
                <div>
                    <div className="text-xs text-slate-400 font-bold uppercase">Labour Wages</div>
                    <div className="text-sm font-bold text-slate-800 mt-1">{formatCurrency(project.earned_labour_cost)}</div>
                </div>
                <div>
                    <div className="text-xs text-slate-400 font-bold uppercase">Direct Cost</div>
                    <div className="text-sm font-extrabold text-slate-900 mt-1">{formatCurrency(project.direct_cost)}</div>
                </div>
                <div>
                    <div className="text-xs text-slate-400 font-bold uppercase">Gross Profit</div>
                    <div className="text-sm font-extrabold text-emerald-600 mt-1">{formatCurrency(project.indicative_profit)}</div>
                </div>
                <div>
                    <div className="text-xs text-slate-400 font-bold uppercase">Client Balance Due</div>
                    <div className="text-sm font-extrabold text-amber-700 mt-1">{formatCurrency(project.contract_balance)}</div>
                </div>
            </div>

            {/* 360° Navigation Tabs */}
            <div className="border-b border-slate-200 mb-6 flex space-x-2">
                {[
                    { key: 'overview', label: 'Overview & Status' },
                    { key: 'financials', label: 'Financial Statement' },
                    { key: 'variations', label: 'Variations & Budgets' },
                    { key: 'tasks', label: `Tasks (${project.tasks.length})` },
                    { key: 'expenses', label: `Expenses (${project.expense_allocations.length})` },
                    { key: 'billing', label: `Client Billing & Receipts (${project.receipts.length})` },
                ].map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key as any)}
                        className={`pb-3 px-4 text-sm font-bold border-b-2 transition-colors ${
                            activeTab === tab.key
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab 1: Overview & Progress */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                        <h2 className="text-base font-bold text-slate-800 mb-4">Project Parameters & Progress</h2>
                        <form onSubmit={handleUpdateStatus} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Status</label>
                                    <select
                                        value={statusForm.data.status}
                                        onChange={(e) => statusForm.setData('status', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm font-bold focus:ring-blue-500 focus:border-blue-500"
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
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Completion Progress ({statusForm.data.progress_percent}%)</label>
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={statusForm.data.progress_percent}
                                        onChange={(e) => statusForm.setData('progress_percent', parseInt(e.target.value))}
                                        className="w-full mt-2"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Planned Start</label>
                                    <input
                                        type="date"
                                        value={statusForm.data.planned_start_date}
                                        onChange={(e) => statusForm.setData('planned_start_date', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Planned Completion</label>
                                    <input
                                        type="date"
                                        value={statusForm.data.planned_end_date}
                                        onChange={(e) => statusForm.setData('planned_end_date', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Site Supervisor / Contact</label>
                                    <input
                                        type="text"
                                        value={statusForm.data.internal_contact}
                                        onChange={(e) => statusForm.setData('internal_contact', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Site Address</label>
                                    <input
                                        type="text"
                                        value={statusForm.data.site_address}
                                        onChange={(e) => statusForm.setData('site_address', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Project Description</label>
                                    <textarea
                                        rows={3}
                                        value={statusForm.data.description}
                                        onChange={(e) => statusForm.setData('description', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm"
                                    ></textarea>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={statusForm.processing}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-sm"
                            >
                                Save Changes
                            </button>
                        </form>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
                        <div>
                            <h3 className="text-sm font-bold uppercase text-slate-500 mb-3">Client Contact</h3>
                            <div className="text-base font-bold text-slate-900">{project.client?.name}</div>
                            <div className="text-sm text-slate-600 mt-1">Phone: {project.client?.phone || '—'}</div>
                            <div className="text-sm text-slate-600">Email: {project.client?.email || '—'}</div>
                        </div>

                        <div className="pt-4 border-t border-slate-200">
                            <h3 className="text-sm font-bold uppercase text-slate-500 mb-3">Priority</h3>
                            <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-300">
                                {project.priority} Priority
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* Tab 2: Financial Statement */}
            {activeTab === 'financials' && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm max-w-4xl">
                    <h2 className="text-base font-bold text-slate-800 mb-4">Project Financial Statement (Formula Definition)</h2>
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <tbody className="divide-y divide-slate-100">
                            <tr>
                                <td className="py-3 text-slate-600 font-medium">Original Approved Contract Amount</td>
                                <td className="py-3 text-right font-bold text-slate-900">{formatCurrency(project.contract_amount)}</td>
                            </tr>
                            <tr>
                                <td className="py-3 text-slate-600">Approved Variations (Change Orders)</td>
                                <td className="py-3 text-right font-medium text-blue-600">
                                    + {formatCurrency(project.variations.filter(v => v.state === 'Approved').reduce((acc, v) => acc + Number(v.variation_amount), 0))}
                                </td>
                            </tr>
                            <tr className="bg-blue-50 font-bold">
                                <td className="py-3 px-3 text-blue-900">Revised Contract Value (RCV)</td>
                                <td className="py-3 px-3 text-right text-blue-900">{formatCurrency(project.revised_contract_value)}</td>
                            </tr>
                            <tr>
                                <td className="py-3 text-slate-600 pl-4">• Posted Non-Labour Direct Expenses (Materials/Equipment)</td>
                                <td className="py-3 text-right text-slate-800">{formatCurrency(project.non_labour_incurred_cost)}</td>
                            </tr>
                            <tr>
                                <td className="py-3 text-slate-600 pl-4">• Earned Internal Labour Wages (Recognized Work Logs)</td>
                                <td className="py-3 text-right text-slate-800">{formatCurrency(project.earned_labour_cost)}</td>
                            </tr>
                            <tr className="bg-slate-100 font-bold">
                                <td className="py-3 px-3 text-slate-900">Total Project Direct Cost (Incurred)</td>
                                <td className="py-3 px-3 text-right text-slate-900">{formatCurrency(project.direct_cost)}</td>
                            </tr>
                            <tr className="bg-emerald-50 font-bold text-base">
                                <td className="py-3 px-3 text-emerald-900">Indicative Gross Profit (RCV - Direct Cost)</td>
                                <td className="py-3 px-3 text-right text-emerald-900">{formatCurrency(project.indicative_profit)}</td>
                            </tr>
                            <tr>
                                <td className="py-3 text-slate-600 font-medium">Indicative Gross Margin %</td>
                                <td className="py-3 text-right font-bold text-emerald-700">
                                    {project.margin_percent !== null ? `${project.margin_percent}%` : 'N/A'}
                                </td>
                            </tr>
                            <tr className="border-t-2 border-slate-300">
                                <td className="py-3 text-slate-600 font-medium">Cash Received from Client (Confirmed Receipts)</td>
                                <td className="py-3 text-right font-bold text-blue-700">{formatCurrency(project.total_receipts)}</td>
                            </tr>
                            <tr className="bg-amber-50 font-bold">
                                <td className="py-3 px-3 text-amber-900">Client Contract Balance Remaining Due</td>
                                <td className="py-3 px-3 text-right text-amber-900">{formatCurrency(project.contract_balance)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            )}

            {/* Tab 3: Variations & Category Budgets */}
            {activeTab === 'variations' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Variations */}
                    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                        <h2 className="text-base font-bold text-slate-800 mb-4">Change Orders & Variations</h2>
                        <div className="space-y-3 mb-6">
                            {project.variations.map((v) => (
                                <div key={v.id} className="p-3 rounded-lg border border-slate-200 flex justify-between items-center">
                                    <div>
                                        <div className="text-xs font-mono font-bold text-blue-600">{v.variation_code}</div>
                                        <div className="text-sm font-semibold text-slate-800">{v.description}</div>
                                        <div className="text-xs text-slate-400">{v.decision_date}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm font-bold text-slate-900">{formatCurrency(v.variation_amount)}</div>
                                        <span className={`text-xs px-2 py-0.5 rounded font-bold ${
                                            v.state === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                                            v.state === 'Rejected' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'
                                        }`}>
                                            {v.state}
                                        </span>
                                    </div>
                                </div>
                            ))}
                            {project.variations.length === 0 && (
                                <p className="text-sm text-slate-400">No variation orders recorded.</p>
                            )}
                        </div>

                        {/* Add Variation Form */}
                        <form onSubmit={handleAddVariation} className="border-t border-slate-200 pt-4 space-y-3">
                            <h3 className="text-xs font-bold uppercase text-slate-500">Record New Variation</h3>
                            <input
                                type="text"
                                placeholder="Description of variation / scope change"
                                value={variationForm.data.description}
                                onChange={(e) => variationForm.setData('description', e.target.value)}
                                className="w-full rounded-lg border-slate-300 text-sm"
                                required
                            />
                            <div className="grid grid-cols-2 gap-3">
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="Amount (LKR)"
                                    value={variationForm.data.variation_amount}
                                    onChange={(e) => variationForm.setData('variation_amount', e.target.value)}
                                    className="w-full rounded-lg border-slate-300 text-sm font-semibold"
                                    required
                                />
                                <select
                                    value={variationForm.data.state}
                                    onChange={(e) => variationForm.setData('state', e.target.value)}
                                    className="w-full rounded-lg border-slate-300 text-sm font-bold"
                                >
                                    <option value="Draft">Draft</option>
                                    <option value="Approved">Approved</option>
                                    <option value="Rejected">Rejected</option>
                                </select>
                            </div>
                            <button
                                type="submit"
                                disabled={variationForm.processing}
                                className="w-full bg-slate-800 hover:bg-slate-900 text-white py-2 rounded-lg text-xs font-bold"
                            >
                                Record Variation Order
                            </button>
                        </form>
                    </div>

                    {/* Category Budgets */}
                    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                        <h2 className="text-base font-bold text-slate-800 mb-4">Category Budgets</h2>
                        <div className="space-y-3 mb-6">
                            {project.budgets.map((b) => (
                                <div key={b.id} className="p-3 rounded-lg border border-slate-200 flex justify-between items-center">
                                    <div className="font-semibold text-slate-800 text-sm">{b.category?.name}</div>
                                    <div className="font-bold text-slate-900 text-sm">{formatCurrency(b.budget_amount)}</div>
                                </div>
                            ))}
                            {project.budgets.length === 0 && (
                                <p className="text-sm text-slate-400">No category budgets defined.</p>
                            )}
                        </div>

                        {/* Set Budget Form */}
                        <form onSubmit={handleAddBudget} className="border-t border-slate-200 pt-4 space-y-3">
                            <h3 className="text-xs font-bold uppercase text-slate-500">Set Category Budget</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <select
                                    value={budgetForm.data.category_id}
                                    onChange={(e) => budgetForm.setData('category_id', e.target.value)}
                                    className="w-full rounded-lg border-slate-300 text-sm"
                                    required
                                >
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="Budget Amount (LKR)"
                                    value={budgetForm.data.budget_amount}
                                    onChange={(e) => budgetForm.setData('budget_amount', e.target.value)}
                                    className="w-full rounded-lg border-slate-300 text-sm font-semibold"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={budgetForm.processing}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-xs font-bold"
                            >
                                Save Budget
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Tab 4: Tasks & Milestones */}
            {activeTab === 'tasks' && (
                <div className="space-y-6">
                    {/* KPI Metric Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                            <span className="text-xs uppercase tracking-wider font-semibold text-slate-500">Total Milestones</span>
                            <div className="text-2xl font-black text-slate-800 mt-1">{totalTasksCount}</div>
                            <span className="text-xs text-slate-400 mt-0.5 block">Configured for project</span>
                        </div>
                        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                            <span className="text-xs uppercase tracking-wider font-semibold text-slate-500">Incomplete Work</span>
                            <div className="text-2xl font-black text-amber-600 mt-1">{incompleteTasksCount}</div>
                            <span className="text-xs text-slate-400 mt-0.5 block">Pending & in progress</span>
                        </div>
                        <div className={`border rounded-xl p-4 shadow-sm ${overdueTasksCount > 0 ? 'bg-rose-50 border-rose-300' : 'bg-white border-slate-200'}`}>
                            <div className="flex items-center justify-between">
                                <span className={`text-xs uppercase tracking-wider font-semibold ${overdueTasksCount > 0 ? 'text-rose-700 font-bold' : 'text-slate-500'}`}>
                                    Overdue Tasks
                                </span>
                                {overdueTasksCount > 0 && (
                                    <span className="relative flex h-2.5 w-2.5">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600"></span>
                                    </span>
                                )}
                            </div>
                            <div className={`text-2xl font-black mt-1 ${overdueTasksCount > 0 ? 'text-rose-700' : 'text-slate-800'}`}>
                                {overdueTasksCount}
                            </div>
                            <span className={`text-xs mt-0.5 block ${overdueTasksCount > 0 ? 'text-rose-600 font-medium' : 'text-slate-400'}`}>
                                {overdueTasksCount > 0 ? 'Needs immediate attention' : 'All milestones on schedule'}
                            </span>
                        </div>
                        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                            <span className="text-xs uppercase tracking-wider font-semibold text-slate-500">Completed Work</span>
                            <div className="text-2xl font-black text-emerald-600 mt-1">{completedTasksCount}</div>
                            <span className="text-xs text-slate-400 mt-0.5 block">Verified & delivered</span>
                        </div>
                    </div>

                    {/* Action Bar & Filter Pills */}
                    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                            <div>
                                <h2 className="text-base font-bold text-slate-800">Tasks, Milestones & Deliverables</h2>
                                <p className="text-xs text-slate-500 mt-0.5">Track deliverables, progress percentages, assignees, and completion logs.</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsCreateTaskModalOpen(true)}
                                className="inline-flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold px-4 py-2.5 shadow-sm transition-colors"
                            >
                                <span>+</span>
                                <span>Add New Task</span>
                            </button>
                        </div>

                        {/* Filter Tabs */}
                        <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4 mb-6">
                            <button
                                type="button"
                                onClick={() => setTaskFilter('all')}
                                className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-colors ${
                                    taskFilter === 'all'
                                        ? 'bg-slate-900 text-white shadow-sm'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
                                        : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                                }`}
                            >
                                Incomplete ({incompleteTasksCount})
                            </button>
                            <button
                                type="button"
                                onClick={() => setTaskFilter('overdue')}
                                className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-colors ${
                                    taskFilter === 'overdue'
                                        ? 'bg-rose-600 text-white shadow-sm'
                                        : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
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
                                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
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
                                            ? 'bg-rose-50/40 border-rose-200 hover:border-rose-300'
                                            : t.status === 'Completed'
                                            ? 'bg-slate-50/60 border-slate-200 hover:border-slate-300'
                                            : 'bg-white border-slate-200 hover:border-slate-300'
                                    }`}
                                >
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                        {/* Left: Quick complete toggle + Task Info */}
                                        <div className="flex items-start space-x-3 flex-1 min-w-0">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleTaskComplete(t)}
                                                title={t.status === 'Completed' ? 'Mark incomplete' : 'Mark completed'}
                                                className={`mt-0.5 h-6 w-6 rounded-full flex items-center justify-center border text-xs font-bold transition-colors shrink-0 ${
                                                    t.status === 'Completed'
                                                        ? 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
                                                        : 'border-slate-300 hover:border-blue-500 text-transparent hover:text-blue-500'
                                                }`}
                                            >
                                                ✓
                                            </button>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className={`text-sm font-bold truncate ${t.status === 'Completed' ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                                                        {t.name}
                                                    </span>

                                                    {/* Overdue Badge */}
                                                    {t.is_overdue && (
                                                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-600 text-white inline-flex items-center space-x-1">
                                                            <span>⚠️ Overdue</span>
                                                            {t.days_overdue > 0 && <span>({t.days_overdue}d)</span>}
                                                        </span>
                                                    )}

                                                    {/* Status Badge */}
                                                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                                                        t.status === 'Completed'
                                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                            : t.status === 'In Progress'
                                                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                                                            : 'bg-amber-50 text-amber-700 border-amber-200'
                                                    }`}>
                                                        {t.status}
                                                    </span>
                                                </div>

                                                {/* Meta Info: Assignee & Due Date */}
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1">
                                                    <span>
                                                        Assignee: <span className="font-semibold text-slate-700">{t.assignee || 'Unassigned'}</span>
                                                    </span>
                                                    <span>•</span>
                                                    <span className={t.is_overdue ? 'font-bold text-rose-600' : ''}>
                                                        Due: {t.due_date || 'No due date'}
                                                    </span>
                                                </div>

                                                {/* Progress Notes / Description if present */}
                                                {t.description && (
                                                    <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100 whitespace-pre-line">
                                                        {t.description}
                                                    </p>
                                                )}

                                                {/* Completed Metadata (TSK-02) */}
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
                                            {/* Progress Bar & Percent */}
                                            <div className="w-36">
                                                <div className="flex justify-between text-[11px] font-bold mb-1">
                                                    <span className="text-slate-500">Progress</span>
                                                    <span className={t.progress_percent === 100 ? 'text-emerald-700' : 'text-slate-700'}>
                                                        {t.progress_percent}%
                                                    </span>
                                                </div>
                                                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                                                    <div
                                                        className={`h-2 rounded-full transition-all duration-300 ${
                                                            t.progress_percent === 100
                                                                ? 'bg-emerald-500'
                                                                : t.progress_percent > 0
                                                                ? 'bg-blue-600'
                                                                : 'bg-transparent'
                                                        }`}
                                                        style={{ width: `${t.progress_percent}%` }}
                                                    />
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex items-center space-x-1">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditTaskModal(t)}
                                                    className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg text-xs font-semibold"
                                                    title="Edit Task"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteTask(t)}
                                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-semibold"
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
                                <div className="py-12 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl">
                                    <p className="text-sm">No tasks matching the selected filter ({taskFilter}).</p>
                                    <button
                                        type="button"
                                        onClick={() => setIsCreateTaskModalOpen(true)}
                                        className="mt-3 text-xs font-bold text-blue-600 hover:underline"
                                    >
                                        + Add a new task now
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Tab 5: Expenses */}
            {activeTab === 'expenses' && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                    <h2 className="text-base font-bold text-slate-800 mb-4">Direct Project Expenses</h2>
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-slate-50 text-slate-400 uppercase text-xs">
                            <tr>
                                <th className="py-2 text-left">Code</th>
                                <th className="py-2 text-left">Date</th>
                                <th className="py-2 text-left">Vendor</th>
                                <th className="py-2 text-left">Category</th>
                                <th className="py-2 text-right">Line Total</th>
                                <th className="py-2 text-center">State</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {project.expense_allocations.map((a) => (
                                <tr key={a.id}>
                                    <td className="py-3 font-semibold text-blue-600">
                                        <Link href={route('expenses.show', a.expense.id)}>{a.expense.expense_code}</Link>
                                    </td>
                                    <td className="py-3 text-slate-600">{a.expense.expense_date}</td>
                                    <td className="py-3 text-slate-800">{a.expense.vendor?.name ?? '—'}</td>
                                    <td className="py-3 text-slate-600">{a.category?.name}</td>
                                    <td className="py-3 text-right font-bold text-slate-900">{formatCurrency(a.line_total)}</td>
                                    <td className="py-3 text-center">
                                        <span className={`text-xs px-2 py-0.5 rounded font-bold ${
                                            a.expense.state === 'Posted' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                                        }`}>
                                            {a.expense.state}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {project.expense_allocations.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="py-6 text-center text-slate-400">No expenses allocated to this project yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Tab 6: Billing & Receipts */}
            {activeTab === 'billing' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Invoices */}
                    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-base font-bold text-slate-800">Client Invoices / Requests</h2>
                            <Link href={route('finance.invoices')} className="text-xs text-blue-600 font-bold hover:underline">
                                + Issue Invoice
                            </Link>
                        </div>
                        <div className="space-y-3">
                            {project.invoices.map((inv) => (
                                <div key={inv.id} className="p-3 rounded-lg border border-slate-200 flex justify-between items-center">
                                    <div>
                                        <div className="font-mono font-bold text-blue-600 text-xs">{inv.invoice_number}</div>
                                        <div className="text-xs text-slate-500">Issued: {inv.issue_date}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-bold text-sm text-slate-900">{formatCurrency(inv.amount)}</div>
                                        <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold">{inv.status}</span>
                                    </div>
                                </div>
                            ))}
                            {project.invoices.length === 0 && (
                                <p className="text-sm text-slate-400">No invoices generated yet.</p>
                            )}
                        </div>
                    </div>

                    {/* Receipts */}
                    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-base font-bold text-slate-800">Client Cash Receipts</h2>
                            <Link href={route('finance.receipts')} className="text-xs text-blue-600 font-bold hover:underline">
                                + Record Receipt
                            </Link>
                        </div>
                        <div className="space-y-3">
                            {project.receipts.map((r) => (
                                <div key={r.id} className="p-3 rounded-lg border border-slate-200 flex justify-between items-center">
                                    <div>
                                        <div className="text-xs text-slate-500">{r.receipt_date} • {r.method}</div>
                                        <div className="text-xs font-semibold text-slate-700">Ref: {r.reference || '—'}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-bold text-sm text-emerald-600">{formatCurrency(r.amount)}</div>
                                        <span className="text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold">{r.state}</span>
                                    </div>
                                </div>
                            ))}
                            {project.receipts.length === 0 && (
                                <p className="text-sm text-slate-400">No cash receipts recorded yet.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
            {/* Create Task Modal */}
            {isCreateTaskModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 animate-in fade-in zoom-in-95 duration-150">
                        <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
                            <h3 className="text-base font-bold text-slate-800">Add Milestone / Task</h3>
                            <button
                                type="button"
                                onClick={() => setIsCreateTaskModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <form onSubmit={handleCreateTask} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                                    Task Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Foundation Inspection, Phase 1 Handover"
                                    value={createTaskForm.data.name}
                                    onChange={(e) => createTaskForm.setData('name', e.target.value)}
                                    className="w-full rounded-lg border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                                        Due Date
                                    </label>
                                    <input
                                        type="date"
                                        value={createTaskForm.data.due_date}
                                        onChange={(e) => createTaskForm.setData('due_date', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                                        Assignee
                                    </label>
                                    {staffUsers && staffUsers.length > 0 ? (
                                        <select
                                            value={createTaskForm.data.assignee}
                                            onChange={(e) => createTaskForm.setData('assignee', e.target.value)}
                                            className="w-full rounded-lg border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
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
                                            className="w-full rounded-lg border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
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
                                        className="w-full rounded-lg border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="text-xs font-bold uppercase text-slate-500">
                                            Progress
                                        </label>
                                        <span className="text-xs font-black text-blue-600">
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
                                        className="w-full accent-blue-600 cursor-pointer"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                                    Progress Notes / Description (PRO-07)
                                </label>
                                <textarea
                                    rows={3}
                                    placeholder="Add task notes, milestone criteria, or initial progress remarks..."
                                    value={createTaskForm.data.description}
                                    onChange={(e) => createTaskForm.setData('description', e.target.value)}
                                    className="w-full rounded-lg border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>

                            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateTaskModalOpen(false)}
                                    className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={createTaskForm.processing}
                                    className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                                >
                                    Save Task
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Task Modal */}
            {editingTask && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 animate-in fade-in zoom-in-95 duration-150">
                        <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
                            <h3 className="text-base font-bold text-slate-800">Edit Task / Milestone</h3>
                            <button
                                type="button"
                                onClick={() => setEditingTask(null)}
                                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <form onSubmit={handleUpdateTask} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                                    Task Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={editTaskForm.data.name}
                                    onChange={(e) => editTaskForm.setData('name', e.target.value)}
                                    className="w-full rounded-lg border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                                        Due Date
                                    </label>
                                    <input
                                        type="date"
                                        value={editTaskForm.data.due_date}
                                        onChange={(e) => editTaskForm.setData('due_date', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                                        Assignee
                                    </label>
                                    {staffUsers && staffUsers.length > 0 ? (
                                        <select
                                            value={editTaskForm.data.assignee}
                                            onChange={(e) => editTaskForm.setData('assignee', e.target.value)}
                                            className="w-full rounded-lg border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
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
                                            className="w-full rounded-lg border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                                        Status
                                    </label>
                                    <select
                                        value={editTaskForm.data.status}
                                        onChange={(e) => {
                                            const newStatus = e.target.value;
                                            editTaskForm.setData({
                                                ...editTaskForm.data,
                                                status: newStatus,
                                                progress_percent: newStatus === 'Completed' ? 100 : (editTaskForm.data.progress_percent === 100 ? 50 : editTaskForm.data.progress_percent),
                                            });
                                        }}
                                        className="w-full rounded-lg border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="text-xs font-bold uppercase text-slate-500">
                                            Progress
                                        </label>
                                        <span className="text-xs font-black text-blue-600">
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
                                        className="w-full accent-blue-600 cursor-pointer"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                                    Progress Notes / Description (PRO-07)
                                </label>
                                <textarea
                                    rows={3}
                                    placeholder="Add dated notes or progress remarks..."
                                    value={editTaskForm.data.description}
                                    onChange={(e) => editTaskForm.setData('description', e.target.value)}
                                    className="w-full rounded-lg border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>

                            {/* Completed audit info if completed */}
                            {editingTask.status === 'Completed' && (
                                <div className="text-xs bg-emerald-50 text-emerald-800 p-2.5 rounded-lg border border-emerald-200">
                                    <strong>Completion Record:</strong> Completed {editingTask.completed_at ? `on ${editingTask.completed_at}` : ''} {editingTask.completed_by_name ? `by ${editingTask.completed_by_name}` : ''}
                                </div>
                            )}

                            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setEditingTask(null)}
                                    className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={editTaskForm.processing}
                                    className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                                >
                                    Update Task
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
