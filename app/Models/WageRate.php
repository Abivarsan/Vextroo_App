<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WageRate extends Model
{
    use HasFactory;

    protected $fillable = [
        'worker_id',
        'rate_type', // Daily, Hourly, Monthly
        'rate_amount',
        'valid_from',
        'valid_to',
        'project_override_id',
    ];

    protected $casts = [
        'rate_amount' => 'decimal:2',
        'valid_from' => 'date',
        'valid_to' => 'date',
    ];

    public function worker(): BelongsTo
    {
        return $this->belongsTo(Worker::class);
    }

    public function projectOverride(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_override_id');
    }
}
