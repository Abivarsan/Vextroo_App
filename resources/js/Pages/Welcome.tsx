import ApplicationLogo from '@/Components/ApplicationLogo';
import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';

export default function Welcome({
    auth,
    laravelVersion,
    phpVersion,
}: PageProps<{ laravelVersion: string; phpVersion: string }>) {
    return (
        <>
            <Head title="Vextroo Enterprise Management" />
            <div className="min-h-screen bg-[#161616] text-[#FFFFFF] flex flex-col justify-between selection:bg-[#DF0A14] selection:text-[#FFFFFF]">
                {/* Navbar */}
                <header className="border-b border-[#2E2E2E] bg-[#1E1E1E]/80 backdrop-blur-md sticky top-0 z-50">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                        <Link href="/" className="flex items-center">
                            <ApplicationLogo variant="compact" />
                        </Link>
                        <nav className="flex items-center space-x-3">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-sm font-bold px-5 py-2.5 rounded-lg shadow-sm transition-colors"
                                >
                                    Open Dashboard &rarr;
                                </Link>
                            ) : (
                                <Link
                                    href={route('login')}
                                    className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-sm font-bold px-5 py-2.5 rounded-lg shadow-sm transition-colors"
                                >
                                    Staff Login &rarr;
                                </Link>
                            )}
                        </nav>
                    </div>
                </header>

                {/* Hero Section */}
                <main className="relative flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-20 text-center bg-ambient-radial overflow-hidden">
                    <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#202020] border border-[#383838] text-xs font-bold text-[#E0E0E0] mb-6 shadow-md animate-fade-in">
                        <span className="w-2 h-2 rounded-full bg-[#DF0A14] inline-block animate-pulse"></span>
                        <span className="font-mono uppercase tracking-wider text-[11px]">Construction & Site Financial ERP</span>
                    </div>

                    <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-[#FFFFFF] tracking-tight max-w-5xl leading-tight animate-fade-in">
                        Precision Site Accounting &amp; Project Intelligence
                    </h1>

                    <p className="mt-6 text-base sm:text-lg text-[#8A8A8A] max-w-2xl font-normal leading-relaxed animate-fade-in">
                        End-to-end direct cost tracking, multi-project budget control, site workforce attendance, and automated wage settlement for civil engineering operations.
                    </p>

                    <div className="mt-9 flex flex-col sm:flex-row items-center gap-4 animate-fade-in">
                        {auth.user ? (
                            <Link
                                href={route('dashboard')}
                                className="w-full sm:w-auto bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-base font-bold px-8 py-3.5 rounded-xl shadow-lg shadow-[#DF0A14]/25 transition-all transform hover:-translate-y-0.5 active:scale-95"
                            >
                                Enter System Workspace
                            </Link>
                        ) : (
                            <Link
                                href={route('login')}
                                className="w-full sm:w-auto bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-base font-bold px-8 py-3.5 rounded-xl shadow-lg shadow-[#DF0A14]/25 transition-all transform hover:-translate-y-0.5 active:scale-95"
                            >
                                Sign in to Workspace
                            </Link>
                        )}
                        <Link
                            href={route('login')}
                            className="w-full sm:w-auto bg-[#202020] hover:bg-[#2A2A2A] text-[#FFFFFF] border border-[#383838] text-base font-semibold px-8 py-3.5 rounded-xl transition-all active:scale-95 shadow-sm"
                        >
                            Review Operational FRS
                        </Link>
                    </div>

                    {/* Features Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl w-full mt-24 text-left animate-fade-in">
                        <div className="bg-gradient-to-b from-[#202020] to-[#181818] border border-[#2E2E2E] rounded-2xl p-6 hover:border-[#DF0A14]/50 transition-all duration-200 card-interactive shadow-lg">
                            <div className="w-10 h-10 rounded-xl bg-[#DF0A14]/15 border border-[#DF0A14]/30 flex items-center justify-center text-[#DF0A14] font-black text-sm mb-4">
                                01
                            </div>
                            <h3 className="font-bold text-base text-[#FFFFFF] mb-2">Projects 360° Control</h3>
                            <p className="text-xs text-[#8A8A8A] leading-relaxed">
                                Complete contractual visibility, approved budget baselines, variation orders, and real-time project profitability margins.
                            </p>
                        </div>

                        <div className="bg-gradient-to-b from-[#202020] to-[#181818] border border-[#2E2E2E] rounded-2xl p-6 hover:border-[#DF0A14]/50 transition-all duration-200 card-interactive shadow-lg">
                            <div className="w-10 h-10 rounded-xl bg-[#242424] border border-[#383838] flex items-center justify-center text-[#E0E0E0] font-black text-sm mb-4">
                                02
                            </div>
                            <h3 className="font-bold text-base text-[#FFFFFF] mb-2">Expenses &amp; Procurement</h3>
                            <p className="text-xs text-[#8A8A8A] leading-relaxed">
                                Material, equipment hire, and subcontractor billing with multi-line project allocations, settlement tracking, and audit receipts.
                            </p>
                        </div>

                        <div className="bg-gradient-to-b from-[#202020] to-[#181818] border border-[#2E2E2E] rounded-2xl p-6 hover:border-[#DF0A14]/50 transition-all duration-200 card-interactive shadow-lg">
                            <div className="w-10 h-10 rounded-xl bg-[#242424] border border-[#383838] flex items-center justify-center text-[#E0E0E0] font-black text-sm mb-4">
                                03
                            </div>
                            <h3 className="font-bold text-base text-[#FFFFFF] mb-2">Workforce &amp; Wages</h3>
                            <p className="text-xs text-[#8A8A8A] leading-relaxed">
                                Daily site attendance matrix, multi-site work hour splits, wage rate cards, advance recovery, and monthly payroll disbursement.
                            </p>
                        </div>

                        <div className="bg-gradient-to-b from-[#202020] to-[#181818] border border-[#2E2E2E] rounded-2xl p-6 hover:border-[#DF0A14]/50 transition-all duration-200 card-interactive shadow-lg">
                            <div className="w-10 h-10 rounded-xl bg-[#242424] border border-[#383838] flex items-center justify-center text-[#E0E0E0] font-black text-sm mb-4">
                                04
                            </div>
                            <h3 className="font-bold text-base text-[#FFFFFF] mb-2">Client Billing &amp; Invoices</h3>
                            <p className="text-xs text-[#8A8A8A] leading-relaxed">
                                Certified milestone progress billing, payment receipts ledger, real-time accounts receivable aging, and immutable audit logs.
                            </p>
                        </div>
                    </div>
                </main>

                {/* Footer */}
                <footer className="border-t border-[#2E2E2E] bg-[#1E1E1E] py-8 text-center text-xs text-[#8A8A8A]">
                    <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center space-x-2">
                            <span className="font-bold text-[#FFFFFF]">VEXTROO GROUP</span>
                            <span className="text-[#383838]">&bull;</span>
                            <span className="text-[#E0E0E0] tracking-widest uppercase font-medium">BUILD &bull; TRANSFORM &bull; GROW</span>
                        </div>
                        <div className="text-[#8A8A8A]">
                            Vextroo Web Application &bull; Enterprise Civil Construction ERP
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
