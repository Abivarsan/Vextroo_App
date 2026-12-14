import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

interface UserItem {
    id: number;
    name: string;
    username: string;
    email: string;
    phone: string | null;
    role: string;
    status: string;
    last_login_at: string | null;
    created_at: string;
}

interface Props {
    users: UserItem[];
}

export default function Index({ users }: Props) {
    const currentUser = usePage().props.auth.user;
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [resettingUser, setResettingUser] = useState<UserItem | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

    const activeCount = users.filter((u) => u.status === 'active').length;
    const inactiveCount = users.filter((u) => u.status === 'inactive').length;

    const filteredUsers = users.filter((u) => {
        const matchesStatus =
            statusFilter === 'all' ||
            u.status.toLowerCase() === statusFilter;

        const query = searchQuery.trim().toLowerCase();
        const matchesQuery =
            !query ||
            u.name.toLowerCase().includes(query) ||
            (u.username && u.username.toLowerCase().includes(query)) ||
            u.email.toLowerCase().includes(query) ||
            (u.phone && u.phone.toLowerCase().includes(query));

        return matchesStatus && matchesQuery;
    });

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        username: '',
        email: '',
        phone: '',
        password: '',
        role: 'staff',
    });

    const resetPassForm = useForm({
        new_password: '',
    });

    const statusForm = useForm({});

    const handleNameChange = (val: string) => {
        const slug = val
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '.')
            .replace(/\.+/g, '.')
            .replace(/^\.|\.$/g, '');

        setData((prev) => {
            const prevSlug = prev.name
                .toLowerCase()
                .replace(/[^a-z0-9]/g, '.')
                .replace(/\.+/g, '.')
                .replace(/^\.|\.$/g, '');

            const isUntouched = prev.username === '' || prev.username === prevSlug;
            return {
                ...prev,
                name: val,
                username: isUntouched ? slug : prev.username,
            };
        });
    };

    const handleCreateUser = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('users.store'), {
            onSuccess: () => {
                reset();
                setShowCreateModal(false);
            },
        });
    };

    const handleToggleStatus = (user: UserItem) => {
        if (user.id === currentUser.id) {
            alert('Cannot deactivate your own login account.');
            return;
        }
        if (confirm(`Are you sure you want to change status for ${user.name} to ${user.status === 'active' ? 'inactive' : 'active'}?`)) {
            statusForm.post(route('users.status', user.id));
        }
    };

    const handleResetPassword = (e: React.FormEvent) => {
        e.preventDefault();
        if (!resettingUser) return;
        resetPassForm.post(route('users.reset-password', resettingUser.id), {
            onSuccess: () => {
                resetPassForm.reset();
                setResettingUser(null);
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <div className="flex items-center space-x-2 text-xs text-[#666666] mb-1">
                            <span className="font-semibold text-[#161616] bg-[#F5F5F5] px-2 py-0.5 rounded border border-[#D1D1D1] uppercase tracking-wider">
                                Admin Only
                            </span>
                            <span>/</span>
                            <span className="text-[#161616]">System Access</span>
                        </div>
                        <h1 className="text-xl font-bold text-[#161616] tracking-tight">User Account Administration</h1>
                        <p className="text-sm text-[#666666]">Provision authorized operational staff, reset passwords, and revoke site system access.</p>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] text-sm font-bold px-4 py-2 rounded-lg shadow-sm transition-colors"
                    >
                        + Create User Account
                    </button>
                </div>
            }
        >
            <Head title="Staff User Management" />

            {/* Security Notice */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl p-4 mb-6 flex items-start space-x-3 text-xs text-[#161616] shadow-sm">
                <span className="text-[#161616] text-base font-bold">&iexcl;</span>
                <div>
                    <span className="font-bold text-[#161616]">FRS Security Regulation (Sec 2.3 & D14):</span> Public self-registration is permanently disabled. Only administrators may provision credentials. Staff accounts hold full operational rights (projects, expenses, attendance, wages, billing), but cannot modify system users.
                </div>
            </div>

            {/* Search & Status Filter Controls (USR-03 · P1) */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl p-4 mb-6 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
                {/* Search Input */}
                <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#888888]">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </span>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search users by name, @username, email, or phone..."
                        className="w-full min-h-[44px] sm:min-h-0 pl-9 pr-12 py-2 bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-base sm:text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs font-semibold text-[#888888] hover:text-[#161616]"
                        >
                            Clear
                        </button>
                    )}
                </div>

                {/* Status Filter Tabs (USR-03 · P1) */}
                <div className="flex flex-wrap items-center gap-1.5 bg-[#F5F5F5] p-1 rounded-lg border border-[#D1D1D1] text-xs font-semibold self-stretch sm:self-start md:self-auto">
                    <button
                        type="button"
                        onClick={() => setStatusFilter('all')}
                        className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-md transition-colors ${
                            statusFilter === 'all'
                                ? 'bg-[#FFFFFF] text-[#161616] shadow-sm font-bold border border-[#D1D1D1]'
                                : 'text-[#666666] hover:text-[#161616]'
                        }`}
                    >
                        All Users ({users.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setStatusFilter('active')}
                        className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-md transition-colors flex items-center space-x-1.5 ${
                            statusFilter === 'active'
                                ? 'bg-[#FFFFFF] text-emerald-700 shadow-sm font-bold border border-[#D1D1D1]'
                                : 'text-[#666666] hover:text-[#161616]'
                        }`}
                    >
                        <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                        <span>Active ({activeCount})</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setStatusFilter('inactive')}
                        className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-md transition-colors flex items-center space-x-1.5 ${
                            statusFilter === 'inactive'
                                ? 'bg-[#161616] text-[#FFFFFF] shadow-sm font-bold border border-[#161616]'
                                : 'text-[#666666] hover:text-[#161616]'
                        }`}
                    >
                        <span className={`w-2 h-2 rounded-full inline-block ${statusFilter === 'inactive' ? 'bg-[#FFFFFF]' : 'bg-[#888888]'}`}></span>
                        <span>Inactive ({inactiveCount})</span>
                    </button>
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-[#D1D1D1] bg-[#FAFAFA] flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                        <h2 className="font-bold text-[#161616]">
                            Registered System Users ({filteredUsers.length}{filteredUsers.length !== users.length ? ` of ${users.length}` : ''})
                        </h2>
                        {(searchQuery || statusFilter !== 'all') && (
                            <span className="text-xs bg-[#F5F5F5] text-[#161616] px-2 py-0.5 rounded border border-[#D1D1D1] font-semibold">
                                Filtered
                            </span>
                        )}
                    </div>
                    <span className="text-xs text-[#666666]">RBAC Role-Based Access Control</span>
                </div>

                {/* Mobile User Cards (< 768px) */}
                <div className="md:hidden divide-y divide-[#EBEBEB]">
                    {filteredUsers.length === 0 ? (
                        <div className="px-4 py-10 text-center text-sm text-[#666666]">
                            <p>No system users found matching your search or filter.</p>
                            {(searchQuery || statusFilter !== 'all') && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setStatusFilter('all');
                                    }}
                                    className="mt-2 min-h-[40px] px-3 py-1.5 text-xs text-[#161616] underline font-bold"
                                >
                                    Reset all filters
                                </button>
                            )}
                        </div>
                    ) : (
                        filteredUsers.map((u) => (
                            <div key={`m-${u.id}`} className="p-4 space-y-2.5 bg-[#FFFFFF]">
                                <div className="flex items-start justify-between gap-2 min-w-0">
                                    <div className="min-w-0">
                                        <div className="font-bold text-sm text-[#161616] flex flex-wrap items-center gap-1.5">
                                            <span className="break-words">{u.name}</span>
                                            {u.id === currentUser.id && (
                                                <span className="text-[11px] bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] font-bold px-1.5 py-0.5 rounded">
                                                    You
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-xs font-mono text-[#666666] break-all mt-0.5">
                                            @{u.username || '—'} · {u.email}
                                        </div>
                                    </div>
                                    <span
                                        className={`px-2 py-0.5 text-[11px] rounded-full font-bold uppercase border shrink-0 ${
                                            u.status === 'active'
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                : 'bg-red-50 text-[#DF0A14] border-red-200'
                                        }`}
                                    >
                                        {u.status}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 text-xs text-[#666666]">
                                    <span
                                        className={`px-2 py-0.5 text-[11px] rounded-full font-bold uppercase tracking-wider border ${
                                            u.role === 'admin'
                                                ? 'bg-purple-50 text-purple-700 border-purple-200'
                                                : 'bg-[#F5F5F5] text-[#161616] border-[#D1D1D1]'
                                        }`}
                                    >
                                        {u.role}
                                    </span>
                                    {u.phone && <span>{u.phone}</span>}
                                    <span>Last login: {u.last_login_at || 'Never'}</span>
                                </div>
                                <div className="flex items-center gap-2 pt-1">
                                    <button
                                        type="button"
                                        onClick={() => setResettingUser(u)}
                                        className="flex-1 min-h-[40px] px-3 py-2 rounded-lg border border-[#D1D1D1] bg-[#FFFFFF] hover:bg-[#F5F5F5] text-xs font-semibold text-[#161616] transition-colors"
                                    >
                                        Reset Password
                                    </button>
                                    {u.id !== currentUser.id && (
                                        <button
                                            type="button"
                                            onClick={() => handleToggleStatus(u)}
                                            className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                                                u.status === 'active'
                                                    ? 'text-[#DF0A14] bg-red-50 hover:bg-red-100 border-red-200'
                                                    : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border-emerald-200'
                                            }`}
                                        >
                                            {u.status === 'active' ? 'Deactivate' : 'Activate'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Desktop Table */}
                <div
                    tabIndex={0}
                    aria-label="Registered system users table"
                    className="hidden md:block overflow-x-auto focus:outline-none focus:ring-2 focus:ring-[#161616]/20"
                >
                    <table className="min-w-full divide-y divide-[#EBEBEB] text-sm">
                        <thead className="bg-[#F5F5F5] text-[#666666] uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">User Name & Email</th>
                                <th className="px-4 py-3 text-left">Contact Phone</th>
                                <th className="px-4 py-3 text-center">System Role</th>
                                <th className="px-4 py-3 text-center">Account Status</th>
                                <th className="px-4 py-3 text-left">Created Date</th>
                                <th className="px-4 py-3 text-left">Last Login</th>
                                <th className="px-4 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EBEBEB]">
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-12 text-center text-[#888888]">
                                        <p className="text-sm font-medium">No system users found matching your search or filter.</p>
                                        {(searchQuery || statusFilter !== 'all') && (
                                             <button
                                                 type="button"
                                                 onClick={() => {
                                                     setSearchQuery('');
                                                     setStatusFilter('all');
                                                 }}
                                                 className="mt-2 text-xs text-[#161616] hover:underline font-bold"
                                             >
                                                 Reset all filters
                                             </button>
                                        )}
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((u) => (
                                    <tr key={u.id} className="hover:bg-[#F9F9F9] transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-[#161616] flex items-center space-x-2">
                                                <span>{u.name}</span>
                                                {u.id === currentUser.id && (
                                                    <span className="text-xs bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1] font-bold px-1.5 py-0.5 rounded">
                                                        You
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center space-x-2 text-xs">
                                                <span className="font-mono text-[#161616] font-semibold">@{u.username || '—'}</span>
                                                <span className="text-[#888888]">•</span>
                                                <span className="text-[#666666] font-mono">{u.email}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-[#161616]">{u.phone || '—'}</td>
                                        <td className="px-4 py-3 text-center">
                                            <span
                                                className={`px-2.5 py-0.5 text-xs rounded-full font-bold uppercase tracking-wider border ${
                                                    u.role === 'admin'
                                                        ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                                        : 'bg-[#F5F5F5] text-[#161616] border border-[#D1D1D1]'
                                                }`}
                                            >
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span
                                                className={`px-2 py-0.5 text-xs rounded-full font-bold uppercase border ${
                                                    u.status === 'active'
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        : 'bg-red-50 text-[#DF0A14] border border-red-200'
                                                }`}
                                            >
                                                {u.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-[#666666] text-xs font-mono">
                                            {u.created_at ? u.created_at.split(' ')[0] : '—'}
                                        </td>
                                        <td className="px-4 py-3 text-[#666666] text-xs">
                                            {u.last_login_at || 'Never'}
                                        </td>
                                        <td className="px-4 py-3 text-center space-x-2 whitespace-nowrap">
                                            <button
                                                onClick={() => setResettingUser(u)}
                                                className="text-xs text-[#161616] hover:text-black hover:underline font-semibold transition-colors"
                                            >
                                                Reset Password
                                            </button>
                                            {u.id !== currentUser.id && (
                                                <button
                                                    onClick={() => handleToggleStatus(u)}
                                                    className={`text-xs font-semibold transition-colors ${
                                                        u.status === 'active'
                                                            ? 'text-[#DF0A14] hover:text-[#B80810]'
                                                            : 'text-emerald-700 hover:text-emerald-800'
                                                    }`}
                                                >
                                                    {u.status === 'active' ? 'Deactivate' : 'Activate'}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal: Create User Account */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto bg-black/50 backdrop-blur-sm p-3 sm:p-4">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl shadow-2xl w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto my-auto p-5 sm:p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#D1D1D1]">
                            <h3 className="text-lg font-bold text-[#161616]">Provision User Account</h3>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="text-[#888888] hover:text-[#161616] text-xl font-bold transition-colors"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleCreateUser} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => handleNameChange(e.target.value)}
                                        placeholder="e.g. John Doe"
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    />
                                    {errors.name && <p className="text-xs text-[#DF0A14] mt-1">{errors.name}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Username * (AUTH-01)
                                    </label>
                                    <div className="relative rounded-lg">
                                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#888888] font-mono text-sm pointer-events-none">@</span>
                                        <input
                                            type="text"
                                            value={data.username}
                                            onChange={(e) => setData('username', e.target.value.toLowerCase().replace(/[^a-z0-9_.-]/g, ''))}
                                            placeholder="john.doe"
                                            className="w-full pl-8 bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616] font-mono"
                                            required
                                        />
                                    </div>
                                    {errors.username && <p className="text-xs text-[#DF0A14] mt-1">{errors.username}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Email Login *
                                    </label>
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="user@vextroo.co.uk"
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    />
                                    {errors.email && <p className="text-xs text-[#DF0A14] mt-1">{errors.email}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        System Role *
                                    </label>
                                    <select
                                        value={data.role}
                                        onChange={(e) => setData('role', e.target.value)}
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                    >
                                        <option value="staff">Staff (Operational Access)</option>
                                        <option value="admin">Admin (Full + User Admin)</option>
                                    </select>
                                    {errors.role && <p className="text-xs text-[#DF0A14] mt-1">{errors.role}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Phone Number
                                    </label>
                                    <input
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        placeholder="+44 20 7946 0991"
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                    />
                                    {errors.phone && <p className="text-xs text-[#DF0A14] mt-1">{errors.phone}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#161616] mb-1">
                                        Initial Password *
                                    </label>
                                    <input
                                        type="password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Minimum 8 characters"
                                        className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                        required
                                        minLength={8}
                                    />
                                    {errors.password && <p className="text-xs text-[#DF0A14] mt-1">{errors.password}</p>}
                                </div>
                            </div>

                            <div className="flex justify-end space-x-3 pt-3 border-t border-[#D1D1D1]">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="px-4 py-2 border border-[#D1D1D1] text-[#161616] rounded-lg text-sm font-semibold hover:bg-[#F5F5F5] transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-5 py-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] rounded-lg text-sm font-bold shadow-sm transition-colors disabled:opacity-50"
                                >
                                    {processing ? 'Provisioning...' : 'Create Account'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Reset Password */}
            {resettingUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-[#FFFFFF] border border-[#D1D1D1] rounded-xl shadow-2xl w-full max-w-md p-6">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#D1D1D1]">
                            <h3 className="text-lg font-bold text-[#161616]">Reset Password</h3>
                            <button
                                onClick={() => setResettingUser(null)}
                                className="text-[#888888] hover:text-[#161616] text-xl font-bold transition-colors"
                            >
                                &times;
                            </button>
                        </div>

                        <p className="text-xs text-[#666666] mb-4">
                            Set a new password for <span className="font-bold text-[#161616]">{resettingUser.name}</span> ({resettingUser.email}).
                        </p>

                        <form onSubmit={handleResetPassword} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-[#161616] mb-1">
                                    New Password *
                                </label>
                                <input
                                    type="password"
                                    value={resetPassForm.data.new_password}
                                    onChange={(e) => resetPassForm.setData('new_password', e.target.value)}
                                    placeholder="Minimum 8 characters"
                                    className="w-full bg-[#FFFFFF] border border-[#D1D1D1] rounded-lg text-sm text-[#161616] placeholder:text-[#888888] focus:ring-1 focus:ring-[#161616] focus:border-[#161616]"
                                    required
                                    minLength={8}
                                />
                                {resetPassForm.errors.new_password && (
                                    <p className="text-xs text-[#DF0A14] mt-1">{resetPassForm.errors.new_password}</p>
                                )}
                            </div>

                            <div className="flex justify-end space-x-3 pt-3 border-t border-[#D1D1D1]">
                                <button
                                    type="button"
                                    onClick={() => setResettingUser(null)}
                                    className="px-4 py-2 border border-[#D1D1D1] text-[#161616] rounded-lg text-sm font-semibold hover:bg-[#F5F5F5] transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={resetPassForm.processing}
                                    className="px-5 py-2 bg-[#DF0A14] hover:bg-[#B80810] text-[#FFFFFF] rounded-lg text-sm font-bold shadow-sm transition-colors disabled:opacity-50"
                                >
                                    {resetPassForm.processing ? 'Updating...' : 'Save New Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
