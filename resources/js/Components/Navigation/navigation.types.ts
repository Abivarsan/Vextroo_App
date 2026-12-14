import type { LucideIcon } from 'lucide-react';

export type UserRole = 'admin' | 'staff' | (string & {});

export interface SidebarChildItem {
    id: string;
    label: string;
    routeName: string;
    activePatterns: readonly string[];
    icon: LucideIcon;
    allowedRoles?: readonly UserRole[];
}

export interface SidebarLinkItem {
    type: 'link';
    id: string;
    label: string;
    routeName: string;
    activePatterns: readonly string[];
    icon: LucideIcon;
    allowedRoles?: readonly UserRole[];
}

export interface SidebarGroupItem {
    type: 'group';
    id: string;
    label: string;
    icon: LucideIcon;
    children: readonly SidebarChildItem[];
    allowedRoles?: readonly UserRole[];
}

export type SidebarNavEntry = SidebarLinkItem | SidebarGroupItem;
