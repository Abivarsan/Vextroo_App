import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { formatCurrency } from '@/utils/formatters';
import { ProjectDetail } from '../../Types/project.types';
import { CalendarCheck, HardHat, Users, Clock } from 'lucide-react';

interface Props {
    project: ProjectDetail;
}

export default function WagesAttendanceTab({ project }: Props) {
    const [showDetailedLogs, setShowDetailedLogs] = useState(false);

    const summary = project.worker_wages_summary ?? [];
    const logs = project.work_logs ?? [];

    const totalDaysWorked = summary.reduce((sum, w) => sum + Number(w.days_worked), 0);
    const totalWagesCalc = summary.reduce((sum, w) => sum + Number(w.total_wages), 0);

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Top Action & Labour Summary Strip */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5E5E5]">
                    <div>
                        <h2 className="text-base sm:text-lg font-extrabold text-[#161616] flex items-center gap-2">
                            <HardHat className="w-5 h-5 text-[#DF0A14]" />
                            <span>Site Workforce &amp; Wages Breakdown</span>
                        </h2>
                        <p className="text-xs text-[#666666] mt-0.5">
                            Worker-by-worker attendance days, daily rates, and total labour costs allocated to {project.project_code}.
                        </p>
                    </div>

                    <Link
                        href={route('attendance.index', { project_id: project.id })}
                        className="inline-flex items-center gap-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-[#DF0A14]/20 transition active:scale-95 shrink-0"
                    >
                        <CalendarCheck className="w-4 h-4" />
                        <span>+ Log Attendance for This Site</span>
                    </Link>
                </div>

                {/* Quick Metric Pills */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5">
                    <div className="rounded-xl bg-[#F8F9FA] border border-[#E5E5E5] p-4 flex items-center gap-3.5">
                        <div className="p-2.5 rounded-xl bg-[#DF0A14]/10 text-[#DF0A14]">
                            <Users className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                                Workers Deployed
                            </div>
                            <div className="text-lg font-black text-[#161616]">
                                {summary.length} Operatives
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl bg-[#F8F9FA] border border-[#E5E5E5] p-4 flex items-center gap-3.5">
                        <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700">
                            <Clock className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                                Total Site Man-Days
                            </div>
                            <div className="text-lg font-black text-[#161616]">
                                {totalDaysWorked} Days
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 flex items-center gap-3.5">
                        <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700">
                            <HardHat className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                                Total Project Wages
                            </div>
                            <div className="text-lg font-black text-emerald-800">
                                {formatCurrency(project.earned_labour_cost || totalWagesCalc)}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Worker Wages Breakdown Table */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#161616]">
                        Worker Earnings Summary ({summary.length})
                    </h3>
                    {logs.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setShowDetailedLogs(!showDetailedLogs)}
                            className="text-xs font-bold text-[#DF0A14] hover:underline"
                        >
                            {showDetailedLogs ? 'Hide Daily Attendance History' : `View All ${logs.length} Daily Attendance Logs →`}
                        </button>
                    )}
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                        <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-bold tracking-wider">
                            <tr>
                                <th className="py-3 px-4 text-left">Worker</th>
                                <th className="py-3 px-4 text-left">Trade</th>
                                <th className="py-3 px-4 text-center">Days Worked</th>
                                <th className="py-3 px-4 text-right">Daily Rate</th>
                                <th className="py-3 px-4 text-right">Total Project Wages</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E5]">
                            {summary.map((w) => (
                                <tr key={w.worker_id} className="hover:bg-[#F9F9F9] transition-colors">
                                    <td className="py-3.5 px-4">
                                        <div className="font-bold text-[#161616]">{w.worker_name}</div>
                                        <div className="font-mono text-[11px] text-[#888888]">{w.worker_code}</div>
                                    </td>
                                    <td className="py-3.5 px-4 text-[#555555] font-medium">
                                        {w.trade_name}
                                    </td>
                                    <td className="py-3.5 px-4 text-center">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                            {w.days_worked} {w.days_worked === 1 ? 'day' : 'days'}
                                        </span>
                                    </td>
                                    <td className="py-3.5 px-4 text-right text-[#555555] font-medium tabular-nums">
                                        {formatCurrency(w.daily_rate)} / day
                                    </td>
                                    <td className="py-3.5 px-4 text-right font-extrabold text-[#161616] tabular-nums">
                                        {formatCurrency(w.total_wages)}
                                    </td>
                                </tr>
                            ))}

                            {summary.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-[#888888]">
                                        No worker attendance or wages recorded for this project yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        {summary.length > 0 && (
                            <tfoot className="bg-[#F8F9FA] border-t-2 border-[#D1D1D1] font-extrabold text-[#161616]">
                                <tr>
                                    <td colSpan={2} className="py-3.5 px-4 text-right uppercase text-xs tracking-wider text-[#555555]">
                                        Total Project Labour Cost:
                                    </td>
                                    <td className="py-3.5 px-4 text-center text-blue-700">
                                        {totalDaysWorked} days
                                    </td>
                                    <td className="py-3.5 px-4"></td>
                                    <td className="py-3.5 px-4 text-right text-base text-emerald-700 tabular-nums">
                                        {formatCurrency(project.earned_labour_cost || totalWagesCalc)}
                                    </td>
                                </tr>
                            </tfoot>
                        )}
                    </table>
                </div>
            </div>

            {/* Optional Expandable Daily Attendance History */}
            {showDetailedLogs && logs.length > 0 && (
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-6 shadow-sm animate-fade-in">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#161616] mb-4">
                        Daily Attendance Log History ({logs.length} Entries)
                    </h3>
                    <div className="overflow-x-auto max-h-96 overflow-y-auto">
                        <table className="min-w-full divide-y divide-[#E5E5E5] text-xs sm:text-sm">
                            <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-semibold sticky top-0">
                                <tr>
                                    <th className="py-2.5 px-4 text-left">Date</th>
                                    <th className="py-2.5 px-4 text-left">Worker</th>
                                    <th className="py-2.5 px-4 text-center">Attendance</th>
                                    <th className="py-2.5 px-4 text-right">Hours</th>
                                    <th className="py-2.5 px-4 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E5E5]">
                                {logs.map((log) => (
                                    <tr key={log.id} className="hover:bg-[#F9F9F9]">
                                        <td className="py-2.5 px-4 font-mono text-xs text-[#555555]">{log.work_date}</td>
                                        <td className="py-2.5 px-4 font-bold text-[#161616]">{log.worker_name}</td>
                                        <td className="py-2.5 px-4 text-center">
                                            <span
                                                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                                    log.attendance_state === 'Present'
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        : log.attendance_state === 'Half Day'
                                                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                                        : 'bg-red-50 text-[#DF0A14] border border-red-200'
                                                }`}
                                            >
                                                {log.attendance_state === 'Present' ? 'Full Day' : log.attendance_state}
                                            </span>
                                        </td>
                                        <td className="py-2.5 px-4 text-right tabular-nums text-[#555555]">
                                            {log.hours}h {log.overtime_hours > 0 ? `(+${log.overtime_hours}h OT)` : ''}
                                        </td>
                                        <td className="py-2.5 px-4 text-center">
                                            <span className="text-[11px] font-semibold text-[#666666]">{log.state}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
