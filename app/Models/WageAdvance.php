<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WageAdvance extends Model
{
    use HasFactory;

    protected $fillable = [
        'worker_id',
        'advance_date',
        'amount',
        'applied_amount',
        'state', // Pending, Partially Applied, Applied, Voided
        'notes',
        'created_by',
    ];

    protected $casts = [
        'advance_date' => 'date',
        'amount' => 'decimal:2',
        'applied_amount' => 'decimal:2',
    ];

    public function worker(): BelongsTo
    {
        return $this->belongsTo(Worker::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function getRemainingBalanceAttribute(): float
    {
        return round((float)$this->amount - (float)$this->applied_amount, 2);
    }
}
