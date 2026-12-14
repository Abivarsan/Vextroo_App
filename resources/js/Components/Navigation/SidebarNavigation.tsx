import { usePage } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SidebarGroupItem } from './navigation.types';
import {
    SIDEBAR_NAVIGATION,
    filterNavigationByRole,
    isGroupActive,
    isRouteActive,
} from './sidebar.config';
import SidebarNavGroup from './SidebarNavGroup';
import SidebarNavItem from './SidebarNavItem';

const STORAGE_KEY = 'vextroo.sidebar.expandedGroups';

function readStoredExpandedGroups(): string[] {
    if (typeof window === 'undefined') {
        return [];
    }

    try {
        const raw = window.sessionStorage.getItem(STORAGE_KEY);
        if (!raw) {
            return [];
        }
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
            return parsed.filter((item): item is string => typeof item === 'string');
        }
    } catch {
        // Ignore storage access errors (private browsing / restricted storage)
    }

    return [];
}

function writeStoredExpandedGroups(groupIds: string[]): void {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(groupIds));
    } catch {
        // Ignore storage write errors
    }
}

interface SidebarNavigationProps {
    userRole: string;
    idPrefix: 'desktop' | 'mobile';
    onNavigate?: () => void;
}

export default function SidebarNavigation({
    userRole,
    idPrefix,
    onNavigate,
}: SidebarNavigationProps) {
    // Subscribing to Inertia's current URL ensures active states & parent groups
    // re-evaluate reliably on Inertia visits, browser refresh, and Back/Forward.
    const { url } = usePage();

    const visibleEntries = useMemo(
        () => filterNavigationByRole(SIDEBAR_NAVIGATION, userRole),
        [userRole]
    );

    const activeGroupIds = useMemo(() => {
        // Reference url so memo recomputes whenever route changes
        void url;
        return visibleEntries
            .filter(
                (entry): entry is SidebarGroupItem =>
                    entry.type === 'group' && isGroupActive(entry)
            )
            .map((group) => group.id);
    }, [visibleEntries, url]);

    const [expandedGroups, setExpandedGroups] = useState<string[]>(() => {
        const stored = readStoredExpandedGroups();
        return Array.from(new Set([...stored, ...activeGroupIds]));
    });

    // Automatically expand the group containing the active route on navigation / refresh / history pop
    useEffect(() => {
        if (activeGroupIds.length === 0) {
            return;
        }

        setExpandedGroups((prev) => {
            const missingActive = activeGroupIds.some((id) => !prev.includes(id));
            if (!missingActive) {
                return prev;
            }
            const next = Array.from(new Set([...prev, ...activeGroupIds]));
            writeStoredExpandedGroups(next);
            return next;
        });
    }, [activeGroupIds]);

    const handleToggleGroup = useCallback((groupId: string) => {
        setExpandedGroups((prev) => {
            const next = prev.includes(groupId)
                ? prev.filter((id) => id !== groupId)
                : [...prev, groupId];
            writeStoredExpandedGroups(next);
            return next;
        });
    }, []);

    return (
        <nav aria-label="Main navigation">
            <ul className="space-y-1.5">
                {visibleEntries.map((entry) => {
                    if (entry.type === 'link') {
                        return (
                            <li key={entry.id}>
                                <SidebarNavItem
                                    href={route(entry.routeName)}
                                    label={entry.label}
                                    icon={entry.icon}
                                    active={isRouteActive(entry.activePatterns)}
                                    variant="primary"
                                    onNavigate={onNavigate}
                                />
                            </li>
                        );
                    }

                    const hasActiveChild = activeGroupIds.includes(entry.id);
                    const isExpanded = expandedGroups.includes(entry.id);

                    return (
                        <li key={entry.id}>
                            <SidebarNavGroup
                                group={entry}
                                isExpanded={isExpanded}
                                hasActiveChild={hasActiveChild}
                                idPrefix={idPrefix}
                                onToggle={handleToggleGroup}
                                onNavigate={onNavigate}
                            />
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
