<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class ClientInvoice extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'project_id',
        'invoice_number',
        'issue_date',
        'due_date',
        'amount',
        'status', // Draft, Sent, Paid, Partially Paid, Voided
        'notes',
    ];

    protected $casts = [
        'issue_date' => 'date',
        'due_date' => 'date',
        'amount' => 'decimal:2',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function receipts(): HasMany
    {
        return $this->hasMany(ClientReceipt::class, 'invoice_id');
    }

    public function getPaidAmountAttribute(): float
    {
        return round((float)$this->receipts()
            ->where('state', 'Confirmed')
            ->sum('amount'), 2);
    }

    public function getBalanceDueAttribute(): float
    {
        return round((float)$this->amount - $this->paid_amount, 2);
    }
}
