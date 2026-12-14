import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import SidebarNavigation from '@/Components/Navigation/SidebarNavigation';
import ToastNotification from '@/Components/ToastNotification';
import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, ReactNode, useEffect, useRef, useState } from 'react';
import {
    CalendarCheck,
    FolderKanban,
    LogOut,
    Menu,
    Plus,
    Receipt,
    User,
    X,
} from 'lucide-react';

export default function Authenticated({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const user = usePage().props.auth.user;
    const [showingMobileDrawer, setShowingMobileDrawer] = useState(false);

    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const wasDrawerOpenRef = useRef(false);

    // Prevent background scrolling when mobile drawer is open
    useEffect(() => {
        if (!showingMobileDrawer) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [showingMobileDrawer]);

    // Close mobile drawer on Escape key press
    useEffect(() => {
        if (!showingMobileDrawer) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setShowingMobileDrawer(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [showingMobileDrawer]);

    // Manage focus when opening and closing the mobile drawer
    useEffect(() => {
        if (showingMobileDrawer) {
            wasDrawerOpenRef.current = true;
            closeButtonRef.current?.focus();
        } else if (wasDrawerOpenRef.current) {
            wasDrawerOpenRef.current = false;
            menuButtonRef.current?.focus();
        }
    }, [showingMobileDrawer]);

    const closeMobileDrawer = () => setShowingMobileDrawer(false);

    const renderUserFooter = (onItemClick?: () => void) => (
        <div className="p-3.5 border-t border-[#262626] bg-[#141414] shrink-0">
            <div className="flex items-center justify-between mb-2.5 px-1">
                <div className="truncate mr-2">
                    <div className="text-sm font-bold text-[#FFFFFF] truncate">{user.name}</div>
                    <div className="text-xs text-[#8E8E8E] truncate">{user.email}</div>
                </div>
                <span className="rounded bg-[#202020] border border-[#333333] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#A0A0A0] shrink-0">
                    {user.role}
                </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
                <Link
                    href={route('profile.edit')}
                    onClick={onItemClick}
                    className="flex items-center justify-center min-h-[44px] lg:min-h-0 px-2.5 py-2 rounded-md bg-[#202020] hover:bg-[#2A2A2A] text-xs font-bold text-[#D0D0D0] hover:text-[#FFFFFF] transition-colors border border-[#2E2E2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF0A14]"
                >
                    <User aria-hidden="true" className="w-4 h-4 mr-1.5 shrink-0" />
                    Profile
                </Link>
                <Link
                    href={route('logout')}
                    method="post"
                    as="button"
                    onClick={onItemClick}
                    className="flex items-center justify-center min-h-[44px] lg:min-h-0 px-2.5 py-2 rounded-md bg-[#DF0A14]/10 hover:bg-[#DF0A14]/20 text-xs font-bold text-[#DF0A14] transition-colors border border-[#DF0A14]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF0A14]"
                >
                    <LogOut aria-hidden="true" className="w-4 h-4 mr-1.5 shrink-0" />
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
                        href={route('dashboard')}
                        aria-label="Vextroo Dashboard"
                        className="flex items-center rounded-lg transition-all hover:scale-[1.02] active:scale-95 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF0A14]"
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
                                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#DF0A14] hover:bg-[#B80810] px-3.5 py-2.5 text-sm font-bold text-[#FFFFFF] shadow-sm transition-all active:scale-[0.98] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#161616]"
                            >
                                <Plus aria-hidden="true" className="w-4 h-4" />
                                <span>Quick Action</span>
                            </button>
                        </Dropdown.Trigger>
                        <Dropdown.Content align="left" width="48">
                            <Dropdown.Link
                                href={route('expenses.create')}
                                className="flex items-center space-x-2.5 text-sm font-semibold"
                            >
                                <Receipt aria-hidden="true" className="w-4 h-4 text-amber-500 shrink-0" />
                                <span>Log Site Expense</span>
                            </Dropdown.Link>
                            <Dropdown.Link
                                href={route('attendance.index')}
                                className="flex items-center space-x-2.5 text-sm font-semibold"
                            >
                                <CalendarCheck aria-hidden="true" className="w-4 h-4 text-emerald-500 shrink-0" />
                                <span>Mark Attendance</span>
                            </Dropdown.Link>
                            <Dropdown.Link
                                href={route('projects.create')}
                                className="flex items-center space-x-2.5 text-sm font-semibold"
                            >
                                <FolderKanban aria-hidden="true" className="w-4 h-4 text-blue-400 shrink-0" />
                                <span>New Project</span>
                            </Dropdown.Link>
                        </Dropdown.Content>
                    </Dropdown>
                </div>

                {/* Navigation Links Scroll Container */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-3 scrollbar-thin scrollbar-thumb-[#2E2E2E]">
                    <SidebarNavigation userRole={user.role} idPrefix="desktop" />
                </div>

                {/* Authenticated User Profile & Sign Out */}
                {renderUserFooter()}
            </aside>

            {/* Mobile Minimal Sticky Top Bar (< lg) */}
            <header className="lg:hidden sticky top-0 z-30 h-14 bg-[#161616] border-b border-[#262626] px-4 flex items-center justify-between shadow-md">
                <Link
                    href={route('dashboard')}
                    aria-label="Vextroo Dashboard"
                    className="flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF0A14]"
                >
                    <ApplicationLogo variant="compact" />
                </Link>

                <div className="flex items-center space-x-2">
                    <Dropdown>
                        <Dropdown.Trigger>
                            <button
                                type="button"
                                aria-label="Quick Action"
                                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-lg bg-[#DF0A14] hover:bg-[#B80810] px-3 py-1.5 text-xs font-bold text-[#FFFFFF] shadow-sm transition-all active:scale-95 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
                            >
                                <Plus aria-hidden="true" className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Action</span>
                            </button>
                        </Dropdown.Trigger>
                        <Dropdown.Content align="right" width="48">
                            <Dropdown.Link
                                href={route('expenses.create')}
                                className="flex items-center space-x-2 font-semibold"
                            >
                                <Receipt aria-hidden="true" className="w-4 h-4 text-amber-500 shrink-0" />
                                <span>Log Site Expense</span>
                            </Dropdown.Link>
                            <Dropdown.Link
                                href={route('attendance.index')}
                                className="flex items-center space-x-2 font-semibold"
                            >
                                <CalendarCheck aria-hidden="true" className="w-4 h-4 text-emerald-500 shrink-0" />
                                <span>Mark Attendance</span>
                            </Dropdown.Link>
                            <Dropdown.Link
                                href={route('projects.create')}
                                className="flex items-center space-x-2 font-semibold"
                            >
                                <FolderKanban aria-hidden="true" className="w-4 h-4 text-blue-400 shrink-0" />
                                <span>New Project</span>
                            </Dropdown.Link>
                        </Dropdown.Content>
                    </Dropdown>

                    <button
                        ref={menuButtonRef}
                        type="button"
                        onClick={() => setShowingMobileDrawer(true)}
                        aria-label="Open navigation menu"
                        aria-expanded={showingMobileDrawer}
                        aria-controls="mobile-navigation-drawer"
                        className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg p-2 text-[#E0E0E0] hover:bg-[#242424] hover:text-[#FFFFFF] transition-colors border border-[#333333] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF0A14]"
                    >
                        <Menu aria-hidden="true" className="h-5 w-5" />
                    </button>
                </div>
            </header>

            {/* Mobile Off-Canvas Drawer Backdrop */}
            {showingMobileDrawer && (
                <div
                    aria-hidden="true"
                    className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm transition-opacity duration-200 motion-reduce:transition-none motion-reduce:duration-0 lg:hidden"
                    onClick={closeMobileDrawer}
                />
            )}

            {/* Mobile Off-Canvas Drawer Panel */}
            <div
                id="mobile-navigation-drawer"
                role="dialog"
                aria-modal="true"
                aria-label="Navigation menu"
                aria-hidden={!showingMobileDrawer}
                className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[#161616] border-r border-[#262626] shadow-2xl flex flex-col justify-between transform transition-transform duration-200 ease-out motion-reduce:transition-none motion-reduce:duration-0 lg:hidden ${
                    showingMobileDrawer
                        ? 'translate-x-0 visible'
                        : '-translate-x-full invisible pointer-events-none'
                }`}
            >
                {/* Drawer Header */}
                <div className="h-14 px-4 border-b border-[#262626] flex items-center justify-between bg-[#141414] shrink-0">
                    <Link
                        href={route('dashboard')}
                        onClick={closeMobileDrawer}
                        aria-label="Vextroo Dashboard"
                        className="flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF0A14]"
                    >
                        <ApplicationLogo variant="compact" />
                    </Link>
                    <button
                        ref={closeButtonRef}
                        type="button"
                        onClick={closeMobileDrawer}
                        className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] p-1.5 rounded-lg text-[#888888] hover:text-[#FFFFFF] hover:bg-[#262626] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF0A14]"
                        aria-label="Close navigation menu"
                    >
                        <X aria-hidden="true" className="w-5 h-5" />
                    </button>
                </div>

                {/* Drawer Scrollable Navigation Links */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-3 scrollbar-thin scrollbar-thumb-[#2E2E2E]">
                    <SidebarNavigation
                        userRole={user.role}
                        idPrefix="mobile"
                        onNavigate={closeMobileDrawer}
                    />
                </div>

                {/* Drawer Footer User Card */}
                {renderUserFooter(closeMobileDrawer)}
            </div>

            {/* Main Application Area (offset by lg:pl-72 on desktop) */}
            <div className="lg:pl-72 flex flex-col min-h-screen">
                {/* Optional Page Header */}
                {header && (
                    <header className="relative z-20 border-b border-[#D1D1D1] bg-[#FFFFFF] shadow-sm animate-fade-in">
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
