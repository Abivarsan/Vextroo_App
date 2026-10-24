<?php

namespace App\Domain\Payroll\Policies;

use App\Models\PayrollPeriod;
use App\Models\User;

class PayrollPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isActive();
    }

    public function view(User $user, PayrollPeriod $period): bool
    {
        return $user->isActive();
    }

    public function calculate(User $user): bool
    {
        return $user->isActive();
    }

    public function lock(User $user, PayrollPeriod $period): bool
    {
        return $user->isActive() && !$period->isLocked();
    }

    public function settle(User $user, PayrollPeriod $period): bool
    {
        return $user->isActive() && $period->isLocked();
    }

    public function manageAdvances(User $user): bool
    {
        return $user->isActive();
    }
}
