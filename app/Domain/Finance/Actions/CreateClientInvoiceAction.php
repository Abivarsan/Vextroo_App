<?php

namespace App\Domain\Finance\Actions;

use App\Models\AuditEvent;
use App\Models\ClientInvoice;

final class CreateClientInvoiceAction
{
    public function execute(array $data): ClientInvoice
    {
        $invoice = ClientInvoice::create([
            'project_id' => $data['project_id'],
            'invoice_number' => $data['invoice_number'],
            'issue_date' => $data['issue_date'],
            'due_date' => $data['due_date'] ?? null,
            'amount' => $data['amount'],
            'status' => 'Sent',
            'notes' => $data['notes'] ?? null,
        ]);

        AuditEvent::log('created', 'ClientInvoice', $invoice->id, null, $invoice->toArray());

        return $invoice;
    }
}
