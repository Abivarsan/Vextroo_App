<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PayrollPeriod extends Model
{
    use HasFactory;

    protected $fillable = [
        'month',
        'year',
        'status', // Open, Reviewed, Locked
        'calculated_at',
        'locked_at',
        'locked_by',
        'notes',
    ];

    protected $casts = [
        'month' => 'integer',
        'year' => 'integer',
        'calculated_at' => 'datetime',
        'locked_at' => 'datetime',
    ];

    public function lockedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'locked_by');
    }

    public function earnings(): HasMany
    {
        return $this->hasMany(PayrollEarning::class, 'period_id');
    }

    public function settlements(): HasMany
    {
        return $this->hasMany(WageSettlement::class, 'period_id');
    }

    public function isLocked(): bool
    {
        return $this->status === 'Locked';
    }

    public function getPeriodNameAttribute(): string
    {
        $date = \Carbon\Carbon::createFromDate($this->year, $this->month, 1);
        return $date ? $date->format('F Y') : "{$this->month}/{$this->year}";
    }
}
