import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';

interface SidebarNavItemProps {
    href: string;
    label: string;
    icon: LucideIcon;
    active: boolean;
    variant?: 'primary' | 'child';
    onNavigate?: () => void;
}

export default function SidebarNavItem({
    href,
    label,
    icon: Icon,
    active,
    variant = 'primary',
    onNavigate,
}: SidebarNavItemProps) {
    const isPrimary = variant === 'primary';

    return (
        <Link
            href={href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={`group flex items-center gap-3 rounded-lg transition-colors duration-150 motion-reduce:transition-none motion-reduce:duration-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF0A14] focus-visible:ring-offset-1 focus-visible:ring-offset-[#161616] ${
                isPrimary
                    ? 'min-h-[44px] lg:min-h-[40px] px-3.5 py-2.5 text-sm font-semibold'
                    : 'min-h-[44px] lg:min-h-[36px] px-3 py-2 text-[13px] font-medium'
            } ${
                active
                    ? 'bg-[#DF0A14] text-[#FFFFFF] font-semibold'
                    : 'text-[#C5C5C5] hover:text-[#FFFFFF] hover:bg-[#202020]'
            }`}
        >
            <Icon
                aria-hidden="true"
                className={`shrink-0 transition-colors duration-150 motion-reduce:transition-none motion-reduce:duration-0 ${
                    isPrimary ? 'w-5 h-5' : 'w-4 h-4'
                } ${
                    active
                        ? 'text-[#FFFFFF]'
                        : 'text-[#888888] group-hover:text-[#FFFFFF]'
                }`}
            />
            <span className="truncate">{label}</span>
        </Link>
    );
}
