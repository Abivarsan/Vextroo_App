import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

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

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Daily Site Attendance Matrix</h1>
                        <p className="text-sm text-slate-500">Record daily labor hours, multi-site allocations, and overtime.</p>
                    </div>
                    <Link
                        href={route('workforce.index')}
                        className="text-sm font-semibold text-slate-600 hover:text-slate-800"
                    >
                        &larr; Worker Directory
                    </Link>
                </div>
            }
        >
            <Head title="Daily Site Attendance" />

            {/* Date & Project Selection Bar */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-wrap gap-4 items-center justify-between">
                <div className="flex flex-wrap gap-4 items-center">
                    <div>
                        <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Work Date</label>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => {
                                setDate(e.target.value);
                                handleDateOrProjectChange(e.target.value, projectId);
                            }}
                            className="rounded-lg border-slate-300 text-sm font-bold"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Site / Project</label>
                        <select
                            value={projectId}
                            onChange={(e) => {
                                setProjectId(e.target.value);
                                handleDateOrProjectChange(date, e.target.value);
                            }}
                            className="rounded-lg border-slate-300 text-sm font-bold min-w-[250px]"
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
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-6 py-2.5 rounded-lg shadow-sm"
                >
                    Confirm & Save Attendance Matrix
                </button>
            </div>

            {/* Attendance Grid */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden mb-8">
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                    <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                        Active Worker Attendance Logging ({workers.length} workers)
                    </h2>
                    <span className="text-xs text-slate-500">
                        Date: {date}
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-slate-50 text-slate-400 uppercase text-xs">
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
                        <tbody className="divide-y divide-slate-100">
                            {workers.map((w) => {
                                const row = grid[w.id] || { state: 'Present', hours: 8, ot: 0, notes: '' };
                                return (
                                    <tr key={w.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-3 font-mono font-bold text-blue-600">{w.worker_code}</td>
                                        <td className="px-4 py-3 font-semibold text-slate-900">{w.name}</td>
                                        <td className="px-4 py-3 text-slate-600 text-xs">{w.trade?.name ?? 'General'}</td>
                                        <td className="px-4 py-3 text-center">
                                            <select
                                                value={row.state}
                                                onChange={(e) => updateGridWorker(w.id, 'state', e.target.value)}
                                                className={`text-xs font-bold rounded-lg border-slate-300 py-1 px-2 ${
                                                    row.state === 'Present' ? 'text-emerald-700 bg-emerald-50' :
                                                    row.state === 'Half Day' ? 'text-blue-700 bg-blue-50' :
                                                    row.state === 'Absent' ? 'text-red-700 bg-red-50' : 'text-amber-700 bg-amber-50'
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
                                                className="w-20 text-center rounded-lg border-slate-300 text-sm font-semibold py-1"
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
                                                className="w-20 text-center rounded-lg border-slate-300 text-sm font-semibold py-1"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <input
                                                type="text"
                                                placeholder="Remarks..."
                                                value={row.notes}
                                                onChange={(e) => updateGridWorker(w.id, 'notes', e.target.value)}
                                                className="w-full rounded-lg border-slate-300 text-xs py-1"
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
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <h3 className="text-sm font-bold text-slate-800 uppercase mb-3">
                        Confirmed Work Logs for {date}
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-xs">
                            <thead className="bg-slate-50 text-slate-400 uppercase">
                                <tr>
                                    <th className="py-2 text-left">Worker</th>
                                    <th className="py-2 text-left">Project</th>
                                    <th className="py-2 text-center">Attendance</th>
                                    <th className="py-2 text-center">Hours</th>
                                    <th className="py-2 text-center">Overtime</th>
                                    <th className="py-2 text-center">State</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {existingLogs.map((log) => (
                                    <tr key={log.id}>
                                        <td className="py-2 font-medium text-slate-900">{log.worker.name} ({log.worker.worker_code})</td>
                                        <td className="py-2 text-slate-600">{log.project.project_code}</td>
                                        <td className="py-2 text-center font-bold">{log.attendance_state}</td>
                                        <td className="py-2 text-center">{log.hours}h</td>
                                        <td className="py-2 text-center">{log.overtime_hours}h</td>
                                        <td className="py-2 text-center">
                                            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold">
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
        </AuthenticatedLayout>
    );
}
