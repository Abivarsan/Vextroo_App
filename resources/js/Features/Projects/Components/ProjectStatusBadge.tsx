import React from 'react';

interface Props {
    status: string;
}

export default function ProjectStatusBadge({ status }: Props) {
    const styles: Record<string, string> = {
        Active: 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm',
        Approved: 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm',
        Quoted: 'bg-amber-50 text-amber-700 border border-amber-200 shadow-sm',
        Draft: 'bg-[#F5F5F5] text-[#555555] border border-[#D1D1D1]',
        Completed: 'bg-purple-50 text-purple-700 border border-purple-200 shadow-sm',
        Closed: 'bg-[#F5F5F5] text-[#888888] border border-[#D1D1D1]',
        Cancelled: 'bg-red-50 text-[#DF0A14] border border-red-200',
        'On Hold': 'bg-amber-50 text-amber-800 border border-amber-200',
    };

    const style = styles[status] || 'bg-[#F5F5F5] text-[#555555] border border-[#D1D1D1]';

    return (
        <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${style}`}>
            {status}
        </span>
    );
}
