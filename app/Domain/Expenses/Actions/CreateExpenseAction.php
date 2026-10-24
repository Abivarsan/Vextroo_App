<?php

namespace App\Domain\Expenses\Actions;

use App\Domain\Shared\Helpers\CurrencyMath;
use App\Models\AuditEvent;
use App\Models\Document;
use App\Models\Expense;
use App\Models\ExpenseAllocation;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

final class CreateExpenseAction
{
    public function execute(array $data, ?UploadedFile $receiptFile, int $userId): Expense
    {
        return DB::transaction(function () use ($data, $receiptFile, $userId) {
            $totalAmount = 0.0;
            $lineTotals = [];

            foreach ($data['lines'] as $line) {
                $subtotal = CurrencyMath::round(CurrencyMath::mul($line['quantity'], $line['unit_price']));
                $lineTotals[] = $subtotal;
                $totalAmount = CurrencyMath::add($totalAmount, $subtotal);
            }

            $tax = (float)($data['tax_amount'] ?? 0.0);
            $totalWithTax = CurrencyMath::add($totalAmount, $tax);

            $expense = Expense::create([
                'expense_code' => $data['expense_code'],
                'expense_date' => $data['expense_date'],
                'vendor_id' => $data['vendor_id'] ?? null,
                'vendor_name_adhoc' => $data['vendor_name_adhoc'] ?? null,
                'state' => $data['state'],
                'total_amount' => $totalWithTax,
                'tax_amount' => $tax,
                'invoice_no' => $data['invoice_no'] ?? null,
                'notes' => $data['notes'] ?? null,
                'created_by' => $userId,
            ]);

            foreach ($data['lines'] as $i => $line) {
                ExpenseAllocation::create([
                    'expense_id' => $expense->id,
                    'project_id' => !empty($line['is_overhead']) ? null : ($line['project_id'] ?? null),
                    'category_id' => $line['category_id'],
                    'description' => $line['description'] ?? null,
                    'quantity' => $line['quantity'],
                    'unit_price' => $line['unit_price'],
                    'line_total' => $lineTotals[$i],
                    'is_overhead' => !empty($line['is_overhead']),
                ]);
            }

            // Upload document receipt if present
            if ($receiptFile) {
                $path = $receiptFile->store('receipts', 'public');

                Document::create([
                    'parent_type' => 'Expense',
                    'parent_id' => $expense->id,
                    'file_path' => $path,
                    'file_name' => $receiptFile->getClientOriginalName(),
                    'file_type' => $receiptFile->getClientMimeType(),
                    'file_size' => $receiptFile->getSize(),
                    'uploaded_by' => $userId,
                ]);
            }

            AuditEvent::log('created', 'Expense', $expense->id, null, $expense->toArray());

            return $expense;
        });
    }
}
