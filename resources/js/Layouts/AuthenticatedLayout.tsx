import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, ReactNode, useState } from 'react';

export default function Authenticated({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const user = usePage().props.auth.user;
    const [showingNavigationDropdown, setShowingNavigationDropdown] = useState(false);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            {/* Top Navigation Bar */}
            <nav className="border-b border-slate-200 bg-white sticky top-0 z-30 shadow-sm">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 justify-between items-center">
                        <div className="flex items-center space-x-6">
                            {/* Logo */}
                            <Link href="/dashboard" className="flex items-center space-x-2">
                                <span className="font-extrabold text-2xl tracking-tight text-blue-600">VEXTROO</span>
                                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
                                    Operations
                                </span>
                            </Link>

                            {/* Desktop Nav Items */}
                            <div className="hidden lg:flex space-x-1 items-center">
                                <NavLink href={route('dashboard')} active={route().current('dashboard')}>
                                    Dashboard
                                </NavLink>
                                <NavLink href={route('projects.index')} active={route().current('projects.*')}>
                                    Projects
                                </NavLink>
                                <NavLink href={route('expenses.index')} active={route().current('expenses.*')}>
                                    Expenses
                                </NavLink>
                                <NavLink href={route('workforce.index')} active={route().current('workforce.*') || route().current('attendance.*')}>
                                    Workforce
                                </NavLink>
                                <NavLink href={route('payroll.index')} active={route().current('payroll.*') || route().current('advances.*')}>
                                    Payroll
                                </NavLink>
                                <NavLink href={route('finance.invoices')} active={route().current('finance.*')}>
                                    Finance
                                </NavLink>
                                <NavLink href={route('masters.clients')} active={route().current('masters.*')}>
                                    Contacts
                                </NavLink>
                                <NavLink href={route('reports.index')} active={route().current('reports.*')}>
                                    Reports
                                </NavLink>
                                <NavLink href={route('settings.index')} active={route().current('settings.*')}>
                                    Settings
                                </NavLink>
                                {user.role === 'admin' && (
                                    <NavLink href={route('users.index')} active={route().current('users.*')}>
                                        Staff
                                    </NavLink>
                                )}
                            </div>
                        </div>

                        {/* User Profile & Role Tag */}
                        <div className="hidden sm:flex items-center space-x-4">
                            <span className="text-xs uppercase font-bold px-2 py-1 rounded bg-slate-100 text-slate-600 border border-slate-200">
                                {user.role}
                            </span>
                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button
                                        type="button"
                                        className="inline-flex items-center rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none"
                                    >
                                        {user.name}
                                        <svg className="-me-0.5 ms-2 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                </Dropdown.Trigger>

                                <Dropdown.Content>
                                    <Dropdown.Link href={route('profile.edit')}>Profile</Dropdown.Link>
                                    <Dropdown.Link href={route('logout')} method="post" as="button">
                                        Log Out
                                    </Dropdown.Link>
                                </Dropdown.Content>
                            </Dropdown>
                        </div>

                        {/* Mobile Hamburger */}
                        <div className="-me-2 flex items-center lg:hidden">
                            <button
                                onClick={() => setShowingNavigationDropdown((prev) => !prev)}
                                className="inline-flex items-center justify-center rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus:outline-none"
                            >
                                <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                                    <path
                                        className={!showingNavigationDropdown ? 'inline-flex' : 'hidden'}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M4 6h16M4 12h16M4 18h16"
                                    />
                                    <path
                                        className={showingNavigationDropdown ? 'inline-flex' : 'hidden'}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Navigation Menu */}
                <div className={(showingNavigationDropdown ? 'block' : 'hidden') + ' lg:hidden border-t border-slate-200'}>
                    <div className="space-y-1 pb-3 pt-2">
                        <ResponsiveNavLink href={route('dashboard')} active={route().current('dashboard')}>Dashboard</ResponsiveNavLink>
                        <ResponsiveNavLink href={route('projects.index')} active={route().current('projects.*')}>Projects</ResponsiveNavLink>
                        <ResponsiveNavLink href={route('expenses.index')} active={route().current('expenses.*')}>Expenses</ResponsiveNavLink>
                        <ResponsiveNavLink href={route('workforce.index')} active={route().current('workforce.*')}>Workforce</ResponsiveNavLink>
                        <ResponsiveNavLink href={route('attendance.index')} active={route().current('attendance.*')}>Daily Attendance</ResponsiveNavLink>
                        <ResponsiveNavLink href={route('payroll.index')} active={route().current('payroll.*')}>Payroll</ResponsiveNavLink>
                        <ResponsiveNavLink href={route('advances.index')} active={route().current('advances.*')}>Advances</ResponsiveNavLink>
                        <ResponsiveNavLink href={route('finance.invoices')} active={route().current('finance.*')}>Finance</ResponsiveNavLink>
                        <ResponsiveNavLink href={route('masters.clients')} active={route().current('masters.*')}>Contacts</ResponsiveNavLink>
                        <ResponsiveNavLink href={route('reports.index')} active={route().current('reports.*')}>Reports</ResponsiveNavLink>
                        <ResponsiveNavLink href={route('settings.index')} active={route().current('settings.*')}>Settings</ResponsiveNavLink>
                        {user.role === 'admin' && (
                            <ResponsiveNavLink href={route('users.index')} active={route().current('users.*')}>Staff Users</ResponsiveNavLink>
                        )}
                    </div>

                    <div className="border-t border-slate-200 pb-3 pt-4 px-4">
                        <div className="font-medium text-base text-slate-800">{user.name} ({user.role})</div>
                        <div className="font-medium text-sm text-slate-500">{user.email}</div>
                        <div className="mt-3 space-y-1">
                            <ResponsiveNavLink href={route('profile.edit')}>Profile</ResponsiveNavLink>
                            <ResponsiveNavLink method="post" href={route('logout')} as="button">Log Out</ResponsiveNavLink>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Optional Page Header */}
            {header && (
                <header className="bg-white border-b border-slate-200 shadow-sm">
                    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            {/* Page Content */}
            <main className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
