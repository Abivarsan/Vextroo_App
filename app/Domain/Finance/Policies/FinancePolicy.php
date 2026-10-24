<?php

namespace App\Domain\Finance\Policies;

use App\Models\User;

class FinancePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isActive();
    }

    public function createInvoice(User $user): bool
    {
        return $user->isActive();
    }

    public function createReceipt(User $user): bool
    {
        return $user->isActive();
    }

    public function voidReceipt(User $user): bool
    {
        return $user->isActive();
    }
}
