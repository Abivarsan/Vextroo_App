<?php

namespace App\Domain\Expenses\Actions;

use App\Models\AuditEvent;
use App\Models\Expense;
use Illuminate\Validation\ValidationException;

final class PostExpenseAction
{
    public function execute(Expense $expense): Expense
    {
        if ($expense->state === 'Voided') {
            throw ValidationException::withMessages([
                'state' => 'Cannot post a voided expense.',
            ]);
        }

        $before = $expense->toArray();
        $expense->update(['state' => 'Posted']);
        AuditEvent::log('posted', 'Expense', $expense->id, $before, $expense->fresh()->toArray());

        return $expense;
    }
}
