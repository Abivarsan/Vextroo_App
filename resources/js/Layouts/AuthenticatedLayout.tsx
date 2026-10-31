import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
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
    FileText,
} from 'lucide-react';

interface SidebarLinkProps {
    href: string;
    active: boolean;
    icon: React.ComponentType<{ className?: string }>;
    children: ReactNode;
    onClick?: () => void;
}

function SidebarLink({ href, active, icon: Icon, children, onClick }: SidebarLinkProps) {
    return (
        <Link
            href={href}
            onClick={onClick}
            className={`group flex items-center space-x-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                active
                    ? 'bg-[#DF0A14] text-[#FFFFFF] shadow-sm'
                    : 'text-[#C5C5C5] hover:text-[#FFFFFF] hover:bg-[#202020]'
            }`}
        >
            <Icon
                className={`w-5 h-5 shrink-0 transition-colors ${
                    active ? 'text-[#FFFFFF]' : 'text-[#888888] group-hover:text-[#FFFFFF]'
                }`}
            />
            <span className="truncate">{children}</span>
        </Link>
    );
}

function SectionHeading({ title }: { title: string }) {
    return (
        <div className="text-xs font-bold uppercase tracking-wider text-[#888888] px-3.5 pt-4 pb-1.5">
            {title}
        </div>
    );
}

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

    const renderNavLinks = (onItemClick?: () => void) => (
        <div className="space-y-4">
            {/* 1. Main Navigation Items */}
            <div>
                <SectionHeading title="Main" />
                <div className="space-y-1">
                    <SidebarLink
                        href={route('dashboard')}
                        active={route().current('dashboard')}
                        icon={LayoutDashboard}
                        onClick={onItemClick}
                    >
                        Dashboard
                    </SidebarLink>
                    <SidebarLink
                        href={route('masters.clients')}
                        active={route().current('masters.clients*')}
                        icon={Users}
                        onClick={onItemClick}
                    >
                        Clients
                    </SidebarLink>
                    <SidebarLink
                        href={route('masters.vendors')}
                        active={route().current('masters.vendors*')}
                        icon={Building2}
                        onClick={onItemClick}
                    >
                        Vendors
                    </SidebarLink>
                </div>
            </div>

            {/* 2. Workforce & Payroll */}
            <div>
                <SectionHeading title="Workforce & Payroll" />
                <div className="space-y-1">
                    <SidebarLink
                        href={route('workforce.index')}
                        active={route().current('workforce.*')}
                        icon={HardHat}
                        onClick={onItemClick}
                    >
                        Worker Roster
                    </SidebarLink>
                    <SidebarLink
                        href={route('attendance.index')}
                        active={route().current('attendance.*')}
                        icon={CalendarCheck}
                        onClick={onItemClick}
                    >
                        Daily Attendance
                    </SidebarLink>
                    <SidebarLink
                        href={route('payroll.index')}
                        active={route().current('payroll.*')}
                        icon={Wallet}
                        onClick={onItemClick}
                    >
                        Payroll Runs
                    </SidebarLink>
                    <SidebarLink
                        href={route('advances.index')}
                        active={route().current('advances.*')}
                        icon={Landmark}
                        onClick={onItemClick}
                    >
                        Salary Advances
                    </SidebarLink>
                </div>
            </div>

            {/* 3. Finance & Reporting */}
            <div>
                <SectionHeading title="Finance & Reporting" />
                <div className="space-y-1">
                    <SidebarLink
                        href={route('finance.invoices')}
                        active={route().current('finance.invoices*')}
                        icon={FileText}
                        onClick={onItemClick}
                    >
                        Client Invoices
                    </SidebarLink>
                    <SidebarLink
                        href={route('finance.receipts')}
                        active={route().current('finance.receipts*')}
                        icon={Receipt}
                        onClick={onItemClick}
                    >
                        Client Receipts
                    </SidebarLink>
                    <SidebarLink
                        href={route('reports.index')}
                        active={route().current('reports.*')}
                        icon={BarChart3}
                        onClick={onItemClick}
                    >
                        Financial Reports
                    </SidebarLink>
                </div>
            </div>

            {/* 4. Manage */}
            <div>
                <SectionHeading title="Manage" />
                <div className="space-y-1">
                    {user.role === 'admin' && (
                        <SidebarLink
                            href={route('users.index')}
                            active={route().current('users.*')}
                            icon={ShieldCheck}
                            onClick={onItemClick}
                        >
                            Staff Accounts
                        </SidebarLink>
                    )}
                    <SidebarLink
                        href={route('settings.index')}
                        active={route().current('settings.*')}
                        icon={Settings}
                        onClick={onItemClick}
                    >
                        Operational &amp; Labor Baseline
                    </SidebarLink>
                </div>
            </div>
        </div>
    );

    const renderUserFooter = (onItemClick?: () => void) => (
        <div className="p-3.5 border-t border-[#262626] bg-[#141414] shrink-0">
            <div className="flex items-center justify-between mb-2.5 px-1">
                <div className="truncate mr-2">
                    <div className="text-sm font-bold text-[#FFFFFF] truncate">{user.name}</div>
                    <div className="text-xs text-[#8E8E8E] truncate">{user.email}</div>
                </div>
                <span className="rounded bg-[#202020] border border-[#333333] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#A0A0A0]">
                    {user.role}
                </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
                <Link
                    href={route('profile.edit')}
                    onClick={onItemClick}
                    className="flex items-center justify-center px-2.5 py-2 rounded-md bg-[#202020] hover:bg-[#2A2A2A] text-xs font-bold text-[#D0D0D0] hover:text-[#FFFFFF] transition-colors border border-[#2E2E2E]"
                >
                    <User className="w-4 h-4 mr-1.5" />
                    Profile
                </Link>
                <Link
                    href={route('logout')}
                    method="post"
                    as="button"
                    onClick={onItemClick}
                    className="flex items-center justify-center px-2.5 py-2 rounded-md bg-[#DF0A14]/10 hover:bg-[#DF0A14]/20 text-xs font-bold text-[#DF0A14] transition-colors border border-[#DF0A14]/30"
                >
                    <LogOut className="w-4 h-4 mr-1.5" />
                    Sign Out
                </Link>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#E0E0E0] text-[#161616] relative selection:bg-[#DF0A14] selection:text-[#FFFFFF]">
            {/* Global Ambient Glow */}
            <div className="pointer-events-none fixed inset-0 z-0 bg-ambient-radial opacity-30" />

            {/* Global Flash Toast Notifications */}
            <ToastNotification />

            {/* Desktop Left Sidebar (Fixed, persistent) */}
            <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 bg-[#161616] border-r border-[#262626] shadow-xl">
                {/* Branding Header */}
                <div className="h-16 flex items-center px-5 border-b border-[#262626] bg-[#141414] shrink-0">
                    <Link
                        href="/dashboard"
                        className="flex items-center transition-all hover:scale-[1.02] active:scale-95"
                    >
                        <ApplicationLogo variant="compact" />
                    </Link>
                </div>

                {/* Quick Action Dropdown */}
                <div className="p-3 border-b border-[#262626]/70 shrink-0">
                    <Dropdown>
                        <Dropdown.Trigger>
                            <button
                                type="button"
                                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#DF0A14] hover:bg-[#B80810] px-3.5 py-2.5 text-sm font-bold text-[#FFFFFF] shadow-sm transition-all active:scale-[0.98]"
                            >
                                <Plus className="w-4 h-4" />
                                <span>Quick Action</span>
                            </button>
                        </Dropdown.Trigger>
                        <Dropdown.Content align="left" width="48">
                            <Dropdown.Link
                                href={route('expenses.create')}
                                className="flex items-center space-x-2.5 text-sm font-semibold"
                            >
                                <Receipt className="w-4.5 h-4.5 text-amber-500" />
                                <span>Log Site Expense</span>
                            </Dropdown.Link>
                            <Dropdown.Link
                                href={route('attendance.index')}
                                className="flex items-center space-x-2.5 text-sm font-semibold"
                            >
                                <CalendarCheck className="w-4.5 h-4.5 text-emerald-500" />
                                <span>Mark Attendance</span>
                            </Dropdown.Link>
                            <Dropdown.Link
                                href={route('projects.create')}
                                className="flex items-center space-x-2.5 text-sm font-semibold"
                            >
                                <FolderKanban className="w-4.5 h-4.5 text-blue-400" />
                                <span>New Project</span>
                            </Dropdown.Link>
                        </Dropdown.Content>
                    </Dropdown>
                </div>

                {/* Navigation Links Scroll Container */}
                <div className="flex-1 overflow-y-auto px-3 py-3 scrollbar-thin scrollbar-thumb-[#2E2E2E]">
                    {renderNavLinks()}
                </div>

                {/* Authenticated User Profile & Sign Out */}
                {renderUserFooter()}
            </aside>

            {/* Mobile Minimal Sticky Top Bar (< lg) */}
            <header className="lg:hidden sticky top-0 z-30 h-14 bg-[#161616] border-b border-[#262626] px-4 flex items-center justify-between shadow-md">
                <Link href="/dashboard" className="flex items-center">
                    <ApplicationLogo variant="compact" />
                </Link>

                <div className="flex items-center space-x-2">
                    <Dropdown>
                        <Dropdown.Trigger>
                            <button
                                type="button"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#DF0A14] hover:bg-[#B80810] px-2.5 py-1.5 text-xs font-bold text-[#FFFFFF] shadow-sm transition-all active:scale-95"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Action</span>
                            </button>
                        </Dropdown.Trigger>
                        <Dropdown.Content align="right" width="48">
                            <Dropdown.Link
                                href={route('expenses.create')}
                                className="flex items-center space-x-2 font-semibold"
                            >
                                <Receipt className="w-4 h-4 text-amber-500" />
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

                    <button
                        type="button"
                        onClick={() => setShowingMobileDrawer(true)}
                        className="inline-flex items-center justify-center rounded-lg p-2 text-[#E0E0E0] hover:bg-[#242424] hover:text-[#FFFFFF] transition-all border border-[#333333]"
                        aria-label="Open navigation menu"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                </div>
            </header>

            {/* Mobile Off-Canvas Drawer Backdrop */}
            {showingMobileDrawer && (
                <div
                    className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm transition-opacity duration-300 lg:hidden"
                    onClick={() => setShowingMobileDrawer(false)}
                />
            )}

            {/* Mobile Off-Canvas Drawer Panel */}
            <div
                className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#161616] border-r border-[#262626] shadow-2xl flex flex-col justify-between transform transition-transform duration-300 ease-out lg:hidden ${
                    showingMobileDrawer ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Drawer Header */}
                <div className="h-14 px-4 border-b border-[#262626] flex items-center justify-between bg-[#141414] shrink-0">
                    <ApplicationLogo variant="compact" />
                    <button
                        type="button"
                        onClick={() => setShowingMobileDrawer(false)}
                        className="p-1.5 rounded-lg text-[#888888] hover:text-[#FFFFFF] hover:bg-[#262626] transition-colors"
                        aria-label="Close navigation menu"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Drawer Scrollable Navigation Links */}
                <div className="flex-1 overflow-y-auto px-3 py-3 scrollbar-thin scrollbar-thumb-[#2E2E2E]">
                    {renderNavLinks(() => setShowingMobileDrawer(false))}
                </div>

                {/* Drawer Footer User Card */}
                {renderUserFooter(() => setShowingMobileDrawer(false))}
            </div>

            {/* Main Application Area (offset by lg:pl-72 on desktop) */}
            <div className="lg:pl-72 flex flex-col min-h-screen">
                {/* Optional Page Header */}
                {header && (
                    <header className="relative z-10 border-b border-[#D1D1D1] bg-[#FFFFFF] shadow-sm animate-fade-in">
                        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                            {header}
                        </div>
                    </header>
                )}

                {/* Main Page Content */}
                <main className="relative z-10 py-6 sm:py-8 flex-1 animate-fade-in">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
