<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Expense extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'expense_code',
        'expense_date',
        'vendor_id',
        'vendor_name_adhoc',
        'state', // Draft, Posted, Voided
        'total_amount',
        'tax_amount',
        'invoice_no',
        'notes',
        'void_reason',
        'voided_at',
        'voided_by',
        'created_by',
    ];

    protected $casts = [
        'expense_date' => 'date',
        'total_amount' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'voided_at' => 'datetime',
    ];

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class)->withTrashed();
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function voidedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'voided_by');
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(ExpenseAllocation::class);
    }

    public function settlements(): HasMany
    {
        return $this->hasMany(ExpenseSettlement::class);
    }

    public function getSettledAmountAttribute(): float
    {
        if ($this->relationLoaded('settlements')) {
            return round((float)$this->settlements
                ->where('state', 'Confirmed')
                ->sum('amount'), 2);
        }

        return round((float)$this->settlements()
            ->where('state', 'Confirmed')
            ->sum('amount'), 2);
    }

    public function getOutstandingBalanceAttribute(): float
    {
        return round((float)$this->total_amount - $this->settled_amount, 2);
    }

    public function getPaymentStatusAttribute(): string
    {
        if ($this->state === 'Voided') {
            return 'Voided';
        }
        $settled = $this->settled_amount;
        $total = (float)$this->total_amount;

        if ($settled >= $total && $total > 0) {
            return 'Paid';
        } elseif ($settled > 0) {
            return 'Partially Paid';
        }
        return 'Unpaid';
    }
}
