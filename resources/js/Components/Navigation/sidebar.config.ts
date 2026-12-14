import {
    Banknote,
    BarChart3,
    Building2,
    CalendarCheck,
    CreditCard,
    FileText,
    FolderKanban,
    HardHat,
    Landmark,
    LayoutDashboard,
    Receipt,
    Settings,
    ShieldCheck,
    SlidersHorizontal,
    Users,
    Wallet,
} from 'lucide-react';
import type {
    SidebarGroupItem,
    SidebarNavEntry,
    UserRole,
} from './navigation.types';

export const SIDEBAR_NAVIGATION: readonly SidebarNavEntry[] = [
    {
        type: 'link',
        id: 'dashboard',
        label: 'Dashboard',
        routeName: 'dashboard',
        activePatterns: ['dashboard'],
        icon: LayoutDashboard,
    },
    {
        type: 'link',
        id: 'projects',
        label: 'Projects',
        routeName: 'projects.index',
        activePatterns: ['projects.*'],
        icon: FolderKanban,
    },
    {
        type: 'group',
        id: 'workforce',
        label: 'Workforce',
        icon: HardHat,
        children: [
            {
                id: 'workforce-roster',
                label: 'Worker Roster',
                routeName: 'workforce.index',
                activePatterns: ['workforce.*'],
                icon: Users,
            },
            {
                id: 'workforce-attendance',
                label: 'Attendance',
                routeName: 'attendance.index',
                activePatterns: ['attendance.*'],
                icon: CalendarCheck,
            },
            {
                id: 'workforce-payroll',
                label: 'Payroll',
                routeName: 'payroll.index',
                activePatterns: ['payroll.*'],
                icon: Wallet,
            },
            {
                id: 'workforce-advances',
                label: 'Salary Advances',
                routeName: 'advances.index',
                activePatterns: ['advances.*'],
                icon: Landmark,
            },
        ],
    },
    {
        type: 'group',
        id: 'finance',
        label: 'Finance',
        icon: Banknote,
        children: [
            {
                id: 'finance-expenses',
                label: 'Expenses',
                routeName: 'expenses.index',
                activePatterns: ['expenses.*'],
                icon: Receipt,
            },
            {
                id: 'finance-invoices',
                label: 'Client Invoices',
                routeName: 'finance.invoices',
                activePatterns: ['finance.invoices*'],
                icon: FileText,
            },
            {
                id: 'finance-receipts',
                label: 'Client Receipts',
                routeName: 'finance.receipts',
                activePatterns: ['finance.receipts*'],
                icon: CreditCard,
            },
        ],
    },
    {
        type: 'link',
        id: 'reports',
        label: 'Reports',
        routeName: 'reports.index',
        activePatterns: ['reports.*'],
        icon: BarChart3,
    },
    {
        type: 'group',
        id: 'management',
        label: 'Management',
        icon: SlidersHorizontal,
        children: [
            {
                id: 'management-clients',
                label: 'Clients',
                routeName: 'masters.clients',
                activePatterns: ['masters.clients*'],
                icon: Users,
            },
            {
                id: 'management-vendors',
                label: 'Vendors',
                routeName: 'masters.vendors',
                activePatterns: ['masters.vendors*'],
                icon: Building2,
            },
            {
                id: 'management-staff',
                label: 'Staff Accounts',
                routeName: 'users.index',
                activePatterns: ['users.*'],
                icon: ShieldCheck,
                allowedRoles: ['admin'],
            },
            {
                id: 'management-settings',
                label: 'Settings',
                routeName: 'settings.index',
                activePatterns: ['settings.*'],
                icon: Settings,
            },
        ],
    },
];

function isAllowedForRole(
    allowedRoles: readonly UserRole[] | undefined,
    userRole: string
): boolean {
    if (!allowedRoles || allowedRoles.length === 0) {
        return true;
    }

    return allowedRoles.includes(userRole);
}

export function filterNavigationByRole(
    entries: readonly SidebarNavEntry[],
    userRole: string
): SidebarNavEntry[] {
    const filtered: SidebarNavEntry[] = [];

    for (const entry of entries) {
        if (!isAllowedForRole(entry.allowedRoles, userRole)) {
            continue;
        }

        if (entry.type === 'link') {
            filtered.push(entry);
            continue;
        }

        const visibleChildren = entry.children.filter((child) =>
            isAllowedForRole(child.allowedRoles, userRole)
        );

        if (visibleChildren.length > 0) {
            filtered.push({
                ...entry,
                children: visibleChildren,
            });
        }
    }

    return filtered;
}

export function isRouteActive(patterns: readonly string[]): boolean {
    return patterns.some((pattern) => Boolean(route().current(pattern)));
}

export function isGroupActive(group: SidebarGroupItem): boolean {
    return group.children.some((child) => isRouteActive(child.activePatterns));
}
