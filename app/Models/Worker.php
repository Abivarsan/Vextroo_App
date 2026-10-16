<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Worker extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'worker_code',
        'name',
        'contact',
        'trade_id',
        'join_date',
        'status', // active, inactive
        'payment_details',
        'notes',
    ];

    protected $casts = [
        'join_date' => 'date',
    ];

    public function trade(): BelongsTo
    {
        return $this->belongsTo(Trade::class)->withTrashed();
    }

    public function wageRates(): HasMany
    {
        return $this->hasMany(WageRate::class);
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(WorkerAssignment::class);
    }

    public function workLogs(): HasMany
    {
        return $this->hasMany(WorkLog::class);
    }

    public function payrollEarnings(): HasMany
    {
        return $this->hasMany(PayrollEarning::class);
    }

    public function advances(): HasMany
    {
        return $this->hasMany(WageAdvance::class);
    }

    public function settlements(): HasMany
    {
        return $this->hasMany(WageSettlement::class);
    }

    /**
     * Get effective wage rate for a given date and optional project.
     */
    public function getEffectiveRate(string $date, ?int $projectId = null): ?WageRate
    {
        // 1. Check for project-specific override
        if ($projectId) {
            $override = $this->wageRates()
                ->where('project_override_id', $projectId)
                ->whereDate('valid_from', '<=', $date)
                ->where(function ($q) use ($date) {
                    $q->whereNull('valid_to')->orWhereDate('valid_to', '>=', $date);
                })
                ->latest('valid_from')
                ->first();

            if ($override) {
                return $override;
            }
        }

        // 2. Fallback to default worker rate
        return $this->wageRates()
            ->whereNull('project_override_id')
            ->whereDate('valid_from', '<=', $date)
            ->where(function ($q) use ($date) {
                $q->whereNull('valid_to')->orWhereDate('valid_to', '>=', $date);
            })
            ->latest('valid_from')
            ->first();
    }
}
