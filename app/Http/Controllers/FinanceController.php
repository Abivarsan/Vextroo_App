<?php

namespace App\Http\Controllers;

use App\Models\AuditEvent;
use App\Models\ClientInvoice;
use App\Models\ClientReceipt;
use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class FinanceController extends Controller
{
    public function invoicesIndex(Request $request): Response
    {
        $invoices = ClientInvoice::with('project.client')
            ->latest('issue_date')
            ->paginate(15)
            ->through(fn($inv) => [
                'id' => $inv->id,
                'invoice_number' => $inv->invoice_number,
                'project_code' => $inv->project->project_code,
                'project_title' => $inv->project->title,
                'client_name' => $inv->project->client?->name,
                'issue_date' => $inv->issue_date->toDateString(),
                'due_date' => $inv->due_date?->toDateString(),
                'amount' => (float)$inv->amount,
                'paid_amount' => $inv->paid_amount,
                'balance_due' => $inv->balance_due,
                'status' => $inv->status,
                'notes' => $inv->notes,
            ]);

        $projects = Project::whereIn('status', ['Active', 'Approved', 'Completed'])->select('id', 'title', 'project_code')->get();

        $nextNum = ClientInvoice::withTrashed()->count() + 1;
        $suggestedNumber = 'INV-' . str_pad((string)$nextNum, 5, '0', STR_PAD_LEFT);

        return Inertia::render('Finance/Invoices', [
            'invoices' => $invoices,
            'projects' => $projects,
            'suggestedNumber' => $suggestedNumber,
        ]);
    }

    public function storeInvoice(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'project_id' => ['required', 'exists:projects,id'],
            'invoice_number' => ['required', 'string', 'unique:client_invoices,invoice_number'],
            'issue_date' => ['required', 'date'],
            'due_date' => ['nullable', 'date'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'notes' => ['nullable', 'string'],
        ]);

        $invoice = ClientInvoice::create([
            'project_id' => $validated['project_id'],
            'invoice_number' => $validated['invoice_number'],
            'issue_date' => $validated['issue_date'],
            'due_date' => $validated['due_date'] ?? null,
            'amount' => $validated['amount'],
            'status' => 'Sent',
            'notes' => $validated['notes'] ?? null,
        ]);

        AuditEvent::log('created', 'ClientInvoice', $invoice->id, null, $invoice->toArray());

        return back()->with('success', "Client Invoice {$invoice->invoice_number} created.");
    }

    public function receiptsIndex(Request $request): Response
    {
        $receipts = ClientReceipt::with(['project.client', 'invoice', 'creator'])
            ->latest('receipt_date')
            ->paginate(15)
            ->through(fn($r) => [
                'id' => $r->id,
                'receipt_date' => $r->receipt_date->toDateString(),
                'project_code' => $r->project->project_code,
                'project_title' => $r->project->title,
                'client_name' => $r->project->client?->name,
                'invoice_number' => $r->invoice?->invoice_number,
                'amount' => (float)$r->amount,
                'method' => $r->method,
                'reference' => $r->reference,
                'state' => $r->state,
                'notes' => $r->notes,
                'creator_name' => $r->creator?->name,
            ]);

        $projects = Project::whereIn('status', ['Active', 'Approved', 'Completed'])->with('invoices')->get();

        return Inertia::render('Finance/Receipts', [
            'receipts' => $receipts,
            'projects' => $projects,
        ]);
    }

    public function storeReceipt(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'project_id' => ['required', 'exists:projects,id'],
            'invoice_id' => ['nullable', 'exists:client_invoices,id'],
            'receipt_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'method' => ['required', 'string', 'in:Cash,Bank Transfer,Cheque'],
            'reference' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string'],
        ]);

        $receipt = ClientReceipt::create([
            'project_id' => $validated['project_id'],
            'invoice_id' => $validated['invoice_id'] ?? null,
            'receipt_date' => $validated['receipt_date'],
            'amount' => $validated['amount'],
            'method' => $validated['method'],
            'reference' => $validated['reference'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'state' => 'Confirmed',
            'created_by' => Auth::id(),
        ]);

        // If invoice is linked, update invoice status
        if ($receipt->invoice_id) {
            $inv = ClientInvoice::find($receipt->invoice_id);
            if ($inv) {
                $status = $inv->balance_due <= 0 ? 'Paid' : 'Partially Paid';
                $inv->update(['status' => $status]);
            }
        }

        AuditEvent::log('created', 'ClientReceipt', $receipt->id, null, $receipt->toArray());

        return back()->with('success', "Client receipt of LKR {$receipt->amount} recorded.");
    }

    public function voidReceipt(Request $request, ClientReceipt $receipt): RedirectResponse
    {
        $validated = $request->validate([
            'void_reason' => ['required', 'string', 'min:5'],
        ]);

        $before = $receipt->toArray();
        $receipt->update([
            'state' => 'Voided',
            'void_reason' => $validated['void_reason'],
        ]);

        if ($receipt->invoice_id) {
            $inv = ClientInvoice::find($receipt->invoice_id);
            if ($inv) {
                $status = $inv->paid_amount <= 0 ? 'Sent' : ($inv->balance_due <= 0 ? 'Paid' : 'Partially Paid');
                $inv->update(['status' => $status]);
            }
        }

        AuditEvent::log('voided', 'ClientReceipt', $receipt->id, $before, $receipt->fresh()->toArray());

        return back()->with('success', "Receipt has been voided.");
    }
}
