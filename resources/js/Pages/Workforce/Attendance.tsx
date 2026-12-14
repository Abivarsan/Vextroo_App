import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { CalendarCheck, Building2, CheckCircle2, Clock, Users, ArrowLeft } from 'lucide-react';

interface Worker {
    id: number;
    worker_code: string;
    name: string;
}

interface ExistingLog {
    id: number;
    worker: { worker_code: string; name: string };
    project: { project_code: string; title: string };
    attendance_state: string;
    hours: number;
    overtime_hours: number;
    overtime_amount: number;
    state: string;
}

interface Props {
    selectedDate: string;
    selectedProjectId: number | null;
    projects: Array<{ id: number; title: string; project_code: string }>;
    workers: Worker[];
    existingLogs: ExistingLog[];
}

export default function Attendance({ selectedDate, selectedProjectId, projects, workers, existingLogs }: Props) {
    const [date, setDate] = useState(selectedDate);
    const [projectId, setProjectId] = useState(selectedProjectId ? String(selectedProjectId) : (projects[0]?.id ? String(projects[0].id) : ''));

    // Grid states
    const [grid, setGrid] = useState<Record<number, { state: string; hours: number; ot: number; notes: string }>>(() => {
        const initial: Record<number, { state: string; hours: number; ot: number; notes: string }> = {};
        workers.forEach((w) => {
            // Check if existing log exists for this worker on this date
            const existing = existingLogs.find(l => l.worker && l.worker.worker_code === w.worker_code);
            initial[w.id] = {
                state: existing?.attendance_state || 'Present',
                hours: existing ? Number(existing.hours) : 8.0,
                ot: existing ? Number(existing.overtime_hours) : 0.0,
                notes: '',
            };
        });
        return initial;
    });

    const handleDateOrProjectChange = (newDate: string, newPid: string) => {
        router.get(route('attendance.index'), {
            date: newDate,
            project_id: newPid || undefined,
        }, { preserveState: true });
    };

    const handleSaveBulk = () => {
        if (!projectId) {
            alert('Please select a project before saving attendance.');
            return;
        }

        const entries = Object.entries(grid).map(([wid, val]) => ({
            worker_id: parseInt(wid),
            attendance_state: val.state,
            hours: val.hours,
            overtime_hours: val.ot,
            notes: val.notes || null,
        }));

        router.post(route('attendance.bulk'), {
            work_date: date,
            project_id: parseInt(projectId),
            entries: entries,
        });
    };

    const updateGridWorker = (wid: number, field: string, val: any) => {
        setGrid((prev) => ({
            ...prev,
            [wid]: {
                ...prev[wid],
                [field]: val,
                // auto adjust hours if state changes
                ...(field === 'state' && val === 'Absent' ? { hours: 0, ot: 0 } : {}),
                ...(field === 'state' && val === 'Leave' ? { hours: 0, ot: 0 } : {}),
                ...(field === 'state' && val === 'Half Day' ? { hours: 4 } : {}),
                ...(field === 'state' && val === 'Present' ? { hours: 8 } : {}),
            },
        }));
    };

    const handleMarkAllFullDay = () => {
        setGrid((prev) => {
            const next = { ...prev };
            workers.forEach((w) => {
                next[w.id] = {
                    ...(next[w.id] || { ot: 0, notes: '' }),
                    state: 'Present',
                    hours: 8,
                };
            });
            return next;
        });
    };

    const presentCount = Object.values(grid).filter((v) => v.state === 'Present').length;
    const halfDayCount = Object.values(grid).filter((v) => v.state === 'Half Day').length;
    const absentCount = Object.values(grid).filter((v) => v.state === 'Absent' || v.state === 'Leave').length;
    const totalHours = Object.values(grid).reduce((sum, v) => sum + (Number(v.hours) || 0) + (Number(v.ot) || 0), 0);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl sm:text-2xl font-black text-[#161616] tracking-tight">Daily Site Attendance Matrix</h1>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFFFFF] text-[#161616] border border-[#D1D1D1] shadow-sm whitespace-nowrap shrink-0">
                                {workers.length} Workforce
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#666666] mt-1">Record daily labor hours, multi-site allocations, and overtime.</p>
                    </div>
                    <Link
                        href={route('workforce.index')}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#666666] hover:text-[#161616] transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Worker Directory
                    </Link>
                </div>
            }
        >
            <Head title="Daily Site Attendance" />

            <div className="space-y-6 pb-24 md:pb-0 animate-fade-in">
                {/* Site Muster Live Telemetry Chips */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                    <div className="rounded-2xl bg-emerald-50/50 p-4 border border-emerald-200 shadow-sm card-interactive">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Present (Full Day)</div>
                        <div className="text-2xl font-black text-emerald-700 mt-1 tabular-nums">{presentCount}</div>
                    </div>
                    <div className="rounded-2xl bg-blue-50/50 p-4 border border-blue-200 shadow-sm card-interactive">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Half Day</div>
                        <div className="text-2xl font-black text-blue-700 mt-1 tabular-nums">{halfDayCount}</div>
                    </div>
                    <div className="rounded-2xl bg-red-50/50 p-4 border border-red-200 shadow-sm card-interactive">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#DF0A14]">Absent / Leave</div>
                        <div className="text-2xl font-black text-[#DF0A14] mt-1 tabular-nums">{absentCount}</div>
                    </div>
                    <div className="rounded-2xl bg-[#FFFFFF] p-4 border border-[#D1D1D1] shadow-sm card-interactive">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">Total Hours Logged</div>
                        <div className="text-2xl font-black text-[#161616] mt-1 tabular-nums">{totalHours.toFixed(1)} hrs</div>
                    </div>
                </div>

                {/* Date & Project Selection Toolbar */}
                <div className="bg-[#FFFFFF] p-4 sm:p-5 rounded-2xl border border-[#D1D1D1] shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center flex-1">
                        <div>
                            <label className="block text-[11px] font-bold uppercase text-[#666666] mb-1 tracking-wider">Work Date</label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => {
                                    setDate(e.target.value);
                                    handleDateOrProjectChange(e.target.value, projectId);
                                }}
                                className="w-full sm:w-auto bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-base sm:text-sm font-bold focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2 px-3"
                            />
                        </div>

                        <div className="flex-1 max-w-md">
                            <label className="block text-[11px] font-bold uppercase text-[#666666] mb-1 tracking-wider">Site / Project Allocation</label>
                            <select
                                value={projectId}
                                onChange={(e) => {
                                    setProjectId(e.target.value);
                                    handleDateOrProjectChange(date, e.target.value);
                                }}
                                className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-base sm:text-sm font-bold focus:ring-1 focus:ring-[#161616] focus:border-[#161616] py-2 px-3"
                            >
                                <option value="">Select Project</option>
                                {projects.map((p) => (
                                    <option key={p.id} value={p.id}>{p.project_code} - {p.title}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={handleMarkAllFullDay}
                            className="inline-flex items-center justify-center gap-1.5 bg-[#F5F5F5] hover:bg-[#EBEBEB] text-[#161616] border border-[#D1D1D1] font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition active:scale-95"
                        >
                            ✓ Mark All Full Day
                        </button>
                        <button
                            onClick={handleSaveBulk}
                            className="inline-flex items-center justify-center gap-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] font-bold text-sm px-6 py-2.5 rounded-xl shadow-md shadow-[#DF0A14]/20 transition active:scale-95"
                        >
                            <CheckCircle2 className="w-4 h-4" />
                            Save Attendance Matrix
                        </button>
                    </div>
                </div>

                {/* Attendance Grid */}
                <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl shadow-sm overflow-hidden mb-8">
                    <div className="px-4 sm:px-5 py-3.5 bg-[#F5F5F5] border-b border-[#D1D1D1] flex flex-wrap justify-between items-center gap-2">
                        <h2 className="text-xs font-bold text-[#161616] uppercase tracking-wider">
                            Active Worker Attendance Logging ({workers.length} workers)
                        </h2>
                        <span className="text-xs text-[#666666] font-medium whitespace-nowrap">
                            Date: <strong className="text-[#161616]">{date}</strong>
                        </span>
                    </div>

                    {/* Mobile Worker Cards (shares single grid state with desktop table) */}
                    <div className="md:hidden divide-y divide-[#E5E5E5]">
                        {workers.map((w) => {
                            const row = grid[w.id] || { state: 'Present', hours: 8, ot: 0, notes: '' };
                            return (
                                <div key={`m-${w.id}`} className="p-4 space-y-3 bg-[#FFFFFF]">
                                    <div className="flex items-center justify-between gap-2 min-w-0">
                                        <div className="min-w-0">
                                            <span className="inline-block font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#F5F5F5] border border-[#D1D1D1] text-[#161616]">
                                                {w.worker_code}
                                            </span>
                                            <div className="font-bold text-sm text-[#161616] mt-1 break-words">
                                                {w.name}
                                            </div>
                                        </div>
                                        <span className="text-xs font-bold text-[#666666] tabular-nums whitespace-nowrap shrink-0">
                                            {(Number(row.hours) + Number(row.ot)).toFixed(1)}h total
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#F5F5F5] p-1 border border-[#E0E0E0]">
                                        <button
                                            type="button"
                                            onClick={() => updateGridWorker(w.id, 'state', 'Present')}
                                            className={`min-h-[44px] px-2 py-2 rounded-lg text-xs font-bold transition ${
                                                row.state === 'Present'
                                                    ? 'bg-emerald-600 text-white shadow-sm'
                                                    : 'text-[#555555] hover:text-[#161616] hover:bg-white/70'
                                            }`}
                                        >
                                            ✓ Full Day
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => updateGridWorker(w.id, 'state', 'Half Day')}
                                            className={`min-h-[44px] px-2 py-2 rounded-lg text-xs font-bold transition ${
                                                row.state === 'Half Day'
                                                    ? 'bg-blue-600 text-white shadow-sm'
                                                    : 'text-[#555555] hover:text-[#161616] hover:bg-white/70'
                                            }`}
                                        >
                                            ½ Half
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => updateGridWorker(w.id, 'state', 'Absent')}
                                            className={`min-h-[44px] px-2 py-2 rounded-lg text-xs font-bold transition ${
                                                row.state === 'Absent' || row.state === 'Leave'
                                                    ? 'bg-[#DF0A14] text-white shadow-sm'
                                                    : 'text-[#555555] hover:text-[#161616] hover:bg-white/70'
                                            }`}
                                        >
                                            ✕ Absent
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2.5">
                                        <div>
                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#666666] mb-1">
                                                Regular Hrs
                                            </label>
                                            <input
                                                type="number"
                                                inputMode="decimal"
                                                step="0.5"
                                                min="0"
                                                max="24"
                                                value={row.hours}
                                                onChange={(e) => updateGridWorker(w.id, 'hours', parseFloat(e.target.value) || 0)}
                                                className="w-full text-center bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-base font-semibold py-2 px-2.5 focus:ring-[#161616] focus:border-[#161616]"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#666666] mb-1">
                                                Overtime Hrs
                                            </label>
                                            <input
                                                type="number"
                                                inputMode="decimal"
                                                step="0.5"
                                                min="0"
                                                max="12"
                                                value={row.ot}
                                                onChange={(e) => updateGridWorker(w.id, 'ot', parseFloat(e.target.value) || 0)}
                                                className="w-full text-center bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-base font-semibold py-2 px-2.5 focus:ring-[#161616] focus:border-[#161616]"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#666666] mb-1">
                                            Notes
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Remarks..."
                                            value={row.notes}
                                            onChange={(e) => updateGridWorker(w.id, 'notes', e.target.value)}
                                            className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-base py-2 px-3 focus:ring-[#161616] focus:border-[#161616]"
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Desktop Attendance Matrix */}
                    <div
                        tabIndex={0}
                        aria-label="Daily site attendance matrix table"
                        className="hidden md:block overflow-x-auto focus:outline-none focus:ring-2 focus:ring-[#161616]/20"
                    >
                        <table className="min-w-full divide-y divide-[#E5E5E5] text-sm">
                            <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-semibold tracking-wider">
                                <tr>
                                    <th className="px-4 py-3 text-left">Worker Code</th>
                                    <th className="px-4 py-3 text-left">Worker Name</th>
                                    <th className="px-4 py-3 text-center">Attendance State</th>
                                    <th className="px-4 py-3 text-center">Regular Hours</th>
                                    <th className="px-4 py-3 text-center">Overtime Hours</th>
                                    <th className="px-4 py-3 text-left">Notes</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E5E5]">
                                {workers.map((w) => {
                                    const row = grid[w.id] || { state: 'Present', hours: 8, ot: 0, notes: '' };
                                    return (
                                        <tr key={w.id} className="hover:bg-[#F9F9F9] transition-colors">
                                            <td className="px-4 py-3 font-mono font-bold text-[#161616]">{w.worker_code}</td>
                                            <td className="px-4 py-3 font-semibold text-[#161616]">{w.name}</td>
                                            <td className="px-4 py-3 text-center">
                                                <div className="inline-flex items-center rounded-xl bg-[#F5F5F5] p-1 border border-[#E0E0E0] gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => updateGridWorker(w.id, 'state', 'Present')}
                                                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                                                            row.state === 'Present'
                                                                ? 'bg-emerald-600 text-white shadow-sm'
                                                                : 'text-[#555555] hover:text-[#161616] hover:bg-white/70'
                                                        }`}
                                                    >
                                                        ✓ Full Day
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => updateGridWorker(w.id, 'state', 'Half Day')}
                                                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                                                            row.state === 'Half Day'
                                                                ? 'bg-blue-600 text-white shadow-sm'
                                                                : 'text-[#555555] hover:text-[#161616] hover:bg-white/70'
                                                        }`}
                                                    >
                                                        ½ Half Day
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => updateGridWorker(w.id, 'state', 'Absent')}
                                                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                                                            row.state === 'Absent' || row.state === 'Leave'
                                                                ? 'bg-[#DF0A14] text-white shadow-sm'
                                                                : 'text-[#555555] hover:text-[#161616] hover:bg-white/70'
                                                        }`}
                                                    >
                                                        ✕ Absent
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <input
                                                    type="number"
                                                    step="0.5"
                                                    min="0"
                                                    max="24"
                                                    value={row.hours}
                                                    onChange={(e) => updateGridWorker(w.id, 'hours', parseFloat(e.target.value) || 0)}
                                                    className="w-20 text-center bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-semibold py-1 focus:ring-[#161616] focus:border-[#161616]"
                                                />
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <input
                                                    type="number"
                                                    step="0.5"
                                                    min="0"
                                                    max="12"
                                                    value={row.ot}
                                                    onChange={(e) => updateGridWorker(w.id, 'ot', parseFloat(e.target.value) || 0)}
                                                    className="w-20 text-center bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] rounded-xl text-sm font-semibold py-1 focus:ring-[#161616] focus:border-[#161616]"
                                                />
                                            </td>
                                            <td className="px-4 py-3">
                                                <input
                                                    type="text"
                                                    placeholder="Remarks..."
                                                    value={row.notes}
                                                    onChange={(e) => updateGridWorker(w.id, 'notes', e.target.value)}
                                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] text-[#161616] placeholder:text-[#888888] rounded-xl text-xs py-1 focus:ring-[#161616] focus:border-[#161616]"
                                                />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Existing Logs for this date */}
                {existingLogs.length > 0 && (
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-2xl p-5 shadow-sm">
                        <h3 className="text-sm font-bold text-[#161616] uppercase mb-3 tracking-wider">
                            Confirmed Work Logs for {date}
                        </h3>
                        <div
                            tabIndex={0}
                            aria-label="Confirmed work logs table"
                            className="overflow-x-auto focus:outline-none focus:ring-2 focus:ring-[#161616]/20 rounded-xl"
                        >
                            <table className="min-w-full divide-y divide-[#E5E5E5] text-xs">
                                <thead className="bg-[#F5F5F5] text-[#666666] uppercase tracking-wider font-semibold">
                                    <tr>
                                        <th className="py-2.5 px-3 text-left">Worker</th>
                                        <th className="py-2.5 px-3 text-left">Project</th>
                                        <th className="py-2.5 px-3 text-center">Attendance</th>
                                        <th className="py-2.5 px-3 text-center">Hours</th>
                                        <th className="py-2.5 px-3 text-center">Overtime</th>
                                        <th className="py-2.5 px-3 text-center">State</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E5E5E5]">
                                    {existingLogs.map((log) => (
                                        <tr key={log.id} className="hover:bg-[#F9F9F9] transition-colors">
                                            <td className="py-2.5 px-3 font-medium text-[#161616]">{log.worker.name} ({log.worker.worker_code})</td>
                                            <td className="py-2.5 px-3 text-[#666666]">{log.project.project_code}</td>
                                            <td className="py-2.5 px-3 text-center font-bold text-[#161616]">{log.attendance_state}</td>
                                            <td className="py-2.5 px-3 text-center text-[#666666]">{log.hours}h</td>
                                            <td className="py-2.5 px-3 text-center text-[#666666]">{log.overtime_hours}h</td>
                                            <td className="py-2.5 px-3 text-center">
                                                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                                                    {log.state}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Scoped Mobile Sticky Save Action Bar */}
            <div className="md:hidden fixed inset-x-0 bottom-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-sm border-t border-[#D1D1D1] px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
                <button
                    type="button"
                    onClick={handleSaveBulk}
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] font-bold text-sm px-5 py-2.5 rounded-xl shadow-md shadow-[#DF0A14]/20 transition active:scale-[0.98]"
                >
                    <CheckCircle2 className="w-4 h-4" />
                    Save Attendance Matrix ({totalHours.toFixed(1)} hrs)
                </button>
            </div>
        </AuthenticatedLayout>
    );
}
