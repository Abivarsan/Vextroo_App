import React from 'react';

interface Props {
    className?: string;
    variant?: 'full' | 'compact' | 'icon';
    showTagline?: boolean;
}

export default function ApplicationLogo({
    className = '',
    variant = 'full',
    showTagline = true,
}: Props) {
    if (variant === 'compact') {
        return (
            <div className={`flex items-center space-x-2.5 ${className}`}>
                <div className="flex items-center tracking-wider font-black text-2xl select-none">
                    <span className="text-[#FFFFFF]">VE</span>
                    <span className="relative inline-block text-[#DF0A14] font-black transform scale-110 mx-0.5">
                        X
                    </span>
                    <span className="text-[#FFFFFF]">TROO</span>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-[#DF0A14]/15 text-[#DF0A14] border border-[#DF0A14]/30">
                    Group
                </span>
            </div>
        );
    }

    if (variant === 'icon') {
        return (
            <div className={`flex items-center justify-center font-black select-none ${className}`}>
                <span className="text-[#FFFFFF]">V</span>
                <span className="text-[#DF0A14] font-black transform scale-110">X</span>
            </div>
        );
    }

    // Default 'full' variant with official stacked layout & tagline
    return (
        <div className={`flex flex-col items-center select-none ${className}`}>
            <div className="flex items-center tracking-widest font-black text-3xl sm:text-4xl">
                <span className="text-[#FFFFFF]">VE</span>
                <span className="relative inline-block text-[#DF0A14] font-black transform scale-110 mx-0.5">
                    X
                </span>
                <span className="text-[#FFFFFF]">TROO</span>
            </div>

            <div className="flex items-center w-full justify-center space-x-3 my-1.5">
                <div className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent to-[#DF0A14]" />
                <span className="text-xs sm:text-sm font-extrabold tracking-[0.35em] text-[#DF0A14] uppercase">
                    G R O U P
                </span>
                <div className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent to-[#DF0A14]" />
            </div>

            {showTagline && (
                <div className="text-[10px] sm:text-xs font-semibold tracking-[0.25em] text-[#E0E0E0] uppercase mt-1">
                    BUILD &bull; TRANSFORM &bull; GROW
                </div>
            )}
        </div>
    );
}
