<?php

namespace App\Domain\Expenses\Policies;

use App\Models\Expense;
use App\Models\User;

class ExpensePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isActive();
    }

    public function view(User $user, Expense $expense): bool
    {
        return $user->isActive();
    }

    public function create(User $user): bool
    {
        return $user->isActive();
    }

    public function post(User $user, Expense $expense): bool
    {
        return $user->isActive() && $expense->state !== 'Voided';
    }

    public function void(User $user, Expense $expense): bool
    {
        return $user->isActive() && $expense->state !== 'Voided';
    }

    public function settle(User $user, Expense $expense): bool
    {
        return $user->isActive() && $expense->state !== 'Voided' && $expense->outstanding_balance > 0;
    }
}
