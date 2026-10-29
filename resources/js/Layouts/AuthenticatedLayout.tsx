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
    Plus,
    Building2,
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

    const isWorkforceSection =
        route().current('workforce.*') ||
        route().current('attendance.*') ||
        route().current('payroll.*') ||
        route().current('advances.*');

    const isFinanceSection =
        route().current('finance.*') || route().current('reports.*');

    const isManageSection =
        route().current('masters.*') ||
        route().current('settings.*') ||
        route().current('users.*');

    return (
        <div className="min-h-screen bg-[#E0E0E0] text-[#161616] relative selection:bg-[#DF0A14] selection:text-[#FFFFFF]">
            {/* Global Ambient Glow */}
            <div className="pointer-events-none fixed inset-0 z-0 bg-ambient-radial opacity-30" />

            {/* Global Flash Toast Notifications */}
            <ToastNotification />

            {/* Top Navigation Bar */}
            <nav className="sticky top-0 z-30 border-b border-[#2A2A2A] bg-[#161616] shadow-md">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between">
                        <div className="flex items-center space-x-6">
                            {/* Logo */}
                            <Link
                                href="/dashboard"
                                className="flex items-center transition-all hover:scale-[1.02] active:scale-95"
                            >
                                <ApplicationLogo variant="compact" />
                            </Link>

                            {/* 5 Core Desktop Nav Pillars */}
                            <div className="hidden items-center space-x-1.5 lg:flex">
                                <NavLink
                                    href={route('dashboard')}
                                    active={route().current('dashboard')}
                                >
                                    Dashboard
                                </NavLink>
                                <NavLink
                                    href={route('projects.index')}
                                    active={route().current('projects.*')}
                                >
                                    Projects
                                </NavLink>
                                <NavLink
                                    href={route('expenses.index')}
                                    active={route().current('expenses.*')}
                                >
                                    Expenses
                                </NavLink>
                                <NavLink
                                    href={route('workforce.index')}
                                    active={isWorkforceSection}
                                >
                                    Workforce &amp; Payroll
                                </NavLink>
                                <NavLink
                                    href={route('finance.invoices')}
                                    active={isFinanceSection}
                                >
                                    Finance &amp; Reports
                                </NavLink>
                            </div>
                        </div>

                        {/* Right Controls: Quick Action + Manage + User Profile */}
                        <div className="hidden items-center space-x-2.5 sm:flex">
                            {/* Global + Quick Action Dropdown */}
                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#DF0A14] hover:bg-[#B80810] px-3 py-1.5 text-xs font-bold text-[#FFFFFF] shadow-sm transition-all active:scale-95"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Quick Action</span>
                                    </button>
                                </Dropdown.Trigger>
                                <Dropdown.Content width="48">
                                    <Dropdown.Link
                                        href={route('expenses.create')}
                                        className="flex items-center space-x-2 font-semibold"
                                    >
                                        <Receipt className="w-4 h-4 text-[#DF0A14]" />
                                        <span>Log Site Expense</span>
                                    </Dropdown.Link>
                                    <Dropdown.Link
                                        href={route('attendance.index')}
                                        className="flex items-center space-x-2 font-semibold"
                                    >
                                        <CalendarCheck className="w-4 h-4 text-emerald-500" />
                                        <span>Mark Attendance</span>
                                    </Dropdown.Link>
                                    <Dropdown.Link
                                        href={route('projects.create')}
                                        className="flex items-center space-x-2 font-semibold"
                                    >
                                        <FolderKanban className="w-4 h-4 text-blue-400" />
                                        <span>New Project</span>
                                    </Dropdown.Link>
                                </Dropdown.Content>
                            </Dropdown>

                            {/* Manage / Setup Dropdown */}
                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button
                                        type="button"
                                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-all active:scale-95 ${
                                            isManageSection
                                                ? 'border-[#DF0A14] bg-[#DF0A14]/15 text-[#FFFFFF]'
                                                : 'border-[#383838] bg-[#1E1E1E] text-[#E0E0E0] hover:bg-[#282828]'
                                        }`}
                                    >
                                        <Settings className="w-3.5 h-3.5" />
                                        <span>Manage</span>
                                        <svg
                                            className="-me-0.5 h-3.5 w-3.5 text-[#A0A0A0]"
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    </button>
                                </Dropdown.Trigger>
                                <Dropdown.Content width="48">
                                    <Dropdown.Link
                                        href={route('masters.clients')}
                                        className="flex items-center space-x-2"
                                    >
                                        <Users className="w-4 h-4 text-[#8A8A8A]" />
                                        <span>Clients Directory</span>
                                    </Dropdown.Link>
                                    <Dropdown.Link
                                        href={route('masters.vendors')}
                                        className="flex items-center space-x-2"
                                    >
                                        <Building2 className="w-4 h-4 text-[#8A8A8A]" />
                                        <span>Vendors &amp; Suppliers</span>
                                    </Dropdown.Link>
                                    <Dropdown.Link
                                        href={route('settings.index')}
                                        className="flex items-center space-x-2"
                                    >
                                        <Settings className="w-4 h-4 text-[#8A8A8A]" />
                                        <span>Categories &amp; Settings</span>
                                    </Dropdown.Link>
                                    {user.role === 'admin' && (
                                        <Dropdown.Link
                                            href={route('users.index')}
                                            className="flex items-center space-x-2"
                                        >
                                            <ShieldCheck className="w-4 h-4 text-[#DF0A14]" />
                                            <span>Staff Accounts</span>
                                        </Dropdown.Link>
                                    )}
                                </Dropdown.Content>
                            </Dropdown>

                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button
                                        type="button"
                                        className="inline-flex items-center rounded-lg border border-[#383838] bg-[#1E1E1E] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] shadow-sm transition-all hover:bg-[#282828] hover:border-[#484848] focus:outline-none focus:ring-2 focus:ring-[#DF0A14] active:scale-[0.98]"
                                    >
                                        <span className="truncate max-w-[120px]">{user.name}</span>
                                        <span className="ml-2 rounded bg-[#2A2A2A] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#DF0A14]">
                                            {user.role}
                                        </span>
                                        <svg
                                            className="-me-0.5 ms-1.5 h-4 w-4 text-[#E0E0E0]"
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    </button>
                                </Dropdown.Trigger>

                                <Dropdown.Content>
                                    <Dropdown.Link
                                        href={route('profile.edit')}
                                        className="flex items-center space-x-2"
                                    >
                                        <User className="w-4 h-4 text-[#8A8A8A]" />
                                        <span>User Profile</span>
                                    </Dropdown.Link>
                                    <Dropdown.Link
                                        href={route('logout')}
                                        method="post"
                                        as="button"
                                        className="flex items-center space-x-2 text-[#FF4D4D]"
                                    >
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

                {/* Contextual Sub-Navigation Bar for grouped sections */}
                {(isWorkforceSection || isFinanceSection || isManageSection) && (
                    <div className="border-t border-[#262626] bg-[#1F1F1F]">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center space-x-2 py-2 overflow-x-auto scrollbar-none">
                            {isWorkforceSection && (
                                <>
                                    <Link
                                        href={route('workforce.index')}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                                            route().current('workforce.*')
                                                ? 'bg-[#DF0A14] text-white shadow-sm'
                                                : 'text-[#BDBDBD] hover:text-white hover:bg-[#2C2C2C]'
                                        }`}
                                    >
                                        <HardHat className="w-3.5 h-3.5" />
                                        <span>Worker Roster</span>
                                    </Link>
                                    <Link
                                        href={route('attendance.index')}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                                            route().current('attendance.*')
                                                ? 'bg-[#DF0A14] text-white shadow-sm'
                                                : 'text-[#BDBDBD] hover:text-white hover:bg-[#2C2C2C]'
                                        }`}
                                    >
                                        <CalendarCheck className="w-3.5 h-3.5" />
                                        <span>Daily Attendance</span>
                                    </Link>
                                    <Link
                                        href={route('payroll.index')}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                                            route().current('payroll.*')
                                                ? 'bg-[#DF0A14] text-white shadow-sm'
                                                : 'text-[#BDBDBD] hover:text-white hover:bg-[#2C2C2C]'
                                        }`}
                                    >
                                        <Wallet className="w-3.5 h-3.5" />
                                        <span>Monthly Payroll</span>
                                    </Link>
                                    <Link
                                        href={route('advances.index')}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                                            route().current('advances.*')
                                                ? 'bg-[#DF0A14] text-white shadow-sm'
                                                : 'text-[#BDBDBD] hover:text-white hover:bg-[#2C2C2C]'
                                        }`}
                                    >
                                        <Landmark className="w-3.5 h-3.5" />
                                        <span>Salary Advances</span>
                                    </Link>
                                </>
                            )}

                            {isFinanceSection && (
                                <>
                                    <Link
                                        href={route('finance.invoices')}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                                            route().current('finance.invoices*')
                                                ? 'bg-[#DF0A14] text-white shadow-sm'
                                                : 'text-[#BDBDBD] hover:text-white hover:bg-[#2C2C2C]'
                                        }`}
                                    >
                                        <Landmark className="w-3.5 h-3.5" />
                                        <span>Client Invoices</span>
                                    </Link>
                                    <Link
                                        href={route('finance.receipts')}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                                            route().current('finance.receipts*')
                                                ? 'bg-[#DF0A14] text-white shadow-sm'
                                                : 'text-[#BDBDBD] hover:text-white hover:bg-[#2C2C2C]'
                                        }`}
                                    >
                                        <Wallet className="w-3.5 h-3.5" />
                                        <span>Client Receipts</span>
                                    </Link>
                                    <Link
                                        href={route('reports.index')}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                                            route().current('reports.*')
                                                ? 'bg-[#DF0A14] text-white shadow-sm'
                                                : 'text-[#BDBDBD] hover:text-white hover:bg-[#2C2C2C]'
                                        }`}
                                    >
                                        <BarChart3 className="w-3.5 h-3.5" />
                                        <span>Financial Reports</span>
                                    </Link>
                                </>
                            )}

                            {isManageSection && (
                                <>
                                    <Link
                                        href={route('masters.clients')}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                                            route().current('masters.clients*')
                                                ? 'bg-[#DF0A14] text-white shadow-sm'
                                                : 'text-[#BDBDBD] hover:text-white hover:bg-[#2C2C2C]'
                                        }`}
                                    >
                                        <Users className="w-3.5 h-3.5" />
                                        <span>Clients</span>
                                    </Link>
                                    <Link
                                        href={route('masters.vendors')}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                                            route().current('masters.vendors*')
                                                ? 'bg-[#DF0A14] text-white shadow-sm'
                                                : 'text-[#BDBDBD] hover:text-white hover:bg-[#2C2C2C]'
                                        }`}
                                    >
                                        <Building2 className="w-3.5 h-3.5" />
                                        <span>Vendors</span>
                                    </Link>
                                    <Link
                                        href={route('settings.index')}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                                            route().current('settings.*')
                                                ? 'bg-[#DF0A14] text-white shadow-sm'
                                                : 'text-[#BDBDBD] hover:text-white hover:bg-[#2C2C2C]'
                                        }`}
                                    >
                                        <Settings className="w-3.5 h-3.5" />
                                        <span>Settings &amp; Categories</span>
                                    </Link>
                                    {user.role === 'admin' && (
                                        <Link
                                            href={route('users.index')}
                                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                                                route().current('users.*')
                                                    ? 'bg-[#DF0A14] text-white shadow-sm'
                                                    : 'text-[#BDBDBD] hover:text-white hover:bg-[#2C2C2C]'
                                            }`}
                                        >
                                            <ShieldCheck className="w-3.5 h-3.5" />
                                            <span>Staff Accounts</span>
                                        </Link>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                )}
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
                className={`fixed inset-y-0 left-0 z-50 w-full max-w-xs bg-[#FFFFFF] border-r border-[#D1D1D1] shadow-2xl flex flex-col justify-between transform transition-transform duration-300 ease-out lg:hidden ${
                    showingMobileDrawer ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Drawer Header */}
                <div className="p-4 border-b border-[#D1D1D1] flex items-center justify-between bg-[#FFFFFF]">
                    <ApplicationLogo variant="compact" theme="light" />
                    <button
                        type="button"
                        onClick={() => setShowingMobileDrawer(false)}
                        className="p-2 rounded-lg text-[#666666] hover:text-[#161616] hover:bg-[#F0F0F0] transition-colors"
                        aria-label="Close mobile navigation menu"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Drawer Links Navigation */}
                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    {/* Operations Group */}
                    <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#666666] px-3 mb-2">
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
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#666666] px-3 mb-2">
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
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#666666] px-3 mb-2">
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
                                href={route('reports.index')}
                                active={route().current('reports.*')}
                                icon={BarChart3}
                                onClick={() => setShowingMobileDrawer(false)}
                            >
                                Financial Reports
                            </ResponsiveNavLink>
                        </div>
                    </div>

                    {/* Administration Group */}
                    <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#666666] px-3 mb-2">
                            Manage &amp; Setup
                        </div>
                        <div className="space-y-1">
                            <ResponsiveNavLink
                                href={route('masters.clients')}
                                active={route().current('masters.*')}
                                icon={Users}
                                onClick={() => setShowingMobileDrawer(false)}
                            >
                                Clients &amp; Vendors
                            </ResponsiveNavLink>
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
                <div className="p-4 border-t border-[#D1D1D1] bg-[#F8F8F8]">
                    <div className="flex items-center justify-between mb-3">
                        <div className="truncate mr-2">
                            <div className="text-sm font-bold text-[#161616] truncate">{user.name}</div>
                            <div className="text-xs text-[#666666] truncate">{user.email}</div>
                        </div>
                        <span className="rounded bg-[#FFFFFF] border border-[#D1D1D1] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#DF0A14]">
                            {user.role}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#D1D1D1]">
                        <Link
                            href={route('profile.edit')}
                            onClick={() => setShowingMobileDrawer(false)}
                            className="flex items-center justify-center px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#D1D1D1] text-xs font-semibold text-[#161616] hover:bg-[#F0F0F0] transition-colors"
                        >
                            <User className="w-3.5 h-3.5 mr-1.5" />
                            Profile
                        </Link>
                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="flex items-center justify-center px-3 py-2 rounded-lg bg-red-50 text-xs font-semibold text-[#DF0A14] border border-red-200 hover:bg-red-100 transition-colors"
                        >
                            <LogOut className="w-3.5 h-3.5 mr-1.5" />
                            Sign Out
                        </Link>
                    </div>
                </div>
            </div>

            {/* Optional Page Header */}
            {header && (
                <header className="relative z-10 border-b border-[#D1D1D1] bg-[#FFFFFF] shadow-sm animate-fade-in">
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
