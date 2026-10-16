import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import ToastNotification from '@/Components/ToastNotification';
import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, ReactNode, useState, useEffect } from 'react';
import {
    LayoutDashboard,
    FolderKanban,
    Receipt,
    HardHat,
    CalendarCheck,
    Wallet,
    Landmark,
    Users,
    BarChart3,
    Settings,
    ShieldCheck,
    Menu,
    X,
    User,
    LogOut,
} from 'lucide-react';

export default function Authenticated({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const user = usePage().props.auth.user;
    const [showingMobileDrawer, setShowingMobileDrawer] = useState(false);

    // Prevent background scrolling when mobile drawer is open
    useEffect(() => {
        if (showingMobileDrawer) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [showingMobileDrawer]);

    return (
        <div className="min-h-screen bg-[#161616] text-[#FFFFFF] relative selection:bg-[#DF0A14] selection:text-[#FFFFFF]">
            {/* Global Ambient Glow */}
            <div className="pointer-events-none fixed inset-0 z-0 bg-ambient-radial opacity-70" />

            {/* Global Flash Toast Notifications */}
            <ToastNotification />

            {/* Top Navigation Bar */}
            <nav className="sticky top-0 z-30 border-b border-[#2E2E2E] bg-[#161616]/85 backdrop-blur-md shadow-lg shadow-black/20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between">
                        <div className="flex items-center space-x-6">
                            {/* Logo */}
                            <Link href="/dashboard" className="flex items-center transition-all hover:scale-[1.02] active:scale-95">
                                <ApplicationLogo variant="compact" />
                            </Link>

                            {/* Desktop Nav Items */}
                            <div className="hidden items-center space-x-1 lg:flex">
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
                        <div className="hidden items-center space-x-3 sm:flex">
                            <span className="rounded-lg border border-[#2E2E2E] bg-[#242424] px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#E0E0E0] shadow-sm">
                                {user.role}
                            </span>
                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button
                                        type="button"
                                        className="inline-flex items-center rounded-lg border border-[#383838] bg-[#1E1E1E] px-3.5 py-1.5 text-sm font-semibold text-[#FFFFFF] shadow-sm transition-all hover:bg-[#282828] hover:border-[#484848] focus:outline-none focus:ring-2 focus:ring-[#DF0A14] active:scale-[0.98]"
                                    >
                                        <span className="truncate max-w-[140px]">{user.name}</span>
                                        <svg className="-me-0.5 ms-2 h-4 w-4 text-[#E0E0E0]" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                </Dropdown.Trigger>

                                <Dropdown.Content>
                                    <Dropdown.Link href={route('profile.edit')} className="flex items-center space-x-2">
                                        <User className="w-4 h-4 text-[#8A8A8A]" />
                                        <span>User Profile</span>
                                    </Dropdown.Link>
                                    <Dropdown.Link href={route('logout')} method="post" as="button" className="flex items-center space-x-2 text-[#FF4D4D]">
                                        <LogOut className="w-4 h-4" />
                                        <span>Log Out</span>
                                    </Dropdown.Link>
                                </Dropdown.Content>
                            </Dropdown>
                        </div>

                        {/* Mobile Hamburger Button */}
                        <div className="-me-2 flex items-center lg:hidden">
                            <button
                                type="button"
                                onClick={() => setShowingMobileDrawer(true)}
                                className="inline-flex items-center justify-center rounded-xl p-2.5 text-[#E0E0E0] hover:bg-[#242424] hover:text-[#FFFFFF] focus:outline-none active:scale-90 transition-all border border-transparent hover:border-[#383838]"
                                aria-label="Open mobile navigation menu"
                            >
                                <Menu className="h-6 w-6" />
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Mobile Off-Canvas Drawer Backdrop */}
            {showingMobileDrawer && (
                <div
                    className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm transition-opacity duration-300 lg:hidden"
                    onClick={() => setShowingMobileDrawer(false)}
                />
            )}

            {/* Mobile Off-Canvas Drawer Panel */}
            <div
                className={`fixed inset-y-0 left-0 z-50 w-full max-w-xs bg-[#1E1E1E] border-r border-[#2E2E2E] shadow-2xl flex flex-col justify-between transform transition-transform duration-300 ease-out lg:hidden ${
                    showingMobileDrawer ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Drawer Header */}
                <div className="p-4 border-b border-[#2E2E2E] flex items-center justify-between bg-[#161616]">
                    <ApplicationLogo variant="compact" />
                    <button
                        type="button"
                        onClick={() => setShowingMobileDrawer(false)}
                        className="p-2 rounded-lg text-[#8A8A8A] hover:text-[#FFFFFF] hover:bg-[#242424] transition-colors"
                        aria-label="Close mobile navigation menu"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Drawer Links Navigation */}
                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    {/* Operations Group */}
                    <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A8A8A] px-3 mb-2">
                            Operations
                        </div>
                        <div className="space-y-1">
                            <ResponsiveNavLink
                                href={route('dashboard')}
                                active={route().current('dashboard')}
                                icon={LayoutDashboard}
                                onClick={() => setShowingMobileDrawer(false)}
                            >
                                Dashboard
                            </ResponsiveNavLink>
                            <ResponsiveNavLink
                                href={route('projects.index')}
                                active={route().current('projects.*')}
                                icon={FolderKanban}
                                onClick={() => setShowingMobileDrawer(false)}
                            >
                                Projects
                            </ResponsiveNavLink>
                            <ResponsiveNavLink
                                href={route('expenses.index')}
                                active={route().current('expenses.*')}
                                icon={Receipt}
                                onClick={() => setShowingMobileDrawer(false)}
                            >
                                Expenses
                            </ResponsiveNavLink>
                        </div>
                    </div>

                    {/* Labor & Wages Group */}
                    <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A8A8A] px-3 mb-2">
                            Workforce &amp; Payroll
                        </div>
                        <div className="space-y-1">
                            <ResponsiveNavLink
                                href={route('workforce.index')}
                                active={route().current('workforce.*')}
                                icon={HardHat}
                                onClick={() => setShowingMobileDrawer(false)}
                            >
                                Worker Roster
                            </ResponsiveNavLink>
                            <ResponsiveNavLink
                                href={route('attendance.index')}
                                active={route().current('attendance.*')}
                                icon={CalendarCheck}
                                onClick={() => setShowingMobileDrawer(false)}
                            >
                                Daily Attendance
                            </ResponsiveNavLink>
                            <ResponsiveNavLink
                                href={route('payroll.index')}
                                active={route().current('payroll.*')}
                                icon={Wallet}
                                onClick={() => setShowingMobileDrawer(false)}
                            >
                                Payroll Runs
                            </ResponsiveNavLink>
                            <ResponsiveNavLink
                                href={route('advances.index')}
                                active={route().current('advances.*')}
                                icon={Landmark}
                                onClick={() => setShowingMobileDrawer(false)}
                            >
                                Salary Advances
                            </ResponsiveNavLink>
                        </div>
                    </div>

                    {/* Commercial & Accounting Group */}
                    <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A8A8A] px-3 mb-2">
                            Finance &amp; Reporting
                        </div>
                        <div className="space-y-1">
                            <ResponsiveNavLink
                                href={route('finance.invoices')}
                                active={route().current('finance.*')}
                                icon={Landmark}
                                onClick={() => setShowingMobileDrawer(false)}
                            >
                                Client Invoices &amp; Receipts
                            </ResponsiveNavLink>
                            <ResponsiveNavLink
                                href={route('masters.clients')}
                                active={route().current('masters.*')}
                                icon={Users}
                                onClick={() => setShowingMobileDrawer(false)}
                            >
                                Clients &amp; Vendors
                            </ResponsiveNavLink>
                            <ResponsiveNavLink
                                href={route('reports.index')}
                                active={route().current('reports.*')}
                                icon={BarChart3}
                                onClick={() => setShowingMobileDrawer(false)}
                            >
                                Intelligence Reports
                            </ResponsiveNavLink>
                        </div>
                    </div>

                    {/* Administration Group */}
                    <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A8A8A] px-3 mb-2">
                            Administration
                        </div>
                        <div className="space-y-1">
                            <ResponsiveNavLink
                                href={route('settings.index')}
                                active={route().current('settings.*')}
                                icon={Settings}
                                onClick={() => setShowingMobileDrawer(false)}
                            >
                                Operational Settings
                            </ResponsiveNavLink>
                            {user.role === 'admin' && (
                                <ResponsiveNavLink
                                    href={route('users.index')}
                                    active={route().current('users.*')}
                                    icon={ShieldCheck}
                                    onClick={() => setShowingMobileDrawer(false)}
                                >
                                    Staff Management
                                </ResponsiveNavLink>
                            )}
                        </div>
                    </div>
                </div>

                {/* Drawer Footer User Bar */}
                <div className="p-4 border-t border-[#2E2E2E] bg-[#161616]">
                    <div className="flex items-center justify-between mb-3">
                        <div className="truncate mr-2">
                            <div className="text-sm font-bold text-[#FFFFFF] truncate">{user.name}</div>
                            <div className="text-xs text-[#8A8A8A] truncate">{user.email}</div>
                        </div>
                        <span className="rounded bg-[#242424] border border-[#2E2E2E] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#DF0A14]">
                            {user.role}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#2E2E2E]/60">
                        <Link
                            href={route('profile.edit')}
                            onClick={() => setShowingMobileDrawer(false)}
                            className="flex items-center justify-center px-3 py-2 rounded-lg bg-[#242424] text-xs font-semibold text-[#FFFFFF] hover:bg-[#2E2E2E] transition-colors"
                        >
                            <User className="w-3.5 h-3.5 mr-1.5" />
                            Profile
                        </Link>
                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="flex items-center justify-center px-3 py-2 rounded-lg bg-red-950/40 text-xs font-semibold text-[#FF4D4D] border border-red-800/40 hover:bg-red-900/60 transition-colors"
                        >
                            <LogOut className="w-3.5 h-3.5 mr-1.5" />
                            Sign Out
                        </Link>
                    </div>
                </div>
            </div>

            {/* Optional Page Header */}
            {header && (
                <header className="relative z-10 border-b border-[#2E2E2E] bg-[#1A1A1A]/90 backdrop-blur-sm shadow-inner animate-fade-in">
                    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            {/* Main Page Content */}
            <main className="relative z-10 py-6 sm:py-8 animate-fade-in">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
