import React, { useState } from 'react';

interface Props {
    className?: string;
    variant?: 'full' | 'compact' | 'icon';
    showTagline?: boolean;
    theme?: 'dark' | 'light';
    useImage?: boolean;
}

export default function ApplicationLogo({
    className = '',
    variant = 'full',
    showTagline = true,
    theme = 'dark',
    useImage = true,
}: Props) {
    const [imageError, setImageError] = useState(false);

    // Render official graphic logo with transparent background
    if (useImage && !imageError) {
        const logoSrc = theme === 'light' ? '/images/vextroo-logo-dark.png' : '/images/vextroo-logo.png';

        if (variant === 'compact') {
            return (
                <div className={`flex items-center ${className}`}>
                    <img
                        src={logoSrc}
                        alt="Vextroo Group"
                        className="h-8 sm:h-9 w-auto object-contain select-none transition-transform hover:opacity-95"
                        onError={() => setImageError(true)}
                    />
                </div>
            );
        }

        if (variant === 'full') {
            return (
                <div className={`flex items-center justify-center ${className}`}>
                    <img
                        src={logoSrc}
                        alt="Vextroo Group"
                        className="h-10 sm:h-12 w-auto object-contain select-none transition-transform hover:scale-[1.02]"
                        onError={() => setImageError(true)}
                    />
                </div>
            );
        }
    }

    const textColor = theme === 'light' ? 'text-[#161616]' : 'text-[#FFFFFF]';
    const taglineColor = theme === 'light' ? 'text-[#555555]' : 'text-[#E0E0E0]';

    if (variant === 'compact') {
        return (
            <div className={`flex items-center space-x-2.5 ${className}`}>
                <div className="flex items-center tracking-wider font-black text-2xl select-none">
                    <span className={textColor}>VE</span>
                    <span className="relative inline-block text-[#DF0A14] font-black transform scale-110 mx-0.5">
                        X
                    </span>
                    <span className={textColor}>TROO</span>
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
                <span className={textColor}>V</span>
                <span className="text-[#DF0A14] font-black transform scale-110">X</span>
            </div>
        );
    }

    // Default 'full' variant with official stacked layout & tagline
    return (
        <div className={`flex flex-col items-center select-none ${className}`}>
            <div className="flex items-center tracking-widest font-black text-3xl sm:text-4xl">
                <span className={textColor}>VE</span>
                <span className="relative inline-block text-[#DF0A14] font-black transform scale-110 mx-0.5">
                    X
                </span>
                <span className={textColor}>TROO</span>
            </div>

            <div className="flex items-center w-full justify-center space-x-3 my-1.5">
                <div className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent to-[#DF0A14]" />
                <span className="text-xs sm:text-sm font-extrabold tracking-[0.35em] text-[#DF0A14] uppercase">
                    G R O U P
                </span>
                <div className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent to-[#DF0A14]" />
            </div>

            {showTagline && (
                <div className={`text-[10px] sm:text-xs font-semibold tracking-[0.25em] ${taglineColor} uppercase mt-1`}>
                    BUILD &bull; TRANSFORM &bull; GROW
                </div>
            )}
        </div>
    );
}
