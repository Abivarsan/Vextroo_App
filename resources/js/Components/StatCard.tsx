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
            border: 'border-[#D1D1D1]',
            iconBg: 'bg-[#F0F0F0]',
            iconColor: 'text-[#161616]',
            valueColor: 'text-[#161616]',
        },
        accent: {
            border: 'border-[#DF0A14]/30',
            iconBg: 'bg-[#DF0A14]/10',
            iconColor: 'text-[#DF0A14]',
            valueColor: 'text-[#161616]',
        },
        success: {
            border: 'border-emerald-200',
            iconBg: 'bg-emerald-50',
            iconColor: 'text-emerald-700',
            valueColor: 'text-emerald-700',
        },
        amber: {
            border: 'border-amber-200',
            iconBg: 'bg-amber-50',
            iconColor: 'text-amber-700',
            valueColor: 'text-amber-700',
        },
        danger: {
            border: 'border-red-200',
            iconBg: 'bg-red-50',
            iconColor: 'text-[#DF0A14]',
            valueColor: 'text-[#DF0A14]',
        },
    };

    const currentStyle = variantStyles[variant] || variantStyles.default;

    return (
        <div
            className={`relative overflow-hidden rounded-2xl bg-[#FFFFFF] p-5 shadow-sm border ${currentStyle.border} card-interactive ${className}`}
        >
            <div className="flex items-start justify-between">
                <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#666666]">
                        {title}
                    </span>
                    <div className={`mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums ${currentStyle.valueColor}`}>
                        {value}
                    </div>
                </div>

                <div className={`p-3 rounded-xl border border-black/5 ${currentStyle.iconBg} ${currentStyle.iconColor} shadow-sm`}>
                    <Icon className="w-5 h-5" />
                </div>
            </div>

            {(subtitle || trend) && (
                <div className="mt-3 flex items-center justify-between text-xs text-[#666666]">
                    {subtitle && <span className="truncate">{subtitle}</span>}
                    {trend && (
                        <span
                            className={`font-semibold ml-auto pl-2 ${
                                trend.isPositive ? 'text-emerald-600' : 'text-[#DF0A14]'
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
