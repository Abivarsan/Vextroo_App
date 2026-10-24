<?php

namespace App\Domain\Expenses\Actions;

use App\Models\AuditEvent;
use App\Models\Expense;

final class VoidExpenseAction
{
    public function execute(Expense $expense, string $reason, int $userId): Expense
    {
        $before = $expense->toArray();

        $expense->update([
            'state' => 'Voided',
            'void_reason' => $reason,
            'voided_at' => now(),
            'voided_by' => $userId,
        ]);

        AuditEvent::log('voided', 'Expense', $expense->id, $before, $expense->fresh()->toArray());

        return $expense;
    }
}
