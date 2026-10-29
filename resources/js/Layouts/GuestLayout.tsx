import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

interface GuestLayoutProps extends PropsWithChildren {
    showExternalLogo?: boolean;
    showExternalFooter?: boolean;
}

export default function Guest({
    children,
    showExternalLogo = true,
    showExternalFooter = true,
}: GuestLayoutProps) {
    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#F4F6F9] px-4 py-8 text-[#161616] overflow-hidden">
            {/* Optional external brand logo */}
            {showExternalLogo && (
                <div className="mb-8 animate-fade-in flex justify-center">
                    <Link href="/" className="inline-block transition-transform hover:scale-105 active:scale-95" aria-label="Go to Homepage">
                        <ApplicationLogo variant="full" theme="light" />
                    </Link>
                </div>
            )}

            {/* Login / Auth Form Card */}
            <div className="w-full max-w-[420px] sm:max-w-[440px] overflow-hidden rounded-[28px] sm:rounded-[32px] border border-slate-100 bg-[#FFFFFF] p-7 sm:p-9 shadow-[0_10px_40px_rgba(0,0,0,0.06)] text-[#161616] animate-scale-in">
                {children}
            </div>

            {/* Optional external copyright footer */}
            {showExternalFooter && (
                <div className="mt-8 text-center text-xs text-[#666666] animate-fade-in">
                    &copy; {new Date().getFullYear()} Vextroo Group. All rights reserved.
                </div>
            )}
        </div>
    );
}
