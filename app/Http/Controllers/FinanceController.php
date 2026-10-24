<?php

namespace App\Http\Controllers;

use App\Domain\Finance\Actions\CreateClientInvoiceAction;
use App\Domain\Finance\Actions\RecordClientReceiptAction;
use App\Domain\Finance\Actions\VoidClientReceiptAction;
use App\Domain\Finance\Requests\StoreClientInvoiceRequest;
use App\Domain\Finance\Requests\StoreClientReceiptRequest;
use App\Domain\Finance\Requests\VoidClientReceiptRequest;
use App\Models\ClientInvoice;
use App\Models\ClientReceipt;
use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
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

    public function storeInvoice(
        StoreClientInvoiceRequest $request,
        CreateClientInvoiceAction $action
    ): RedirectResponse {
        $invoice = $action->execute($request->validated());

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

    public function storeReceipt(
        StoreClientReceiptRequest $request,
        RecordClientReceiptAction $action
    ): RedirectResponse {
        $receipt = $action->execute($request->validated(), (int)$request->user()->id);

        return back()->with('success', "Client receipt of £{$receipt->amount} recorded.");
    }

    public function voidReceipt(
        VoidClientReceiptRequest $request,
        ClientReceipt $receipt,
        VoidClientReceiptAction $action
    ): RedirectResponse {
        $action->execute($receipt, $request->validated('void_reason'));

        return back()->with('success', 'Receipt has been voided.');
    }
}
