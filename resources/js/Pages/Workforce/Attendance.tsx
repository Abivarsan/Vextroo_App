import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { CalendarCheck, Building2, CheckCircle2, Clock, Users, ArrowLeft } from 'lucide-react';

interface Worker {
    id: number;
    worker_code: string;
    name: string;
    trade?: { name: string };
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
                ...(field === 'state' && val === 'Absent' ? { hours: 0 } : {}),
                ...(field === 'state' && val === 'Leave' ? { hours: 0 } : {}),
                ...(field === 'state' && val === 'Half Day' ? { hours: 4 } : {}),
                ...(field === 'state' && val === 'Present' ? { hours: 8 } : {}),
            },
        }));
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
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-xl sm:text-2xl font-black text-[#FFFFFF] tracking-tight">Daily Site Attendance Matrix</h1>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#242424] text-[#E0E0E0] border border-[#383838]">
                                {workers.length} Workforce
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#8A8A8A] mt-1">Record daily labor hours, multi-site allocations, and overtime.</p>
                    </div>
                    <Link
                        href={route('workforce.index')}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#8A8A8A] hover:text-[#FFFFFF] transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Worker Directory
                    </Link>
                </div>
            }
        >
            <Head title="Daily Site Attendance" />

            <div className="space-y-6 animate-fade-in">
                {/* Site Muster Live Telemetry Chips */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                    <div className="rounded-2xl bg-gradient-to-b from-[#202020] to-[#181818] p-4 border border-emerald-800/40 shadow-lg card-interactive">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-500">Present (Full Day)</div>
                        <div className="text-2xl font-black text-emerald-400 mt-1 tabular-nums">{presentCount}</div>
                    </div>
                    <div className="rounded-2xl bg-gradient-to-b from-[#202020] to-[#181818] p-4 border border-blue-800/40 shadow-lg card-interactive">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-blue-400">Half Day</div>
                        <div className="text-2xl font-black text-blue-400 mt-1 tabular-nums">{halfDayCount}</div>
                    </div>
                    <div className="rounded-2xl bg-gradient-to-b from-[#202020] to-[#181818] p-4 border border-red-800/40 shadow-lg card-interactive">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#FF4D4D]">Absent / Leave</div>
                        <div className="text-2xl font-black text-[#FF4D4D] mt-1 tabular-nums">{absentCount}</div>
                    </div>
                    <div className="rounded-2xl bg-gradient-to-b from-[#202020] to-[#181818] p-4 border border-[#2E2E2E] shadow-lg card-interactive">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#8A8A8A]">Total Hours Logged</div>
                        <div className="text-2xl font-black text-[#FFFFFF] mt-1 tabular-nums">{totalHours.toFixed(1)} hrs</div>
                    </div>
                </div>

                {/* Date & Project Selection Toolbar */}
                <div className="bg-gradient-to-r from-[#202020] to-[#181818] p-4 sm:p-5 rounded-2xl border border-[#2E2E2E] shadow-lg flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center flex-1">
                        <div>
                            <label className="block text-[11px] font-bold uppercase text-[#8A8A8A] mb-1 tracking-wider">Work Date</label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => {
                                    setDate(e.target.value);
                                    handleDateOrProjectChange(e.target.value, projectId);
                                }}
                                className="w-full sm:w-auto bg-[#161616] border border-[#383838] text-[#FFFFFF] rounded-xl text-sm font-bold focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] py-2 px-3"
                            />
                        </div>

                        <div className="flex-1 max-w-md">
                            <label className="block text-[11px] font-bold uppercase text-[#8A8A8A] mb-1 tracking-wider">Site / Project Allocation</label>
                            <select
                                value={projectId}
                                onChange={(e) => {
                                    setProjectId(e.target.value);
                                    handleDateOrProjectChange(date, e.target.value);
                                }}
                                className="w-full bg-[#161616] border border-[#383838] text-[#FFFFFF] rounded-xl text-sm font-bold focus:ring-1 focus:ring-[#DF0A14] focus:border-[#DF0A14] py-2 px-3"
                            >
                                <option value="">Select Project</option>
                                {projects.map((p) => (
                                    <option key={p.id} value={p.id}>{p.project_code} - {p.title}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <button
                        onClick={handleSaveBulk}
                        className="inline-flex items-center justify-center gap-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] font-bold text-sm px-6 py-2.5 rounded-xl shadow-lg shadow-[#DF0A14]/25 transition active:scale-95"
                    >
                        <CheckCircle2 className="w-4 h-4" />
                        Save Attendance Matrix
                    </button>
                </div>

                {/* Attendance Grid */}
                <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-2xl shadow-xl overflow-hidden mb-8">
                    <div className="px-5 py-3.5 bg-[#242424] border-b border-[#2E2E2E] flex justify-between items-center">
                        <h2 className="text-xs font-bold text-[#FFFFFF] uppercase tracking-wider">
                            Active Worker Attendance Logging ({workers.length} workers)
                        </h2>
                        <span className="text-xs text-[#8A8A8A] font-medium">
                            Date: <strong className="text-[#FFFFFF]">{date}</strong>
                        </span>
                    </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#2E2E2E] text-sm">
                        <thead className="bg-[#242424] text-[#E0E0E0] uppercase text-xs font-semibold tracking-wider">
                            <tr>
                                <th className="px-4 py-3 text-left">Worker Code</th>
                                <th className="px-4 py-3 text-left">Worker Name</th>
                                <th className="px-4 py-3 text-left">Trade</th>
                                <th className="px-4 py-3 text-center">Attendance State</th>
                                <th className="px-4 py-3 text-center">Regular Hours</th>
                                <th className="px-4 py-3 text-center">Overtime Hours</th>
                                <th className="px-4 py-3 text-left">Notes</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#282828]">
                            {workers.map((w) => {
                                const row = grid[w.id] || { state: 'Present', hours: 8, ot: 0, notes: '' };
                                return (
                                    <tr key={w.id} className="hover:bg-[#242424]/60 transition-colors">
                                        <td className="px-4 py-3 font-mono font-bold text-[#DF0A14]">{w.worker_code}</td>
                                        <td className="px-4 py-3 font-semibold text-[#FFFFFF]">{w.name}</td>
                                        <td className="px-4 py-3 text-[#E0E0E0] text-xs">{w.trade?.name ?? 'General'}</td>
                                        <td className="px-4 py-3 text-center">
                                            <select
                                                value={row.state}
                                                onChange={(e) => updateGridWorker(w.id, 'state', e.target.value)}
                                                className={`text-xs font-bold rounded-lg border py-1 px-2 ${
                                                    row.state === 'Present' ? 'text-emerald-400 bg-emerald-950/70 border-emerald-700/60' :
                                                    row.state === 'Half Day' ? 'text-blue-400 bg-blue-950/70 border-blue-700/60' :
                                                    row.state === 'Absent' ? 'text-[#FF4D4D] bg-red-950/70 border-red-800' : 'text-amber-400 bg-amber-950/70 border-amber-700/60'
                                                }`}
                                            >
                                                <option value="Present">Present (1.0 day)</option>
                                                <option value="Half Day">Half Day (0.5 day)</option>
                                                <option value="Absent">Absent (0.0 day)</option>
                                                <option value="Leave">Leave (0.0 day)</option>
                                            </select>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <input
                                                type="number"
                                                step="0.5"
                                                min="0"
                                                max="24"
                                                value={row.hours}
                                                onChange={(e) => updateGridWorker(w.id, 'hours', parseFloat(e.target.value) || 0)}
                                                className="w-20 text-center bg-[#1F1F1F] border border-[#383838] text-[#FFFFFF] rounded-lg text-sm font-semibold py-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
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
                                                className="w-20 text-center bg-[#1F1F1F] border border-[#383838] text-[#FFFFFF] rounded-lg text-sm font-semibold py-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <input
                                                type="text"
                                                placeholder="Remarks..."
                                                value={row.notes}
                                                onChange={(e) => updateGridWorker(w.id, 'notes', e.target.value)}
                                                className="w-full bg-[#1F1F1F] border border-[#383838] text-[#FFFFFF] placeholder:text-neutral-500 rounded-lg text-xs py-1 focus:ring-[#DF0A14] focus:border-[#DF0A14]"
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
                <div className="bg-[#1E1E1E] border border-[#2E2E2E] rounded-xl p-5 shadow-sm">
                    <h3 className="text-sm font-bold text-[#FFFFFF] uppercase mb-3 tracking-wider">
                        Confirmed Work Logs for {date}
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#2E2E2E] text-xs">
                            <thead className="bg-[#242424] text-[#E0E0E0] uppercase tracking-wider font-semibold">
                                <tr>
                                    <th className="py-2.5 px-3 text-left">Worker</th>
                                    <th className="py-2.5 px-3 text-left">Project</th>
                                    <th className="py-2.5 px-3 text-center">Attendance</th>
                                    <th className="py-2.5 px-3 text-center">Hours</th>
                                    <th className="py-2.5 px-3 text-center">Overtime</th>
                                    <th className="py-2.5 px-3 text-center">State</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#282828]">
                                {existingLogs.map((log) => (
                                    <tr key={log.id} className="hover:bg-[#242424]/60 transition-colors">
                                        <td className="py-2.5 px-3 font-medium text-[#FFFFFF]">{log.worker.name} ({log.worker.worker_code})</td>
                                        <td className="py-2.5 px-3 text-[#E0E0E0]">{log.project.project_code}</td>
                                        <td className="py-2.5 px-3 text-center font-bold text-[#FFFFFF]">{log.attendance_state}</td>
                                        <td className="py-2.5 px-3 text-center text-[#E0E0E0]">{log.hours}h</td>
                                        <td className="py-2.5 px-3 text-center text-[#E0E0E0]">{log.overtime_hours}h</td>
                                        <td className="py-2.5 px-3 text-center">
                                            <span className="px-2 py-0.5 rounded bg-emerald-950/70 text-emerald-400 border border-emerald-700/60 font-bold">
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
        </AuthenticatedLayout>
    );
}

