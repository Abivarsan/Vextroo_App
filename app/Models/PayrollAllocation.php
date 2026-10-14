<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PayrollAllocation extends Model
{
    use HasFactory;

    protected $fillable = [
        'earning_id',
        'project_id',
        'allocated_amount',
        'basis',
    ];

    protected $casts = [
        'allocated_amount' => 'decimal:2',
    ];

    public function earning(): BelongsTo
    {
        return $this->belongsTo(PayrollEarning::class, 'earning_id');
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
