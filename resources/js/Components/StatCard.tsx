import React, { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: LucideIcon;
    trend?: {
        value: string;
        isPositive?: boolean;
    };
    variant?: 'default' | 'accent' | 'success' | 'amber' | 'danger';
    className?: string;
}

export default function StatCard({
    title,
    value,
    subtitle,
    icon: Icon,
    trend,
    variant = 'default',
    className = '',
}: StatCardProps) {
    const variantStyles = {
        default: {
            border: 'border-[#2E2E2E]',
            iconBg: 'bg-[#242424]',
            iconColor: 'text-[#E0E0E0]',
            valueColor: 'text-[#FFFFFF]',
        },
        accent: {
            border: 'border-[#DF0A14]/30',
            iconBg: 'bg-[#DF0A14]/15',
            iconColor: 'text-[#DF0A14]',
            valueColor: 'text-[#FFFFFF]',
        },
        success: {
            border: 'border-emerald-800/40',
            iconBg: 'bg-emerald-950/60',
            iconColor: 'text-emerald-400',
            valueColor: 'text-emerald-400',
        },
        amber: {
            border: 'border-amber-800/40',
            iconBg: 'bg-amber-950/60',
            iconColor: 'text-amber-400',
            valueColor: 'text-amber-400',
        },
        danger: {
            border: 'border-red-800/40',
            iconBg: 'bg-red-950/60',
            iconColor: 'text-[#FF4D4D]',
            valueColor: 'text-[#FF4D4D]',
        },
    };

    const currentStyle = variantStyles[variant] || variantStyles.default;

    return (
        <div
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#202020] to-[#181818] p-5 shadow-lg shadow-black/40 border ${currentStyle.border} card-interactive ${className}`}
        >
            <div className="flex items-start justify-between">
                <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8A8A8A]">
                        {title}
                    </span>
                    <div className={`mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums ${currentStyle.valueColor}`}>
                        {value}
                    </div>
                </div>

                <div className={`p-3 rounded-xl border border-white/5 ${currentStyle.iconBg} ${currentStyle.iconColor} shadow-inner`}>
                    <Icon className="w-5 h-5" />
                </div>
            </div>

            {(subtitle || trend) && (
                <div className="mt-3 flex items-center justify-between text-xs text-[#8A8A8A]">
                    {subtitle && <span className="truncate">{subtitle}</span>}
                    {trend && (
                        <span
                            className={`font-semibold ml-auto pl-2 ${
                                trend.isPositive ? 'text-emerald-400' : 'text-[#FF4D4D]'
                            }`}
                        >
                            {trend.value}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
