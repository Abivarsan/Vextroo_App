import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#161616] bg-ambient-radial px-4 py-8 text-[#FFFFFF] overflow-hidden">
            <div className="mb-6 animate-fade-in">
                <Link href="/" className="inline-block transition-transform hover:scale-105">
                    <ApplicationLogo variant="full" />
                </Link>
            </div>

            <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#2E2E2E] bg-gradient-to-b from-[#202020] to-[#181818] p-8 shadow-2xl shadow-black/60 animate-scale-in">
                {children}
            </div>

            <div className="mt-8 text-center text-xs text-[#8A8A8A] animate-fade-in">
                &copy; {new Date().getFullYear()} Vextroo Group. All rights reserved.
            </div>
        </div>
    );
}
