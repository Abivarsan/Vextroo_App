import { ChevronDown } from 'lucide-react';
import type { SidebarGroupItem } from './navigation.types';
import { isRouteActive } from './sidebar.config';
import SidebarNavItem from './SidebarNavItem';

interface SidebarNavGroupProps {
    group: SidebarGroupItem;
    isExpanded: boolean;
    hasActiveChild: boolean;
    idPrefix: string;
    onToggle: (groupId: string) => void;
    onNavigate?: () => void;
}

export default function SidebarNavGroup({
    group,
    isExpanded,
    hasActiveChild,
    idPrefix,
    onToggle,
    onNavigate,
}: SidebarNavGroupProps) {
    const GroupIcon = group.icon;
    const panelId = `${idPrefix}-group-${group.id}`;

    return (
        <div>
            <button
                type="button"
                onClick={() => onToggle(group.id)}
                aria-expanded={isExpanded}
                aria-controls={panelId}
                className={`group flex w-full items-center justify-between gap-2 min-h-[44px] lg:min-h-[40px] px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors duration-150 motion-reduce:transition-none motion-reduce:duration-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF0A14] focus-visible:ring-offset-1 focus-visible:ring-offset-[#161616] ${
                    hasActiveChild && !isExpanded
                        ? 'bg-[#202020] text-[#FFFFFF]'
                        : hasActiveChild
                          ? 'text-[#FFFFFF] hover:bg-[#202020]'
                          : 'text-[#C5C5C5] hover:text-[#FFFFFF] hover:bg-[#202020]'
                }`}
            >
                <span className="flex items-center gap-3 min-w-0">
                    <GroupIcon
                        aria-hidden="true"
                        className={`w-5 h-5 shrink-0 transition-colors duration-150 motion-reduce:transition-none motion-reduce:duration-0 ${
                            hasActiveChild
                                ? 'text-[#DF0A14]'
                                : 'text-[#888888] group-hover:text-[#FFFFFF]'
                        }`}
                    />
                    <span className="truncate">{group.label}</span>
                </span>

                <span className="flex items-center gap-2 shrink-0">
                    {hasActiveChild && !isExpanded && (
                        <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full bg-[#DF0A14]"
                        />
                    )}
                    <ChevronDown
                        aria-hidden="true"
                        className={`w-4 h-4 text-[#888888] group-hover:text-[#FFFFFF] transition-transform duration-150 motion-reduce:transition-none motion-reduce:duration-0 ${
                            isExpanded ? 'rotate-180 text-[#C5C5C5]' : ''
                        }`}
                    />
                </span>
            </button>

            <ul
                id={panelId}
                hidden={!isExpanded}
                className="mt-1 ml-5 pl-3 border-l border-[#2A2A2A] space-y-1"
            >
                {group.children.map((child) => (
                    <li key={child.id}>
                        <SidebarNavItem
                            href={route(child.routeName)}
                            label={child.label}
                            icon={child.icon}
                            active={isRouteActive(child.activePatterns)}
                            variant="child"
                            onNavigate={onNavigate}
                        />
                    </li>
                ))}
            </ul>
        </div>
    );
}
