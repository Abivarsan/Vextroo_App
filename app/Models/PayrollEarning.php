<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PayrollEarning extends Model
{
    use HasFactory;

    protected $fillable = [
        'period_id',
        'worker_id',
        'rate_type',
        'rate_applied',
        'payable_days',
        'payable_hours',
        'base_pay',
        'overtime_pay',
        'bonus_pay',
        'deduction_amount',
        'gross_earning',
        'applied_advances',
        'payouts_settled',
        'net_payable',
        'calculation_notes',
    ];

    protected $casts = [
        'rate_applied' => 'decimal:2',
        'payable_days' => 'decimal:2',
        'payable_hours' => 'decimal:2',
        'base_pay' => 'decimal:2',
        'overtime_pay' => 'decimal:2',
        'bonus_pay' => 'decimal:2',
        'deduction_amount' => 'decimal:2',
        'gross_earning' => 'decimal:2',
        'applied_advances' => 'decimal:2',
        'payouts_settled' => 'decimal:2',
        'net_payable' => 'decimal:2',
    ];

    public function period(): BelongsTo
    {
        return $this->belongsTo(PayrollPeriod::class, 'period_id');
    }

    public function worker(): BelongsTo
    {
        return $this->belongsTo(Worker::class);
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(PayrollAllocation::class, 'earning_id');
    }

    /**
     * Outstanding unpaid wage balance for this period
     */
    public function getOutstandingDueAttribute(): float
    {
        return round((float)$this->net_payable - (float)$this->payouts_settled, 2);
    }
}
