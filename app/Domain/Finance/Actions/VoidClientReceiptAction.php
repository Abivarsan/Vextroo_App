<?php

namespace App\Domain\Finance\Actions;

use App\Models\AuditEvent;
use App\Models\ClientInvoice;
use App\Models\ClientReceipt;
use Illuminate\Support\Facades\DB;

final class VoidClientReceiptAction
{
    public function execute(ClientReceipt $receipt, string $voidReason): ClientReceipt
    {
        return DB::transaction(function () use ($receipt, $voidReason) {
            $before = $receipt->toArray();
            $receipt->update([
                'state' => 'Voided',
                'void_reason' => $voidReason,
            ]);

            if ($receipt->invoice_id) {
                $inv = ClientInvoice::find($receipt->invoice_id);
                if ($inv) {
                    $status = $inv->paid_amount <= 0 ? 'Sent' : ($inv->balance_due <= 0 ? 'Paid' : 'Partially Paid');
                    $inv->update(['status' => $status]);
                }
            }

            AuditEvent::log('voided', 'ClientReceipt', $receipt->id, $before, $receipt->fresh()->toArray());

            return $receipt;
        });
    }
}
