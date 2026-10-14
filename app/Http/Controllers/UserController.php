<?php

namespace App\Http\Controllers;

use App\Models\AuditEvent;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(): Response
    {
        // Enforce server-side authorization: Admin only
        if (!Auth::user()->isAdmin()) {
            abort(403, 'Unauthorized action. Only Admin may manage staff user accounts.');
        }

        $users = User::latest()->get()->map(fn($u) => [
            'id' => $u->id,
            'name' => $u->name,
            'username' => $u->username,
            'email' => $u->email,
            'phone' => $u->phone,
            'role' => $u->role,
            'status' => $u->status,
            'last_login_at' => $u->last_login_at?->toDateTimeString(),
            'created_at' => $u->created_at->toDateTimeString(),
        ]);

        return Inertia::render('Users/Index', [
            'users' => $users,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        if (!Auth::user()->isAdmin()) {
            abort(403, 'Unauthorized. Admin only.');
        }

        if (!$request->filled('username') && $request->filled('name')) {
            $slug = Str::slug($request->input('name'), '.');
            if (empty($slug) && $request->filled('email')) {
                $slug = explode('@', (string) $request->input('email'))[0];
            }
            $request->merge(['username' => $slug]);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'min:3', 'max:50', 'regex:/^[a-zA-Z0-9._-]+$/', 'unique:users,username'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:50'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', 'string', 'in:staff,admin'],
        ], [
            'username.regex' => 'The username may only contain letters, numbers, dots, dashes, and underscores.',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'username' => strtolower($validated['username']),
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'status' => 'active',
        ]);

        AuditEvent::log('created', 'User', $user->id, null, [
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'role' => $user->role,
        ]);

        return back()->with('success', "User {$user->name} (@{$user->username}) created successfully.");
    }

    public function toggleStatus(User $user): RedirectResponse
    {
        if (!Auth::user()->isAdmin()) {
            abort(403, 'Unauthorized.');
        }

        if ($user->id === Auth::id()) {
            return back()->with('error', 'Cannot deactivate your own account.');
        }

        $newStatus = $user->status === 'active' ? 'inactive' : 'active';
        $user->update(['status' => $newStatus]);

        // When deactivated, immediately invalidate all active sessions for this user
        if ($newStatus === 'inactive' && Schema::hasTable('sessions')) {
            DB::table('sessions')->where('user_id', $user->id)->delete();
        }

        AuditEvent::log('updated', 'User', $user->id, null, ['status' => $newStatus]);

        return back()->with('success', "User account {$user->name} marked as {$newStatus}.");
    }

    public function resetPassword(Request $request, User $user): RedirectResponse
    {
        if (!Auth::user()->isAdmin()) {
            abort(403, 'Unauthorized.');
        }

        $validated = $request->validate([
            'new_password' => ['required', 'string', 'min:8'],
        ]);

        $user->update([
            'password' => Hash::make($validated['new_password']),
        ]);

        AuditEvent::log('updated', 'User', $user->id, null, ['action' => 'password_reset_by_admin']);

        return back()->with('success', "Password for {$user->name} has been reset.");
    }
}
