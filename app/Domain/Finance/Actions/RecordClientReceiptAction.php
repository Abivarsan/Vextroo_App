<?php

namespace App\Domain\Finance\Actions;

use App\Models\AuditEvent;
use App\Models\ClientInvoice;
use App\Models\ClientReceipt;
use Illuminate\Support\Facades\DB;

final class RecordClientReceiptAction
{
    public function execute(array $data, int $userId): ClientReceipt
    {
        return DB::transaction(function () use ($data, $userId) {
            $receipt = ClientReceipt::create([
                'project_id' => $data['project_id'],
                'invoice_id' => $data['invoice_id'] ?? null,
                'receipt_date' => $data['receipt_date'],
                'amount' => $data['amount'],
                'method' => $data['method'],
                'reference' => $data['reference'] ?? null,
                'notes' => $data['notes'] ?? null,
                'state' => 'Confirmed',
                'created_by' => $userId,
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

            return $receipt;
        });
    }
}
