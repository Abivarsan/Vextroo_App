import { InertiaLinkProps, Link } from '@inertiajs/react';

export default function NavLink({
    active = false,
    className = '',
    children,
    ...props
}: InertiaLinkProps & { active: boolean }) {
    return (
        <Link
            {...props}
            className={
                'inline-flex items-center border-b-2 px-2.5 pt-1 text-sm font-semibold leading-5 transition duration-150 ease-in-out focus:outline-none ' +
                (active
                    ? 'border-[#DF0A14] text-[#FFFFFF]'
                    : 'border-transparent text-[#E0E0E0] hover:border-[#DF0A14]/60 hover:text-[#FFFFFF] focus:border-[#DF0A14] focus:text-[#FFFFFF]') +
                ' ' + className
            }
        >
            {children}
        </Link>
    );
}
