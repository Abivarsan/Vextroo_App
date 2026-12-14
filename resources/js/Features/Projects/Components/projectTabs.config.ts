import type { LucideIcon } from 'lucide-react';
import {
    CheckSquare,
    CreditCard,
    HardHat,
    LayoutGrid,
    Receipt,
} from 'lucide-react';

export type ProjectTabId =
    | 'overview'
    | 'expenses'
    | 'workforce'
    | 'tasks'
    | 'billing';

export interface ProjectTabConfig {
    id: ProjectTabId;
    label: string;
    icon: LucideIcon;
}

export const PROJECT_TABS: readonly ProjectTabConfig[] = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    { id: 'workforce', label: 'Workforce', icon: HardHat },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'billing', label: 'Billing', icon: CreditCard },
] as const;

const LEGACY_TAB_MAP: Record<string, ProjectTabId> = {
    summary: 'overview',
    wages: 'workforce',
    tasks_billing: 'tasks',
};

const VALID_TAB_IDS = new Set<string>(PROJECT_TABS.map((t) => t.id));

export function resolveProjectTab(rawTab: string | null | undefined): ProjectTabId {
    if (!rawTab) {
        return 'overview';
    }

    const normalized = rawTab.trim().toLowerCase();
    if (VALID_TAB_IDS.has(normalized)) {
        return normalized as ProjectTabId;
    }

    if (normalized in LEGACY_TAB_MAP) {
        return LEGACY_TAB_MAP[normalized];
    }

    return 'overview';
}
