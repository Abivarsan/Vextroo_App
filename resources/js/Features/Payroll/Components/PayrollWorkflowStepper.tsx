import {
    Calculator,
    Calendar,
    Check,
    ClipboardCheck,
    CreditCard,
    Lock,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface PayrollWorkflowStepperProps {
    status: string;
    isCalculated: boolean;
    isReviewed: boolean;
    isFullySettled: boolean;
}

type StageState = 'completed' | 'current' | 'upcoming';

interface StageItem {
    id: string;
    step: number;
    label: string;
    description: string;
    icon: LucideIcon;
    state: StageState;
}

export default function PayrollWorkflowStepper({
    status,
    isCalculated,
    isReviewed,
    isFullySettled,
}: PayrollWorkflowStepperProps) {
    const isLocked = status === 'Locked';

    const stages: StageItem[] = [
        {
            id: 'select',
            step: 1,
            label: 'Select Period',
            description: 'Monthly cycle chosen',
            icon: Calendar,
            state: 'completed',
        },
        {
            id: 'calculate',
            step: 2,
            label: 'Calculate',
            description: isCalculated ? 'Earnings computed' : 'Pending calculation',
            icon: Calculator,
            state: isCalculated ? 'completed' : 'current',
        },
        {
            id: 'review',
            step: 3,
            label: 'Review',
            description: isLocked || isReviewed ? 'Verified' : 'Inspect earnings',
            icon: ClipboardCheck,
            state: !isCalculated
                ? 'upcoming'
                : isLocked || isReviewed
                  ? 'completed'
                  : 'current',
        },
        {
            id: 'lock',
            step: 4,
            label: 'Lock',
            description: isLocked ? 'Locked permanently' : 'Finalize period',
            icon: Lock,
            state: isLocked
                ? 'completed'
                : isCalculated && isReviewed
                  ? 'current'
                  : 'upcoming',
        },
        {
            id: 'settle',
            step: 5,
            label: 'Settle',
            description: isFullySettled ? 'All payouts recorded' : 'Record payouts',
            icon: CreditCard,
            state: isFullySettled && isLocked
                ? 'completed'
                : isLocked
                  ? 'current'
                  : 'upcoming',
        },
    ];

    return (
        <section
            aria-label="Payroll workflow progress"
            className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-4 sm:p-5 shadow-sm mb-6"
        >
            <ol className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 sm:gap-3">
                {stages.map((stage) => {
                    const Icon = stage.icon;
                    const isCompleted = stage.state === 'completed';
                    const isCurrent = stage.state === 'current';

                    return (
                        <li
                            key={stage.id}
                            aria-current={isCurrent ? 'step' : undefined}
                            className={`flex items-center sm:flex-col sm:items-start gap-3 sm:gap-1.5 rounded-xl border px-3 py-2.5 transition-colors ${
                                isCompleted
                                    ? 'bg-emerald-50/70 border-emerald-200'
                                    : isCurrent
                                      ? 'bg-[#161616] border-[#161616] text-[#FFFFFF]'
                                      : 'bg-[#F8F9FA] border-[#E5E5E5] text-[#666666]'
                            }`}
                        >
                            <div className="flex items-center justify-between w-auto sm:w-full gap-2">
                                <span
                                    className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold shrink-0 ${
                                        isCompleted
                                            ? 'bg-emerald-600 text-[#FFFFFF]'
                                            : isCurrent
                                              ? 'bg-[#DF0A14] text-[#FFFFFF]'
                                              : 'bg-[#E5E5E5] text-[#555555]'
                                    }`}
                                >
                                    {isCompleted ? (
                                        <Check aria-hidden="true" className="w-4 h-4" />
                                    ) : (
                                        <Icon aria-hidden="true" className="w-3.5 h-3.5" />
                                    )}
                                </span>
                                <span
                                    className={`hidden sm:inline text-[10px] font-bold uppercase tracking-wider ${
                                        isCompleted
                                            ? 'text-emerald-700'
                                            : isCurrent
                                              ? 'text-[#E0E0E0]'
                                              : 'text-[#888888]'
                                    }`}
                                >
                                    {isCompleted
                                        ? 'Done'
                                        : isCurrent
                                          ? 'Current'
                                          : `Step ${stage.step}`}
                                </span>
                            </div>

                            <div className="min-w-0 flex-1 sm:flex-initial">
                                <div
                                    className={`text-xs font-extrabold truncate ${
                                        isCompleted
                                            ? 'text-emerald-900'
                                            : isCurrent
                                              ? 'text-[#FFFFFF]'
                                              : 'text-[#444444]'
                                    }`}
                                >
                                    {stage.step}. {stage.label}
                                </div>
                                <div
                                    className={`text-[11px] truncate ${
                                        isCompleted
                                            ? 'text-emerald-700'
                                            : isCurrent
                                              ? 'text-[#C5C5C5]'
                                              : 'text-[#777777]'
                                    }`}
                                >
                                    {stage.description}
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
