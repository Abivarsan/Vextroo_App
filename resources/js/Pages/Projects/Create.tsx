import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import ProjectWorkerAssignmentSection, {
    AssignedWorkerRow,
    WorkerOption,
} from '@/Features/Projects/Components/ProjectWorkerAssignmentSection';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { getLondonTodayDate } from '@/utils/formatters';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    Building2,
    CheckCircle2,
    ChevronDown,
    Loader2,
    Plus,
    SlidersHorizontal,
    UserCheck,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

interface ClientOption {
    id: number;
    name: string;
    client_code: string;
}

interface Props {
    clients: ClientOption[];
    workers: WorkerOption[];
    suggestedCode: string;
}

const DEFAULT_CATEGORY = 'Renovation';
const DEFAULT_STATUS = 'Active';
const DEFAULT_PRIORITY = 'Medium';

const ADDITIONAL_DETAIL_FIELDS = [
    'category',
    'site_address',
    'planned_start_date',
    'planned_end_date',
    'status',
    'priority',
    'internal_contact',
    'description',
] as const;

export default function Create({ clients, workers, suggestedCode }: Props) {
    const defaultStartDate = useMemo(() => getLondonTodayDate(), []);
    const hasExistingClients = clients.length > 0;

    const [isNewClient, setIsNewClient] = useState(!hasExistingClients);
    const [showAdditionalDetails, setShowAdditionalDetails] = useState(false);
    const [showWorkerAssignment, setShowWorkerAssignment] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        project_code: suggestedCode,
        client_id: '',
        new_client_name: '',
        title: '',
        category: DEFAULT_CATEGORY,
        site_address: '',
        planned_start_date: defaultStartDate,
        planned_end_date: '',
        contract_amount: '',
        status: DEFAULT_STATUS,
        priority: DEFAULT_PRIORITY,
        internal_contact: '',
        description: '',
        workers: [] as AssignedWorkerRow[],
    });

    const formErrors = errors as Record<string, string | undefined>;

    const hasAdditionalDetailsErrors = useMemo(
        () => ADDITIONAL_DETAIL_FIELDS.some((field) => Boolean(formErrors[field])),
        [formErrors]
    );

    const hasWorkerErrors = useMemo(
        () =>
            Object.keys(formErrors).some(
                (key) => key === 'workers' || key.startsWith('workers.')
            ),
        [formErrors]
    );

    // Automatically reveal collapsed sections when server validation returns errors inside them
    useEffect(() => {
        if (hasAdditionalDetailsErrors) {
            setShowAdditionalDetails(true);
        }
    }, [hasAdditionalDetailsErrors]);

    useEffect(() => {
        if (hasWorkerErrors) {
            setShowWorkerAssignment(true);
        }
    }, [hasWorkerErrors]);

    // Preserve new-client mode if server returned a new_client_name validation error
    useEffect(() => {
        if (formErrors.new_client_name) {
            setIsNewClient(true);
        }
    }, [formErrors.new_client_name]);

    const enteredDetailsCount = useMemo(() => {
        let count = 0;
        if (data.site_address.trim()) count += 1;
        if (data.planned_end_date.trim()) count += 1;
        if (data.internal_contact.trim()) count += 1;
        if (data.description.trim()) count += 1;
        if (data.category !== DEFAULT_CATEGORY) count += 1;
        if (data.status !== DEFAULT_STATUS) count += 1;
        if (data.priority !== DEFAULT_PRIORITY) count += 1;
        if (data.planned_start_date !== defaultStartDate) count += 1;
        return count;
    }, [
        data.site_address,
        data.planned_end_date,
        data.internal_contact,
        data.description,
        data.category,
        data.status,
        data.priority,
        data.planned_start_date,
        defaultStartDate,
    ]);

    const selectedClient = useMemo(
        () => clients.find((c) => String(c.id) === String(data.client_id)) ?? null,
        [clients, data.client_id]
    );

    const toggleClientMode = () => {
        if (!hasExistingClients) {
            return;
        }

        if (!isNewClient) {
            setIsNewClient(true);
            setData((prev) => ({ ...prev, client_id: '' }));
        } else {
            setIsNewClient(false);
            setData((prev) => ({ ...prev, new_client_name: '' }));
        }
    };

    const addWorkerRow = () => {
        setShowWorkerAssignment(true);
        setData('workers', [
            ...data.workers,
            {
                mode: workers.length > 0 ? 'existing' : 'new',
                worker_id: '',
                name: '',
                rate_amount: '',
                rate_type: 'Daily',
            },
        ]);
    };

    const removeWorkerRow = (index: number) => {
        setData(
            'workers',
            data.workers.filter((_, i) => i !== index)
        );
    };

    const updateWorkerRow = (
        index: number,
        field: keyof AssignedWorkerRow,
        value: string
    ) => {
        const updated = [...data.workers];
        updated[index] = { ...updated[index], [field]: value };

        if (field === 'worker_id') {
            const found = workers.find((w) => String(w.id) === String(value));
            if (found) {
                updated[index].rate_amount = found.rate_amount || '';
                updated[index].rate_type = found.rate_type || 'Daily';
            }
        }

        if (field === 'mode') {
            if (value === 'new') {
                updated[index].worker_id = '';
            } else {
                updated[index].name = '';
            }
        }

        setData('workers', updated);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (processing) {
            return;
        }
        post(route('projects.store'));
    };

    const additionalPanelId = 'additional-project-details-panel';

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                    <div>
                        <h1 className="text-xl font-bold text-[#161616]">
                            Create New Project
                        </h1>
                        <p className="text-sm text-[#666666]">
                            Enter essential details to launch a project quickly, or expand optional sections as needed.
                        </p>
                    </div>
                    <Link
                        href={route('projects.index')}
                        className="text-sm font-semibold text-[#666666] hover:text-[#161616] transition self-start sm:self-auto"
                    >
                        &larr; Back to Directory
                    </Link>
                </div>
            }
        >
            <Head title="Create Project" />

            <form
                onSubmit={handleSubmit}
                className="max-w-4xl mx-auto space-y-5"
            >
                {/* Section A — Essential Project Information */}
                <section
                    aria-label="Essential project information"
                    className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-5 sm:p-6 shadow-sm space-y-5"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E5E5]">
                        <div>
                            <h2 className="text-base font-bold text-[#161616]">
                                Essential Project Information
                            </h2>
                            <p className="text-xs text-[#666666] mt-0.5">
                                Required fields to initialize your project contract.
                            </p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#666666]">
                            <span className="text-[#DF0A14]">*</span> Required
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Project Title */}
                        <div className="md:col-span-2">
                            <InputLabel htmlFor="project-title" className="mb-1.5">
                                Project Name / Title{' '}
                                <span className="text-[#DF0A14]">*</span>
                            </InputLabel>
                            <input
                                id="project-title"
                                type="text"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                placeholder="e.g. 3-Storey Villa Interior Fitout & Electrical"
                                autoFocus
                                required
                                className={`w-full min-h-[44px] bg-[#FFFFFF] border text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616] ${
                                    formErrors.title
                                        ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                        : 'border-[#D1D1D1]'
                                }`}
                            />
                            <InputError message={formErrors.title} />
                        </div>

                        {/* Client Selection / Inline New Client */}
                        <div className="md:col-span-2">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                <InputLabel htmlFor={isNewClient ? 'new-client-name' : 'client-id'}>
                                    Client <span className="text-[#DF0A14]">*</span>
                                </InputLabel>
                                {hasExistingClients && (
                                    <button
                                        type="button"
                                        onClick={toggleClientMode}
                                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#161616] hover:text-[#DF0A14] transition py-0.5 px-2 rounded-lg hover:bg-[#F5F5F5]"
                                    >
                                        {isNewClient ? (
                                            <>
                                                <UserCheck aria-hidden="true" className="w-3.5 h-3.5" />
                                                Select Existing Client
                                            </>
                                        ) : (
                                            <>
                                                <Plus aria-hidden="true" className="w-3.5 h-3.5" />
                                                Create New Client
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>

                            {isNewClient ? (
                                <div>
                                    <input
                                        id="new-client-name"
                                        type="text"
                                        value={data.new_client_name}
                                        onChange={(e) =>
                                            setData('new_client_name', e.target.value)
                                        }
                                        placeholder="Enter new client or company name..."
                                        required
                                        className={`w-full min-h-[44px] bg-[#FFFFFF] border text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616] ${
                                            formErrors.new_client_name
                                                ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                                : 'border-[#D1D1D1]'
                                        }`}
                                    />
                                    <p className="text-xs text-[#666666] mt-1.5">
                                        {hasExistingClients
                                            ? 'A new client record will be created automatically with this project.'
                                            : 'No active clients found yet. Enter a name to create your first client with this project.'}
                                    </p>
                                    {data.new_client_name.trim() && (
                                        <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                                            <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                                            <span>
                                                New client: {data.new_client_name.trim()}
                                            </span>
                                        </div>
                                    )}
                                    <InputError message={formErrors.new_client_name} />
                                </div>
                            ) : (
                                <div>
                                    <select
                                        id="client-id"
                                        value={data.client_id}
                                        onChange={(e) => setData('client_id', e.target.value)}
                                        required
                                        className={`w-full min-h-[44px] bg-[#FFFFFF] border text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616] ${
                                            formErrors.client_id
                                                ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                                : 'border-[#D1D1D1]'
                                        }`}
                                    >
                                        <option value="">Select a Client...</option>
                                        {clients.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name} ({c.client_code})
                                            </option>
                                        ))}
                                    </select>
                                    {selectedClient && (
                                        <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F5F5F5] border border-[#D1D1D1] text-xs font-semibold text-[#161616]">
                                            <Building2 aria-hidden="true" className="w-3.5 h-3.5 text-[#666666] shrink-0" />
                                            <span>
                                                Assigned to: {selectedClient.name} (
                                                {selectedClient.client_code})
                                            </span>
                                        </div>
                                    )}
                                    <InputError message={formErrors.client_id} />
                                </div>
                            )}
                        </div>

                        {/* Contract Amount */}
                        <div>
                            <InputLabel htmlFor="contract-amount" className="mb-1.5">
                                Contract Amount (£){' '}
                                <span className="text-[#DF0A14]">*</span>
                            </InputLabel>
                            <input
                                id="contract-amount"
                                type="number"
                                step="0.01"
                                min="0"
                                value={data.contract_amount}
                                onChange={(e) =>
                                    setData('contract_amount', e.target.value)
                                }
                                placeholder="e.g. 50000.00"
                                required
                                className={`w-full min-h-[44px] bg-[#FFFFFF] border text-[#161616] placeholder:text-[#888888] rounded-xl text-sm font-semibold tabular-nums focus:ring-[#161616] focus:border-[#161616] ${
                                    formErrors.contract_amount
                                        ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                        : 'border-[#D1D1D1]'
                                }`}
                            />
                            <InputError message={formErrors.contract_amount} />
                        </div>

                        {/* Suggested Project Code */}
                        <div>
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                <InputLabel htmlFor="project-code">
                                    Project Code <span className="text-[#DF0A14]">*</span>
                                </InputLabel>
                                <span className="text-[11px] font-medium text-[#666666]">
                                    Auto-suggested (editable)
                                </span>
                            </div>
                            <input
                                id="project-code"
                                type="text"
                                value={data.project_code}
                                onChange={(e) =>
                                    setData('project_code', e.target.value)
                                }
                                required
                                className={`w-full min-h-[44px] bg-[#FFFFFF] border text-[#161616] rounded-xl text-sm font-mono focus:ring-[#161616] focus:border-[#161616] ${
                                    formErrors.project_code
                                        ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                        : 'border-[#D1D1D1]'
                                }`}
                            />
                            <InputError message={formErrors.project_code} />
                        </div>
                    </div>

                    {/* Consequential Defaults Summary */}
                    <div className="rounded-xl bg-[#F8F8F8] border border-[#E5E5E5] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#555555]">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="font-bold text-[#161616]">Active defaults:</span>
                            <span>
                                Status: <strong className="text-[#161616]">{data.status}</strong>
                            </span>
                            <span>
                                Priority: <strong className="text-[#161616]">{data.priority}</strong>
                            </span>
                            <span>
                                Category: <strong className="text-[#161616]">{data.category || 'None'}</strong>
                            </span>
                            {data.planned_start_date && (
                                <span>
                                    Start: <strong className="text-[#161616]">{data.planned_start_date}</strong>
                                </span>
                            )}
                        </div>
                        {!showAdditionalDetails && (
                            <button
                                type="button"
                                onClick={() => setShowAdditionalDetails(true)}
                                className="text-xs font-bold text-[#DF0A14] hover:underline shrink-0"
                            >
                                Customize details
                            </button>
                        )}
                    </div>
                </section>

                {/* Section B — Additional Project Details (Collapsed by default) */}
                <section
                    aria-label="Additional project details"
                    className={`rounded-2xl border bg-[#FFFFFF] shadow-sm transition-colors ${
                        hasAdditionalDetailsErrors
                            ? 'border-[#DF0A14]/60'
                            : 'border-[#D1D1D1]'
                    }`}
                >
                    <button
                        type="button"
                        onClick={() => setShowAdditionalDetails((prev) => !prev)}
                        aria-expanded={showAdditionalDetails}
                        aria-controls={additionalPanelId}
                        className="flex w-full items-center justify-between gap-3 px-5 py-4 sm:px-6 text-left min-h-[56px] rounded-2xl hover:bg-[#FAFAFA] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF0A14] focus-visible:ring-inset"
                    >
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <SlidersHorizontal
                                    aria-hidden="true"
                                    className="w-4 h-4 text-[#161616] shrink-0"
                                />
                                <span className="text-sm sm:text-base font-bold text-[#161616]">
                                    Additional Project Details
                                </span>
                                {enteredDetailsCount > 0 ? (
                                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#161616] text-[#FFFFFF] font-semibold">
                                        {enteredDetailsCount}{' '}
                                        {enteredDetailsCount === 1
                                            ? 'detail'
                                            : 'details'}{' '}
                                        entered
                                    </span>
                                ) : (
                                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#F5F5F5] text-[#666666] font-semibold border border-[#D1D1D1]">
                                        Optional
                                    </span>
                                )}
                                {hasAdditionalDetailsErrors && (
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-[#DF0A14] font-bold border border-red-200">
                                        Needs attention
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-[#666666] mt-1">
                                Category, schedule dates, status, priority, site address, supervisor, and scope description.
                            </p>
                        </div>

                        <ChevronDown
                            aria-hidden="true"
                            className={`w-5 h-5 text-[#666666] shrink-0 transition-transform duration-150 motion-reduce:transition-none motion-reduce:duration-0 ${
                                showAdditionalDetails ? 'rotate-180 text-[#161616]' : ''
                            }`}
                        />
                    </button>

                    <div
                        id={additionalPanelId}
                        hidden={!showAdditionalDetails}
                        className="px-5 pb-5 pt-4 sm:px-6 sm:pb-6 border-t border-[#E5E5E5]"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {/* Category */}
                            <div>
                                <InputLabel htmlFor="project-category" className="mb-1.5">
                                    Job Category
                                </InputLabel>
                                <select
                                    id="project-category"
                                    value={data.category}
                                    onChange={(e) => setData('category', e.target.value)}
                                    className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                >
                                    <option value="Renovation">Renovation</option>
                                    <option value="Construction">Construction</option>
                                    <option value="Interior Fitting">Interior Fitting</option>
                                    <option value="Commercial Fitout">Commercial Fitout</option>
                                    <option value="Civil Works">Civil Works</option>
                                </select>
                                <InputError message={formErrors.category} />
                            </div>

                            {/* Status */}
                            <div>
                                <InputLabel htmlFor="project-status" className="mb-1.5">
                                    Initial Status
                                </InputLabel>
                                <select
                                    id="project-status"
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value)}
                                    className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                >
                                    <option value="Draft">Draft</option>
                                    <option value="Quoted">Quoted</option>
                                    <option value="Approved">Approved</option>
                                    <option value="Active">Active</option>
                                </select>
                                <InputError message={formErrors.status} />
                            </div>

                            {/* Priority */}
                            <div>
                                <InputLabel htmlFor="project-priority" className="mb-1.5">
                                    Priority
                                </InputLabel>
                                <select
                                    id="project-priority"
                                    value={data.priority}
                                    onChange={(e) => setData('priority', e.target.value)}
                                    className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                >
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                </select>
                                <InputError message={formErrors.priority} />
                            </div>

                            {/* Internal Contact */}
                            <div>
                                <InputLabel htmlFor="internal-contact" className="mb-1.5">
                                    Internal Project Supervisor / Contact
                                </InputLabel>
                                <input
                                    id="internal-contact"
                                    type="text"
                                    value={data.internal_contact}
                                    onChange={(e) =>
                                        setData('internal_contact', e.target.value)
                                    }
                                    placeholder="Assigned site manager or engineer"
                                    className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                />
                                <InputError message={formErrors.internal_contact} />
                            </div>

                            {/* Planned Start Date */}
                            <div>
                                <InputLabel htmlFor="planned-start-date" className="mb-1.5">
                                    Planned Start Date
                                </InputLabel>
                                <input
                                    id="planned-start-date"
                                    type="date"
                                    value={data.planned_start_date}
                                    onChange={(e) =>
                                        setData('planned_start_date', e.target.value)
                                    }
                                    className={`w-full min-h-[44px] bg-[#FFFFFF] border text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616] ${
                                        formErrors.planned_start_date
                                            ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                            : 'border-[#D1D1D1]'
                                    }`}
                                />
                                <InputError message={formErrors.planned_start_date} />
                            </div>

                            {/* Planned Completion Date */}
                            <div>
                                <InputLabel htmlFor="planned-end-date" className="mb-1.5">
                                    Planned Completion Date
                                </InputLabel>
                                <input
                                    id="planned-end-date"
                                    type="date"
                                    min={data.planned_start_date || undefined}
                                    value={data.planned_end_date}
                                    onChange={(e) =>
                                        setData('planned_end_date', e.target.value)
                                    }
                                    className={`w-full min-h-[44px] bg-[#FFFFFF] border text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616] ${
                                        formErrors.planned_end_date
                                            ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                            : 'border-[#D1D1D1]'
                                    }`}
                                />
                                <InputError message={formErrors.planned_end_date} />
                            </div>

                            {/* Site Address */}
                            <div className="md:col-span-2">
                                <InputLabel htmlFor="site-address" className="mb-1.5">
                                    Site Address
                                </InputLabel>
                                <input
                                    id="site-address"
                                    type="text"
                                    value={data.site_address}
                                    onChange={(e) =>
                                        setData('site_address', e.target.value)
                                    }
                                    placeholder="Site location, street, city"
                                    className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                />
                                <InputError message={formErrors.site_address} />
                            </div>

                            {/* Description */}
                            <div className="md:col-span-2">
                                <InputLabel htmlFor="project-description" className="mb-1.5">
                                    Description / Scope of Work
                                </InputLabel>
                                <textarea
                                    id="project-description"
                                    rows={3}
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    placeholder="Key deliverables, contractual scope, specifications..."
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616]"
                                />
                                <InputError message={formErrors.description} />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section C — Worker Assignment (Expandable) */}
                <ProjectWorkerAssignmentSection
                    isOpen={showWorkerAssignment}
                    onToggle={() => setShowWorkerAssignment((prev) => !prev)}
                    workers={workers}
                    assignedWorkers={data.workers}
                    errors={formErrors}
                    hasWorkerErrors={hasWorkerErrors}
                    onAddWorkerRow={addWorkerRow}
                    onRemoveWorkerRow={removeWorkerRow}
                    onUpdateWorkerRow={updateWorkerRow}
                />

                {/* Section D — Form Actions */}
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 sm:px-6 sm:py-4 shadow-sm flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
                    <Link
                        href={route('projects.index')}
                        className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl border border-[#D1D1D1] bg-[#FFFFFF] text-sm font-semibold text-[#161616] hover:bg-[#F5F5F5] transition shadow-sm"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] px-6 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-[#DF0A14]/20 transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {processing && (
                            <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                        )}
                        <span>{processing ? 'Creating Project...' : 'Create Project'}</span>
                    </button>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
