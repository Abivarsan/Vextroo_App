import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#E0E0E0] bg-ambient-radial px-4 py-8 text-[#161616] overflow-hidden">
            {/* Official Brand Logo */}
            <div className="mb-8 animate-fade-in flex justify-center">
                <Link href="/" className="inline-block transition-transform hover:scale-105 active:scale-95" aria-label="Go to Homepage">
                    <ApplicationLogo variant="full" theme="light" />
                </Link>
            </div>

            {/* Login / Auth Form Card */}
            <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#D1D1D1] bg-[#FFFFFF] p-8 shadow-xl text-[#161616] animate-scale-in">
                {children}
            </div>

            <div className="mt-8 text-center text-xs text-[#666666] animate-fade-in">
                &copy; {new Date().getFullYear()} Vextroo Group. All rights reserved.
            </div>
        </div>
    );
}
