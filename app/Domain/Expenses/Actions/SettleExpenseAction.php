<?php

namespace App\Domain\Expenses\Actions;

use App\Domain\Shared\Helpers\CurrencyMath;
use App\Models\AuditEvent;
use App\Models\Expense;
use App\Models\ExpenseSettlement;
use Illuminate\Validation\ValidationException;

final class SettleExpenseAction
{
    public function execute(Expense $expense, array $data, int $userId): ExpenseSettlement
    {
        $amount = CurrencyMath::round($data['amount']);
        $outstanding = (float)$expense->outstanding_balance;

        if ($amount > $outstanding) {
            throw ValidationException::withMessages([
                'amount' => "Payment amount exceeds outstanding expense balance of £{$outstanding}.",
            ]);
        }

        $settlement = $expense->settlements()->create([
            'payment_date' => $data['payment_date'],
            'amount' => $amount,
            'method' => $data['method'],
            'reference' => $data['reference'] ?? null,
            'notes' => $data['notes'] ?? null,
            'state' => 'Confirmed',
            'created_by' => $userId,
        ]);

        AuditEvent::log('paid', 'ExpenseSettlement', $settlement->id, null, $settlement->toArray());

        return $settlement;
    }
}
