import { InertiaLinkProps, Link } from '@inertiajs/react';
import { LucideIcon } from 'lucide-react';

export default function ResponsiveNavLink({
    active = false,
    className = '',
    children,
    icon: Icon,
    ...props
}: InertiaLinkProps & { active?: boolean; icon?: LucideIcon }) {
    return (
        <Link
            {...props}
            className={`flex items-center min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ease-in-out focus:outline-none active:scale-[0.98] ${
                active
                    ? 'bg-[#DF0A14] text-[#FFFFFF] shadow-md shadow-[#DF0A14]/25 font-bold'
                    : 'text-[#E0E0E0] hover:bg-[#242424] hover:text-[#FFFFFF]'
            } ${className}`}
        >
            {Icon && <Icon className={`w-4 h-4 mr-3 flex-shrink-0 ${active ? 'text-[#FFFFFF]' : 'text-[#8A8A8A]'}`} />}
            <span className="truncate">{children}</span>
        </Link>
    );
}
