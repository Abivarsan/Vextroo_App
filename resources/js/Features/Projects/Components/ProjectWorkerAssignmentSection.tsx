import InputError from '@/Components/InputError';
import { ChevronDown, Plus, Trash2, Users } from 'lucide-react';

export interface WorkerOption {
    id: number;
    worker_code: string;
    name: string;
    contact?: string;
    rate_amount: number;
    rate_type: string;
}

export interface AssignedWorkerRow {
    mode: 'existing' | 'new';
    worker_id: string;
    name: string;
    rate_amount: string | number;
    rate_type: string;
}

interface ProjectWorkerAssignmentSectionProps {
    isOpen: boolean;
    onToggle: () => void;
    workers: WorkerOption[];
    assignedWorkers: AssignedWorkerRow[];
    errors: Record<string, string | undefined>;
    hasWorkerErrors: boolean;
    onAddWorkerRow: () => void;
    onRemoveWorkerRow: (index: number) => void;
    onUpdateWorkerRow: (
        index: number,
        field: keyof AssignedWorkerRow,
        value: string
    ) => void;
}

export default function ProjectWorkerAssignmentSection({
    isOpen,
    onToggle,
    workers,
    assignedWorkers,
    errors,
    hasWorkerErrors,
    onAddWorkerRow,
    onRemoveWorkerRow,
    onUpdateWorkerRow,
}: ProjectWorkerAssignmentSectionProps) {
    const isWorkerNameDuplicate = (name: string, currentIndex: number) => {
        const trimmed = name.trim().toLowerCase();
        if (!trimmed) return false;

        const existsInDb = workers.some(
            (w) => w.name.trim().toLowerCase() === trimmed
        );
        if (existsInDb) return true;

        return assignedWorkers.some(
            (row, idx) =>
                idx !== currentIndex &&
                row.mode === 'new' &&
                row.name.trim().toLowerCase() === trimmed
        );
    };

    const panelId = 'project-worker-assignment-panel';

    return (
        <section
            aria-label="Worker assignment"
            className={`rounded-2xl border bg-[#FFFFFF] shadow-sm transition-colors ${
                hasWorkerErrors ? 'border-[#DF0A14]/60' : 'border-[#D1D1D1]'
            }`}
        >
            <button
                type="button"
                onClick={onToggle}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="flex w-full items-center justify-between gap-3 px-5 py-4 sm:px-6 text-left min-h-[56px] rounded-2xl hover:bg-[#FAFAFA] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF0A14] focus-visible:ring-inset"
            >
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <Users
                            aria-hidden="true"
                            className="w-4 h-4 text-[#161616] shrink-0"
                        />
                        <span className="text-sm sm:text-base font-bold text-[#161616]">
                            Assign Site Workforce
                        </span>
                        <span
                            className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${
                                assignedWorkers.length > 0
                                    ? 'bg-[#161616] text-[#FFFFFF] border-[#161616]'
                                    : 'bg-[#F5F5F5] text-[#666666] border-[#D1D1D1]'
                            }`}
                        >
                            {assignedWorkers.length === 0
                                ? 'Optional · 0 Workers'
                                : `${assignedWorkers.length} ${
                                      assignedWorkers.length === 1
                                          ? 'Worker'
                                          : 'Workers'
                                  } Assigned`}
                        </span>
                        {hasWorkerErrors && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-[#DF0A14] font-bold border border-red-200">
                                Needs attention
                            </span>
                        )}
                    </div>
                    <p className="text-xs text-[#666666] mt-1">
                        Optionally assign existing or new workers with project-specific salary rates.
                    </p>
                </div>

                <ChevronDown
                    aria-hidden="true"
                    className={`w-5 h-5 text-[#666666] shrink-0 transition-transform duration-150 motion-reduce:transition-none motion-reduce:duration-0 ${
                        isOpen ? 'rotate-180 text-[#161616]' : ''
                    }`}
                />
            </button>

            <div
                id={panelId}
                hidden={!isOpen}
                className="px-5 pb-5 pt-2 sm:px-6 sm:pb-6 border-t border-[#E5E5E5] space-y-4"
            >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
                    <p className="text-xs text-[#666666]">
                        Assign registered workers or add new workers with their agreed daily, hourly, or monthly rate.
                    </p>
                    <button
                        type="button"
                        onClick={onAddWorkerRow}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs transition active:scale-95 self-stretch sm:self-auto shrink-0"
                    >
                        <Plus aria-hidden="true" className="w-3.5 h-3.5 text-[#161616]" />
                        Assign Worker
                    </button>
                </div>

                <InputError message={errors.workers} />

                {assignedWorkers.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#D1D1D1] bg-[#FAFAFA] p-5 text-center">
                        <p className="text-xs text-[#666666]">
                            No workers assigned yet. Click{' '}
                            <strong className="text-[#161616]">“+ Assign Worker”</strong>{' '}
                            above to add workers, or skip and assign them later.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {assignedWorkers.map((workerRow, idx) => {
                            const nameDuplicate =
                                workerRow.mode === 'new' &&
                                isWorkerNameDuplicate(workerRow.name, idx);
                            const rowWorkerIdError = errors[`workers.${idx}.worker_id`];
                            const rowNameError = errors[`workers.${idx}.name`];
                            const rowRateTypeError = errors[`workers.${idx}.rate_type`];
                            const rowRateAmountError = errors[`workers.${idx}.rate_amount`];

                            return (
                                <div
                                    key={idx}
                                    className="rounded-xl bg-[#F8F9FA] border border-[#E5E5E5] p-4 space-y-3"
                                >
                                    {/* Row Header: Mode Toggle & Remove */}
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-1 bg-[#FFFFFF] p-1 rounded-lg border border-[#D1D1D1] max-w-full">
                                            {workers.length > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onUpdateWorkerRow(idx, 'mode', 'existing')
                                                    }
                                                    className={`text-xs font-bold px-2.5 py-1.5 min-h-[36px] sm:min-h-0 rounded-md transition ${
                                                        workerRow.mode === 'existing'
                                                            ? 'bg-[#161616] text-[#FFFFFF]'
                                                            : 'text-[#666666] hover:text-[#161616]'
                                                    }`}
                                                >
                                                    Existing Worker
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onUpdateWorkerRow(idx, 'mode', 'new')
                                                }
                                                className={`text-xs font-bold px-2.5 py-1.5 min-h-[36px] sm:min-h-0 rounded-md transition ${
                                                    workerRow.mode === 'new'
                                                        ? 'bg-[#161616] text-[#FFFFFF]'
                                                        : 'text-[#666666] hover:text-[#161616]'
                                                }`}
                                            >
                                                + New Worker
                                            </button>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => onRemoveWorkerRow(idx)}
                                            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[34px] sm:min-w-[34px] p-1.5 rounded-lg text-[#666666] hover:text-[#DF0A14] hover:bg-[#FFFFFF] border border-transparent hover:border-[#E5E5E5] transition"
                                            aria-label={`Remove worker row ${idx + 1}`}
                                            title="Remove Worker"
                                        >
                                            <Trash2 aria-hidden="true" className="w-4 h-4" />
                                        </button>
                                    </div>

                                    {/* Fields Grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                                        {/* Worker Identification */}
                                        <div className="sm:col-span-6">
                                            {workerRow.mode === 'existing' ? (
                                                <div>
                                                    <label
                                                        htmlFor={`worker-select-${idx}`}
                                                        className="block text-[11px] font-bold uppercase text-[#555555] mb-1 tracking-wider"
                                                    >
                                                        Select Worker <span className="text-[#DF0A14]">*</span>
                                                    </label>
                                                    <select
                                                        id={`worker-select-${idx}`}
                                                        value={workerRow.worker_id}
                                                        onChange={(e) =>
                                                            onUpdateWorkerRow(
                                                                idx,
                                                                'worker_id',
                                                                e.target.value
                                                            )
                                                        }
                                                        className="w-full min-h-[44px] sm:min-h-[40px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-semibold focus:ring-[#161616] focus:border-[#161616] py-2 px-3"
                                                    >
                                                        <option value="">
                                                            Choose a registered worker...
                                                        </option>
                                                        {workers.map((w) => (
                                                            <option key={w.id} value={w.id}>
                                                                {w.name} ({w.worker_code}) — Standard: £
                                                                {w.rate_amount}/{w.rate_type}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <InputError message={rowWorkerIdError} />
                                                </div>
                                            ) : (
                                                <div>
                                                    <label
                                                        htmlFor={`worker-name-${idx}`}
                                                        className="block text-[11px] font-bold uppercase text-[#555555] mb-1 tracking-wider"
                                                    >
                                                        New Worker Name <span className="text-[#DF0A14]">*</span>
                                                    </label>
                                                    <input
                                                        id={`worker-name-${idx}`}
                                                        type="text"
                                                        placeholder="Enter worker full name"
                                                        value={workerRow.name}
                                                        onChange={(e) =>
                                                            onUpdateWorkerRow(
                                                                idx,
                                                                'name',
                                                                e.target.value
                                                            )
                                                        }
                                                        className={`w-full min-h-[44px] sm:min-h-[40px] bg-[#FFFFFF] border text-[#161616] rounded-xl text-sm focus:ring-[#161616] focus:border-[#161616] py-2 px-3 ${
                                                            nameDuplicate || rowNameError
                                                                ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                                                : 'border-[#D1D1D1]'
                                                        }`}
                                                    />
                                                    {nameDuplicate && (
                                                        <p className="text-xs text-[#DF0A14] font-semibold mt-1">
                                                            A worker with this name already exists. Switch to “Existing Worker” instead.
                                                        </p>
                                                    )}
                                                    <InputError message={rowNameError} />
                                                </div>
                                            )}
                                        </div>

                                        {/* Salary Rate Type */}
                                        <div className="sm:col-span-3">
                                            <label
                                                htmlFor={`worker-rate-type-${idx}`}
                                                className="block text-[11px] font-bold uppercase text-[#555555] mb-1 tracking-wider"
                                            >
                                                Salary Type
                                            </label>
                                            <select
                                                id={`worker-rate-type-${idx}`}
                                                value={workerRow.rate_type}
                                                onChange={(e) =>
                                                    onUpdateWorkerRow(
                                                        idx,
                                                        'rate_type',
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full min-h-[44px] sm:min-h-[40px] bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-semibold focus:ring-[#161616] focus:border-[#161616] py-2 px-3"
                                            >
                                                <option value="Daily">Daily Rate</option>
                                                <option value="Hourly">Hourly Rate</option>
                                                <option value="Monthly">Monthly Salary</option>
                                            </select>
                                            <InputError message={rowRateTypeError} />
                                        </div>

                                        {/* Salary Amount */}
                                        <div className="sm:col-span-3">
                                            <label
                                                htmlFor={`worker-rate-amount-${idx}`}
                                                className="block text-[11px] font-bold uppercase text-[#555555] mb-1 tracking-wider"
                                            >
                                                Assigned Rate (£) <span className="text-[#DF0A14]">*</span>
                                            </label>
                                            <input
                                                id={`worker-rate-amount-${idx}`}
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                placeholder="e.g. 150.00"
                                                value={workerRow.rate_amount}
                                                onChange={(e) =>
                                                    onUpdateWorkerRow(
                                                        idx,
                                                        'rate_amount',
                                                        e.target.value
                                                    )
                                                }
                                                className={`w-full min-h-[44px] sm:min-h-[40px] bg-[#FFFFFF] border text-[#161616] rounded-xl text-sm font-semibold focus:ring-[#161616] focus:border-[#161616] py-2 px-3 tabular-nums ${
                                                    rowRateAmountError
                                                        ? 'border-[#DF0A14] ring-1 ring-[#DF0A14]'
                                                        : 'border-[#D1D1D1]'
                                                }`}
                                            />
                                            <InputError message={rowRateAmountError} />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-xl text-xs text-blue-900">
                            <strong>Note:</strong> Assigned workers will be linked to this project upon creation. You can update contact info or notes anytime from the <strong>Workforce</strong> module.
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
