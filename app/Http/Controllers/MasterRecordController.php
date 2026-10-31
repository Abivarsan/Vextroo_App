<?php

namespace App\Http\Controllers;

use App\Models\AuditEvent;
use App\Models\Client;
use App\Models\ExpenseCategory;
use App\Models\SystemSetting;
use App\Models\Trade;
use App\Models\Vendor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class MasterRecordController extends Controller
{
    public function clientsIndex(Request $request): Response
    {
        $query = Client::withCount('projects');

        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('client_code', 'like', "%{$search}%")
                  ->orWhere('organization', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('billing_address', 'like', "%{$search}%");
            });
        }

        $clients = $query->latest()->paginate(20)->withQueryString();
        $nextNum = Client::withTrashed()->count() + 1;
        $suggestedCode = 'CLI-' . str_pad((string)$nextNum, 3, '0', STR_PAD_LEFT);

        return Inertia::render('Masters/Clients', [
            'clients' => $clients,
            'suggestedCode' => $suggestedCode,
            'filters' => $request->only(['search']),
        ]);
    }

    public function storeClient(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'client_code' => ['required', 'string', 'unique:clients,client_code'],
            'name' => ['required', 'string', 'max:255'],
            'organization' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:150'],
            'billing_address' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        $client = Client::create(array_merge($validated, ['status' => 'active']));
        AuditEvent::log('created', 'Client', $client->id, null, $client->toArray());

        return back()->with('success', "Client {$client->name} registered.");
    }

    public function toggleClientStatus(Client $client): RedirectResponse
    {
        $newStatus = $client->status === 'active' ? 'inactive' : 'active';
        $client->update(['status' => $newStatus]);

        AuditEvent::log('updated', 'Client', $client->id, null, ['status' => $newStatus]);

        return back()->with('success', "Client {$client->name} marked as {$newStatus}.");
    }

    public function destroyClient(Client $client): RedirectResponse
    {
        $clientName = $client->name;
        $beforeState = $client->toArray();

        $client->delete();

        AuditEvent::log('deleted', 'Client', $client->id, $beforeState, null);

        return back()->with('success', "Client {$clientName} deleted successfully.");
    }

    public function vendorsIndex(Request $request): Response
    {
        $query = Vendor::withCount('expenses');

        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('vendor_code', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('bank_reference', 'like', "%{$search}%");
            });
        }

        $vendors = $query->latest()->paginate(20)->withQueryString();
        $nextNum = Vendor::withTrashed()->count() + 1;
        $suggestedCode = 'VEN-' . str_pad((string)$nextNum, 3, '0', STR_PAD_LEFT);

        return Inertia::render('Masters/Vendors', [
            'vendors' => $vendors,
            'suggestedCode' => $suggestedCode,
            'filters' => $request->only(['search']),
        ]);
    }

    public function storeVendor(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'vendor_code' => ['required', 'string', 'unique:vendors,vendor_code'],
            'name' => ['required', 'string', 'max:255'],
            'type' => ['required', 'string', 'in:supplier,subcontractor'],
            'phone' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:150'],
            'bank_reference' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        $vendor = Vendor::create(array_merge($validated, ['status' => 'active']));
        AuditEvent::log('created', 'Vendor', $vendor->id, null, $vendor->toArray());

        return back()->with('success', "Vendor {$vendor->name} registered.");
    }

    public function toggleVendorStatus(Vendor $vendor): RedirectResponse
    {
        if (!Auth::user()->isAdmin()) {
            abort(403, 'Unauthorized action. Only administrators can change vendor status.');
        }

        $newStatus = $vendor->status === 'active' ? 'inactive' : 'active';
        $vendor->update(['status' => $newStatus]);

        AuditEvent::log('updated', 'Vendor', $vendor->id, null, ['status' => $newStatus]);

        return back()->with('success', "Vendor {$vendor->name} marked as {$newStatus}.");
    }

    public function destroyVendor(Vendor $vendor): RedirectResponse
    {
        if (!Auth::user()->isAdmin()) {
            abort(403, 'Unauthorized action. Only administrators can delete vendors.');
        }

        $vendorName = $vendor->name;
        $beforeState = $vendor->toArray();

        $vendor->delete();

        AuditEvent::log('deleted', 'Vendor', $vendor->id, $beforeState, null);

        return back()->with('success', "Vendor {$vendorName} deleted successfully.");
    }

    public function categoriesAndTrades(): Response
    {
        $categories = ExpenseCategory::withCount(['allocations', 'budgets'])->get();
        $trades = Trade::withCount('workers')->get();
        $settings = [
            'currency' => SystemSetting::get('currency', 'GBP'),
            'timezone' => SystemSetting::get('timezone', 'Europe/London'),
            'standard_hours_per_day' => (float)SystemSetting::get('standard_hours_per_day', 8.0),
            'overtime_multiplier' => (float)SystemSetting::get('overtime_multiplier', 1.5),
        ];

        return Inertia::render('Masters/Settings', [
            'categories' => $categories,
            'trades' => $trades,
            'settings' => $settings,
        ]);
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
        ]);

        ExpenseCategory::create(array_merge($validated, ['status' => 'active']));
        return back()->with('success', 'Expense category created.');
    }

    public function toggleCategoryStatus(ExpenseCategory $category): RedirectResponse
    {
        if (!Auth::user()->isAdmin()) {
            abort(403, 'Unauthorized action. Only administrators can change category status.');
        }

        $newStatus = $category->status === 'active' ? 'inactive' : 'active';
        $category->update(['status' => $newStatus]);

        AuditEvent::log('updated', 'ExpenseCategory', $category->id, null, ['status' => $newStatus]);

        return back()->with('success', "Expense category '{$category->name}' marked as {$newStatus}.");
    }

    public function destroyCategory(ExpenseCategory $category): RedirectResponse
    {
        if (!Auth::user()->isAdmin()) {
            abort(403, 'Unauthorized action. Only administrators can delete categories.');
        }

        $name = $category->name;
        $beforeState = $category->toArray();

        $category->delete();

        AuditEvent::log('deleted', 'ExpenseCategory', $category->id, $beforeState, null);

        return back()->with('success', "Expense category '{$name}' deleted successfully.");
    }

    public function storeTrade(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
        ]);

        Trade::create(array_merge($validated, ['status' => 'active']));
        return back()->with('success', 'Trade created.');
    }

    public function toggleTradeStatus(Trade $trade): RedirectResponse
    {
        if (!Auth::user()->isAdmin()) {
            abort(403, 'Unauthorized action. Only administrators can change trade status.');
        }

        $newStatus = $trade->status === 'active' ? 'inactive' : 'active';
        $trade->update(['status' => $newStatus]);

        AuditEvent::log('updated', 'Trade', $trade->id, null, ['status' => $newStatus]);

        return back()->with('success', "Trade '{$trade->name}' marked as {$newStatus}.");
    }

    public function destroyTrade(Trade $trade): RedirectResponse
    {
        if (!Auth::user()->isAdmin()) {
            abort(403, 'Unauthorized action. Only administrators can delete trades.');
        }

        $name = $trade->name;
        $beforeState = $trade->toArray();

        $trade->delete();

        AuditEvent::log('deleted', 'Trade', $trade->id, $beforeState, null);

        return back()->with('success', "Trade '{$name}' deleted successfully.");
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'standard_hours_per_day' => ['required', 'numeric', 'min:1', 'max:24'],
            'overtime_multiplier' => ['required', 'numeric', 'min:1', 'max:5'],
        ]);

        SystemSetting::set('standard_hours_per_day', $validated['standard_hours_per_day']);
        SystemSetting::set('overtime_multiplier', $validated['overtime_multiplier']);

        return back()->with('success', 'Operational settings updated.');
    }
}
